import { cross, sub, unit } from '../../../renderer/geometry.js';
import { anchors as a } from './anchors.js';
import { opticSurface, screenFoot } from './nose.js';
import { tailLampSurface } from './body.js';

const sideName=side=>side<0?'Left':'Right';
const sides=[-1,1];
const absolute = {
  monocoque:[null,a.steeringHead],
  crankcase:['monocoque',a.engineCenter],
  steering:['monocoque',a.upperTripleClamp],
  frontCarrier:['monocoque',[.515,.906,0]],
  cowl:['frontCarrier',screenFoot(0)],
  windscreen:['cowl',screenFoot(0),[0,.62,.78]],
  lcd:['frontCarrier',[.562,.951,0],[0,1,0]],
  tank:['monocoque',[.115,.825,0]],
  subframe:['monocoque',[-.169,.715,0]],
  seat:['subframe',[-.520,.797,0]],
  tail:['subframe',[-.751,.918,0]],
  passenger:['tail',[-.744,.962,0]],
  plate:['tail',[-.825,.916,0]],
  radiator:['monocoque',a.radiatorMounts[1]],
  swingarm:['crankcase',a.swingarmPivot,[0,0,1],'pivot'],
  shock:['swingarm',a.shockMountLower,unit(sub(a.shockMountUpper,a.shockMountLower))],
  frontAxle:['steering',a.frontAxle,[0,0,1]],
  frontWheel:['frontAxle',a.frontAxle,[0,0,1],'axle'],
  rearAxle:['swingarm',a.rearAxle,[0,0,1]],
  rearWheel:['rearAxle',a.rearAxle,[0,0,1],'axle'],
  chain:['swingarm',[-.212,.451,-.122],[0,0,1],'loop'],
  frontFender:['steering',a.forkAt(.506,1)],
  rearFender:['swingarm',[-.5545,.3869,.107]],
  exhaust:['crankcase',a.exhaustPorts[0]],
  electronicTray:['subframe',[-.394,.792,0]]
};
for(const side of sides) {
  const end=sideName(side), i=side>0?1:0;
  const [x,y,z]=a.mirrorMounts[i];
  absolute['mirror'+end]=['frontCarrier',[x-.016,y-.065,z],[0,1,0]];
  absolute['optic'+end]=['frontCarrier',opticSurface(.58,.47,side,.062),[1,0,0]];
  absolute['tailLamp'+end]=['tail',tailLampSurface(.48,.50,side),[0,0,side]];
  absolute['sideFairing'+end]=['monocoque',a.fairingMounts[i],[0,0,side]];
  absolute['caliper'+end]=['steering',a.forkAt(.378,side),[0,0,side]];
  absolute['rearset'+end]=['crankcase',a.footpegMounts[i],[0,0,side]];
}

export const mounts=Object.freeze(Object.fromEntries(Object.entries(absolute).map(([id,[parent,world,normal=[0,1,0],motion='fixed']])=>{
  const offset=parent?sub(world,absolute[parent][1]):[...world];
  return [id,Object.freeze({parent,offset:Object.freeze(offset),normal:Object.freeze(normal),motion})];
})));

export function mountingPoint(id) {
  const mount=mounts[id];
  if(!mount) throw new RangeError('Unknown Ducati mount '+id);
  const origin=mount.parent?mountingPoint(mount.parent):[0,0,0];
  return origin.map((p,i)=>p+mount.offset[i]);
}

export function localContact(id,[u,v,w]=[0,0,0]) {
  const origin=mountingPoint(id), n=mounts[id].normal;
  const x=unit(cross(n,Math.abs(n[2])>.97?[0,1,0]:[0,0,1])), z=cross(x,n);
  return origin.map((p,i)=>p+u*x[i]+v*n[i]+w*z[i]);
}

// The inspection draws centers and contact normals. A long red bar marks
// a specifically measured residual beyond the one-millimeter fit tolerance.
export function addMountInspection(h,Material) {
  const parent=new Material({color:0x7056bd,roughness:1,emissive:.65});
  const contact=new Material({color:0x03d9bb,roughness:1,emissive:.72});
  const mismatch=new Material({color:0xe73232,roughness:1,emissive:1.0});
  for(const [id,mount] of Object.entries(mounts)) {
    const p=mountingPoint(id), tip=localContact(id,[0,.033,0]);
    h.bar(p,tip,.0045,mount.motion==='fixed'?contact:parent);
  }
  for(const [id,actual] of Object.entries({
    screen:screenFoot(0), opticLeft:opticSurface(.58,.47,-1,.062),
    opticRight:opticSurface(.58,.47,1,.062), frontWheel:a.frontAxle, rearWheel:a.rearAxle
  })){
    const expected=mountingPoint(id==='screen'?'windscreen':id);
    if(Math.hypot(...sub(actual,expected))>.001) h.bar(expected,actual,.005,mismatch);
  }
}
