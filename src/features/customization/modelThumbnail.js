import { cross, unit, dot } from '../../renderer/geometry.js';

export function modelThumbnail(group, transform, direction, triangleBudget = Infinity) {
  const canvas = document.createElement('canvas');
  canvas.width = 144;
  canvas.height = 66;
  canvas.setAttribute('aria-hidden','true');
  const ink = canvas.getContext('2d');
  const front = unit(direction), right = unit(cross([0,1,0],front)), up = cross(front,right);
  const light = unit([.37,.8,.43]);
  const triangles = [];
  let minX=Infinity, maxX=-Infinity, minY=Infinity, maxY=-Infinity;
  const total=group.children.reduce((sum,part)=>sum+part.geo.data.length/24,0);
  const stride=Math.max(1,Math.ceil(total/triangleBudget));
  for (const part of group.children) {
    const data = transform(part);
    for (let i=0; i<data.length; i+=24*stride) {
      const normal = unit(Array.from(data.subarray(i+3,i+6)));
      if (dot(front,normal)<-.12) continue;
      const points = [i,i+8,i+16].map(j=>{
        const p=Array.from(data.subarray(j,j+3));
        const x=dot(p,right), y=dot(p,up);
        minX=Math.min(x,minX); maxX=Math.max(x,maxX);
        minY=Math.min(y,minY); maxY=Math.max(y,maxY);
        return [x,y,dot(p,front)];
      });
      const incidence = Math.max(0,dot(normal,light));
      const shade = .60+.40*incidence;
      const fillLight = 46+27*incidence;
      const mat=part.mat, rgb=mat.color.value;
      const fill=[rgb>>16,(rgb>>8)&255,rgb&255].map(c=>Math.min(255,Math.round(c*shade+fillLight+22*(mat.mirror??0))));
      triangles.push({points, fill:`rgba(${fill.join(',')},${mat.opacity??1})`, depth:points.reduce((sum,p)=>sum+p[2],0)});
    }
  }
  if (!triangles.length) return canvas;
  const scale=Math.min(130/(maxX-minX),55/(maxY-minY));
  const centerX=(maxX+minX)/2, centerY=(maxY+minY)/2;
  triangles.sort((a,b)=>a.depth-b.depth);
  for (const {points,fill} of triangles) {
    ink.beginPath();
    points.forEach(([x,y],i)=>ink[i?'lineTo':'moveTo'](72+(x-centerX)*scale,33-(y-centerY)*scale));
    ink.closePath();
    ink.fillStyle=fill;
    ink.fill();
  }
  return canvas;
}
