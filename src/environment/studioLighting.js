export const studioSource=[.16,1.53,.12];

export function sceneEnvironmentMap(gl, profile) {
  const width=128, height=64;
  const data = new Uint8Array(width*height*4);
  for (let y=0;y<height;y++) for(let x=0;x<width;x++) {
    const elevation=(y/(height-1)-.5)*Math.PI, azimuth=(x/width-.5)*Math.PI*2;
    const rgb=profile.sky.map((value,i)=> value*(.25+.75*Math.max(0,Math.sin(elevation)))+.045*profile.fill[i]);
    profile.lobes.forEach(([a,e,sx,sy,power],index)=>{
      const wrapped = Math.atan2(Math.sin(azimuth-a),Math.cos(azimuth-a));
      const strength=power*Math.exp(-((wrapped/sx)**2)-(((elevation-e)/sy)**2));
      const tint=index ? profile.fill : profile.tint;
      tint.forEach((v,i)=>{rgb[i]+=v*strength;});
    });
    const offset=(y*width+x)*4;
    rgb.forEach((c,i)=>{data[offset+i]=Math.round(Math.min(4,c)*255/4);});
    data[offset+3]=255;
  }
  const texture=gl.createTexture();
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,width,height,0,gl.RGBA,gl.UNSIGNED_BYTE,data);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.activeTexture(gl.TEXTURE0);
  return texture;
}
