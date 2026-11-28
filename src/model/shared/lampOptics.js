import { accessoryGeometry } from './accessoryGeometry.js';

export function createOpticalLamp(origin, direction, spec, materials) {
  const { group, surface } = accessoryGeometry();
  const {width,height,depth,roundness=1,dome,design} = spec;
  const indicator = design==='indicator';
  const {side=1,body,segments}=spec;
  const lampLens = indicator ? materials.amberLens : materials.redLens;
  const face = depth;
  const [x,y,z] = origin;
  function outline(v) {
    const angle=v*2*Math.PI;
    const component=value=>Math.sign(value)*Math.abs(value)**roundness;
    const w=component(Math.sin(angle));
    const h=component(Math.cos(angle));
    if (body==='arrow') {
      return [h*height*.5*(1-.72*Math.max(0,w)),side*w*width*.5];
    }
    return [h*height*.5,w*width*.5];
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
    },material,6,32,body==='arrow'?-direction*side:-direction);
  }
  const housingScale=u=>{
    if (body==='bullet') return Math.sin(u*Math.PI/2)**.72;
    if (body==='strip' || body==='micro') return Math.min(1,.53+u*1.2);
    if (body==='arrow') return Math.min(1,.37+u*.78);
    return .25+.75*Math.sin(u*Math.PI/2)**(body==='classic'?.49:.68);
  };
  surface((u,v)=>point(face*u,housingScale(u),v),materials.housing,10,32,body==='arrow'?-direction*side:-direction);
  surface((u,v)=>point(0,u*housingScale(0),v),materials.housing,1,32,body==='arrow'?-direction*side:-direction);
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
  },indicator?materials.backing:materials.redReflector,18,48,body==='arrow'?direction*side:direction);
  const grid=segments ? segments.map((_,i)=>[segments.length===1?0:side*(-.66+1.32*i/(segments.length-1)),0])
    : ledBar ? [[-.72,0],[-.48,0],[-.24,0],[0,0],[.24,0],[.48,0],[.72,0]]
    : ledCells ? [[-.46,0],[0,0],[.46,0],[-.24,.36],[.24,.36],[-.24,-.36],[.24,-.36]]
    : [[0,0]];
  for(const [i,[w,h]] of grid.entries()){
    surface((u,v)=>{
      const angle=v*2*Math.PI;
      const radius=u*(grid.length===1?.25:segments?.length===6?.095:.13);
      return [x+direction*(face-.008+.003*(1-u*u)),y+(h+radius*Math.cos(angle))*height*.5,
        z+(w+radius*Math.sin(angle))*width*.5];
    },segments?.[i]??(indicator?materials.emitter:materials.redEmitter),4,18,direction);
  }
  surface((u,v)=>{
    const shoulder=.88;
    const radius=Math.min(u/shoulder,1)*.899+Math.max(0,(u-shoulder)/(1-shoulder))*.013;
    const at=u<=shoulder ? face+.001+dome*(1-(u/shoulder)**2) : face+.001-(u-shoulder)*.016;
    return point(at,radius,v);
  },lampLens,11,48,body==='arrow'?direction*side:direction);
  return group;
}
