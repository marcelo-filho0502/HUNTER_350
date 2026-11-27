import { transform } from './transforms.js';

export function createMeshBuffers(gl, resources) {
  function upload(data, mat, mode = 0) {
    const item = { buffer: gl.createBuffer(), count: data.length / 8, mat, mode };
    resources.push(item);
    gl.bindBuffer(gl.ARRAY_BUFFER, item.buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    if (mat?.map) {
      item.texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, item.texture);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, mat.map.canvas);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    }
    return item;
  }

  function batch(parts, measure = false) {
    const bounds = measure ? [Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity] : undefined;
    const materials = new Map();
    const decals = [], translucent = [];
    for (const part of parts) {
      const data = transform(part);
      if (bounds) {
        for (let i=0;i<data.length;i+=8)
          for (let axis=0;axis<3;axis++) {
            bounds[axis]=Math.min(bounds[axis],data[i+axis]);
            bounds[axis+3]=Math.max(bounds[axis+3],data[i+axis]);
          }
      }
      if (part.mat.map) {
        decals.push(upload(data,part.mat,1));
        continue;
      }
      if ((part.mat.opacity ?? 1)<1) {
        const center=[0,0,0];
        for(let i=0;i<data.length;i+=8)
          for(let axis=0;axis<3;axis++) center[axis]+=data[i+axis]*8/data.length;
        translucent.push({...upload(data,part.mat),center});
        continue;
      }
      if (!materials.has(part.mat)) materials.set(part.mat,[]);
      materials.get(part.mat).push(data);
    }
    const solids = [...materials].map(([mat, chunks]) => {
      const data = new Float32Array(chunks.reduce((count,chunk)=>count+chunk.length,0));
      let offset = 0;
      for (const chunk of chunks) {
        data.set(chunk,offset);
        offset += chunk.length;
      }
      return upload(data,mat);
    });
    return {solids, decals, translucent, bounds};
  }
  function release({ solids, decals, translucent }) {
    for (const { buffer } of [...solids, ...decals, ...translucent]) {
      const index = resources.findIndex(item => item.buffer === buffer);
      if (index < 0) continue;
      const [item] = resources.splice(index, 1);
      gl.deleteBuffer(item.buffer);
      if (item.texture) gl.deleteTexture(item.texture);
    }
  }
  return { upload, batch, release };
}
