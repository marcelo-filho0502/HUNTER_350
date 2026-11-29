import { SurfaceGeometry, interpolate } from '../../../renderer/geometry.js';
import { anchors as a } from './anchors.js';
import { coonsPatch, sectionCurve, shell, smooth } from './surfaces.js';

// Rows share span stations from the center of the nose to the return on the side fairing.
const faceRow=rows=>sectionCurve(rows.map(([x,y,z])=>{
  const drop=smooth((x-.620)/.258);
  return [x-.064*drop,y-.090*drop,z*.94];
}));
const brow=faceRow([[.879,.832,0],[.864,.847,.061],[.832,.874,.132],
  [.771,.894,.199],[.695,.890,.237],[.644,.874,.226]]);
const lightTop=faceRow([[.880,.826,0],[.864,.836,.061],[.832,.857,.133],
  [.777,.872,.201],[.704,.868,.237],[.650,.862,.227]]);
const lightBase=faceRow([[.869,.802,0],[.853,.803,.059],[.820,.808,.134],
  [.768,.825,.203],[.702,.853,.237],[.651,.853,.227]]);
const ductTop=faceRow([[.851,.788,0],[.838,.785,.058],[.803,.790,.134],
  [.745,.805,.204],[.681,.833,.231],[.636,.840,.223]]);
const ductBase=faceRow([[.832,.770,0],[.817,.763,.061],[.781,.763,.130],
  [.726,.780,.191],[.671,.817,.222],[.630,.821,.219]]);
const lower=faceRow([[.814,.756,0],[.799,.748,.061],[.764,.749,.128],
  [.710,.763,.190],[.662,.803,.216],[.625,.810,.214]]);
const screenBase=sectionCurve([[.748,.847,0],[.735,.862,.058],[.707,.909,.107],
  [.667,.951,.144],[.586,.955,.160],[.526,.914,.158]]);
const lampRange=[.042,.812], ductRange=[.175,.640];

const onSide=([x,y,z],side)=>[x,y,side*z];
const band=(bottom,top)=>(u,v)=>interpolate(bottom(u),top(u),v);
const eye=band(lightBase,lightTop);
const duct=band(ductBase,ductTop);
const crop=(surface,[from,to])=>(u,v)=>surface(from+(to-from)*u,v);

export const cowlSideSeam=sectionCurve([lower(1),ductBase(1),ductTop(1),lightBase(1),lightTop(1),brow(1)]);
export const screenFoot=t=>onSide(screenBase(Math.abs(t)*.64),Math.sign(t));
export const opticSurface=(u,v,side,depth=0)=>{
  const p=onSide(crop(eye,lampRange)(u,v),side);
  p[0]+=.004*Math.sin(Math.PI*u)*Math.sin(Math.PI*v)-depth;
  return p;
};

function mesh(h,geometry,material) {
  h.mesh(geometry,material,0,0,0);
}

export function addNose(h,m,detail) {
  const center=sectionCurve([brow(0),[.797,.781,0],[.765,.829,0],screenBase(0)]);
  const shoulder=sectionCurve([brow(1),[.593,.890,.223],[.553,.914,.191],screenBase(1)]);
  const top=coonsPatch(brow,screenBase,center,shoulder,.012);
  const centered=(surface,u,v)=>{
    const [x,y,z]=surface(Math.abs(u),v);
    const [x0,y0]=surface(0,v);
    const span=Math.abs(u);
    const blend=smooth(span/.041);
    return [x0+(x-x0)*blend,y0+(y-y0)*blend,z*Math.sign(u)];
  };
  const symmetric=(surface,rows)=>mesh(h,shell((u,v)=>centered(surface,2*u-1,v),.0036,detail*2,rows,-1),m.nosePaint);
  symmetric(top,18);
  symmetric(band(lightTop,brow),5);
  symmetric(band(ductTop,lightBase),5);
  symmetric(band(lower,ductBase),5);
    const centerFill=(surface,range)=>mesh(h,shell(
    (u,v)=>centered(surface,(2*u-1)*range[0],v),.0036,12,5,-1),m.nosePaint);
  centerFill(eye,lampRange);
  centerFill(duct,ductRange);
  for(const side of [-1,1]) {
    for(const [surface,[,end]] of [[eye,lampRange],[duct,ductRange]]) {
      const patch=crop(surface,[end,1]);
      mesh(h,shell((u,v)=>onSide(patch(u,v),side),.0036,detail,5,-side),m.nosePaint);
    }
    const mouth=crop(duct,ductRange);
    addRecess(h,m,(u,v)=>onSide(mouth(u,v),side),.078,side,detail);
  }
}

export function addRecess(h,m,mouth,depth,side,detail,closed=true) {
  const throat=(u,v)=>{
    const [x,y,z]=mouth(.09+.82*u,.19+.62*v);
    return [x-depth,y+.007,z*.94];
  };
  for(const edge of [0,1]) {
    mesh(h,new SurfaceGeometry(detail,6,(u,v)=>interpolate(mouth(u,edge),throat(u,edge),v),side*(edge?1:-1)),m.gasket);
    mesh(h,new SurfaceGeometry(6,10,(u,v)=>interpolate(mouth(edge,v),throat(edge,v),u),side*(edge?1:-1)),m.ink);
  }
  if(closed) mesh(h,new SurfaceGeometry(detail,12,throat,-side),m.ink);
  return throat;
}

export function addFrontCarrier(h,m,contact) {
  for(const side of [-1,1]) {
    const end=side>0?'Right':'Left';
    const head=contact('optic'+end);
    const mirror=contact('mirror'+end);
    const foot=screenBase(.73);
    const [jointX,jointY]=contact('frontCarrier');
    const joint=[jointX,jointY,side*.105];
    const steering=[a.steeringHead[0],a.steeringHead[1]+.022,side*.044];
    h.bar(steering,joint,.017,m.cast,.014);
    h.bar(joint,head,.012,m.cast,.009);
    h.bar(joint,onSide(foot,side),.010,m.ink);
    h.bar(onSide(foot,side),mirror,.011,m.ink);
    const [dashX,dashY]=contact('lcd');
    h.bar(joint,[dashX,dashY,side*.077],.009,m.cast);
    h.disc(...head,.011,.014,m.gasket);
  }
}
