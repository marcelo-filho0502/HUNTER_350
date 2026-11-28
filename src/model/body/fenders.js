import * as T from '../../renderer/geometry.js';
import { frontFenderModels, rearFenderModels } from '../../data/accessoryOptions.js';
import { accessoryMaterial } from '../materials/accessoryMaterials.js';

function surfaceFor(axle,spec,rear) {
  const {arcStart,arcEnd,tireClearance,crownHeight,fenderWidth,tipTaper}=spec;
  return (u,v,depth=0)=>{
    const side=2*v-1;
    const envelope=Math.sin(Math.PI*u);
    const width=fenderWidth/2*(1-tipTaper*(1-envelope**(spec.high?.8:.48)));
    if (spec.high) {
      return [.387+.584*u,.752+.027*envelope-.020*u**3-crownHeight*side**4-depth,side*width];
    }
    const angle=arcStart+(arcEnd-arcStart)*u;
    const crown=crownHeight*Math.abs(side)**(spec.swingarm?3:4);
    const radius=axle[1]+tireClearance+(rear && spec===rearFenderModels.original?.019*u:0)-crown-depth;
    return [axle[0]+radius*Math.cos(angle),axle[1]+radius*Math.sin(angle),side*width];
  };
}

export function rearFenderMounts(anchors,id='original') {
  const spec=rearFenderModels[id]??rearFenderModels.original;
  if (id==='original') {
    const surface=surfaceFor(anchors.rearAxle,spec,true);
    return {plateRail:z=>[.83,1].map(u=>{
      const width=surface(u,1)[2];
      return surface(u,.5+z/(2*width),spec.shellThickness*.75);
    })};
  }
  // The tail carrier supports the plate independently of shortened or moving shells.
  return {plateRail:z=>[[anchors.tailMount[0]+.018,anchors.tailMount[1]-.016,z],[-1.024,.674,z]],
    plateOnCarrier:true};
}

export function addFender({helpers,materials,anchors},id,options,rear) {
  const spec=(rear?rearFenderModels:frontFenderModels)[id];
  if (spec.concept) return;
  const {mesh,curve,bar,fixing}=helpers;
  const {enamel,alloy}=materials;
  const face=accessoryMaterial(materials,options?.finish,spec.finish);
  const axle=rear?anchors.rearAxle:anchors.frontAxle;
  const surface=surfaceFor(axle,spec,rear);
  const outer=spec.high?-1:1;
  const thickness=spec.shellThickness;
  mesh(new T.SurfaceGeometry(36,16,(u,v)=>surface(u,v),outer),face,0,0,0);
  mesh(new T.SurfaceGeometry(36,16,(u,v)=>surface(u,v,thickness),-outer),face,0,0,0);
  for(const end of [0,1])
    mesh(new T.SurfaceGeometry(16,2,(u,v)=>surface(end,u,v*thickness),(end===0?1:-1)*outer),face,0,0,0);
  for(const edge of [0,1])
    mesh(new T.SurfaceGeometry(36,2,(u,v)=>surface(u,edge,v*thickness),(edge===0?-1:1)*outer),face,0,0,0);
  for(const edge of [0,1]){
    const side=edge===0?-1:1;
    const metal=spec.edgeRadius || id==='original';
    if (metal) curve(Array.from({length:29},(_,i)=>surface(i/28,edge,thickness/2)),
      spec.edgeRadius??.0022,face,30,6);
    const u=spec.high?.20:rear?.49:.51;
    const signedZ=side*(rear?.096:anchors.forkSpacing);
    const mount=rear?(spec.swingarm?[-.427,spec.mountHeight,signedZ]:[-.723,spec.mountHeight,signedZ*.79])
      :spec.high?[.484,.772,signedZ*.63]:[.565-(spec.mountHeight-.58)*.426,spec.mountHeight,signedZ];
    const shell=surface(u,edge,.002);
    if (spec.high) {
      const mid=[mount[0]-.036,.711,signedZ*1.13];
      bar(mount,mid,.007,enamel);
      bar(mid,shell,.006,enamel);
    } else {
      bar(mount,shell,spec.swingarm?.007:.006,metal?alloy:enamel);
    }
    fixing('socket',shell,[0,.8,side*.37],.0038,alloy);
  }
}
