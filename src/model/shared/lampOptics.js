import { accessoryGeometry } from './accessoryGeometry.js';

export function createOpticalLamp(origin, direction, spec, materials) {
  const { group, surface } = accessoryGeometry();
  const {width,height,depth,roundness=1,dome,design} = spec;
  const indicator = design==='indicator';
  const lampLens = indicator ? materials.amberLens : materials.redLens;
  const face = depth;
  const [x,y,z] = origin;
  function outline(v) {
    const angle=v*2*Math.PI;
    const component=value=>Math.sign(value)*Math.abs(value)**roundness;
    return [component(Math.cos(angle))*height*.5,component(Math.sin(angle))*width*.5];
  }
  function point(at, r, v) {
    const [h,w]=outline(v);
    return [x+direction*at,y+r*h,z+r*w];
  }
  function lip(at, radius, thickness, material) {
    surface((u,v)=>{
      const angle=u*2*Math.PI;
      return point(at+Math.sin(angle)*thickness,
        radius+Math.cos(angle)*thickness/Math.min(width,height)*2,v);
    },material,6,32,-direction);
  }
  surface((u,v)=>point(face*u,.25+.75*Math.sin(u*Math.PI/2)**.68,v),materials.housing,7,32,-direction);
  lip(face-.001,.963,.0014,materials.housing);
  lip(face+.0005,.914,.0011,materials.gasket);
  const ledBar=design==='slim', ledCells=design==='original'||design==='retroOval';
  const facetCount=indicator?16:design==='lucas'?10:design==='bullet'?20:14;
  surface((u,v)=>{
    const [h,w]=outline(v);
    const flute=Math.abs((v*facetCount)%1-.5)*2;
    const pitch=ledBar ? w*u/width*15 : h*u/height*(indicator?8:6);
    const prism=Math.abs(pitch-Math.round(pitch))*2;
    const depthOffset=.0017*flute*u+.0016*prism;
    return point(face-.014+.008*u*u+depthOffset,u*.89,v);
  },indicator?materials.backing:materials.redReflector,18,48,direction);
  const grid=ledBar ? [[-.72,0],[-.48,0],[-.24,0],[0,0],[.24,0],[.48,0],[.72,0]]
    : ledCells ? [[-.46,0],[0,0],[.46,0],[-.24,.36],[.24,.36],[-.24,-.36],[.24,-.36]]
    : [[0,0]];
  for(const [w,h] of grid){
    surface((u,v)=>{
      const angle=v*2*Math.PI;
      const radius=u*(grid.length===1?.23:.11);
      return [x+direction*(face-.008+.003*(1-u*u)),y+(h+radius*Math.cos(angle))*height*.5,
        z+(w+radius*Math.sin(angle))*width*.5];
    },indicator?materials.emitter:materials.redEmitter,3,16,direction);
  }
  surface((u,v)=>{
    const shoulder=.88;
    const radius=Math.min(u/shoulder,1)*.899+Math.max(0,(u-shoulder)/(1-shoulder))*.013;
    const at=u<=shoulder ? face+.001+dome*(1-(u/shoulder)**2) : face+.001-(u-shoulder)*.016;
    return point(at,radius,v);
  },lampLens,11,48,direction);
  return group;
}
