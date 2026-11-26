import { SurfaceGeometry, unit } from '../../renderer/geometry.js';

const hexRadius = angle => Math.cos(Math.PI/6)/Math.cos(angle%(Math.PI/3)-Math.PI/6);
const profile = {
  hex: [[0,1,1],[.54,1,1],[.76,.83,1],[.76,0,0]],
  flange: [[0,1.18,0],[.18,1.18,0],[.25,1,1],[.64,1,1],[.84,.84,1],[.84,0,0]],
  socket: [[0,1,0],[.48,1,0],[.64,.89,0],[.64,.49,1],[.21,.49,1],[.21,0,0]],
  screw: [[0,1,0],[.30,1,0],[.48,.87,0],[.48,.38,1],[.24,.38,1],[.24,0,0]]
};

const geometries = Object.fromEntries(Object.entries(profile).map(([id,sections])=>{
  const count=sections.length-1;
  return [id,new SurfaceGeometry(count, id==='hex'?24:30,(u,v)=>{
    const angle=v*2*Math.PI;
    const i=Math.min(count-1,Math.floor(u*count)), f=u*count-i;
    const polar=([y,r,hex])=>[r*(hex?hexRadius(angle):1),y];
    const [radius,height]=polar(sections[i]).map((value,j)=>value+(polar(sections[i+1])[j]-value)*f);
    return [radius*Math.cos(angle),height,radius*Math.sin(angle)];
  })];
}));

export function attachFastener(mesh, type, point, normal, radius, material) {
  const head=mesh(geometries[type],material,...point);
  head.scale.set(radius,radius,radius);
  head.axis=unit(normal);
  return head;
}
