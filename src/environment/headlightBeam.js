import { unit } from '../renderer/geometry.js';
import { headlightProfiles } from '../data/headlightProfiles.js';

export const maxEmitters = 4;

export function headlightBeam(id, origin, sources) {
  const profile = headlightProfiles[id];
  const {pitch, weights, splay=0} = profile;
  const direction = unit([1,-pitch,0]);
  const emitters = sources.map((source,i)=>({
    origin:source, weight:weights[i], yaw:Math.sign(source[2]-origin[2])*splay
  }));
  const positions = new Float32Array(maxEmitters*4);
  const yaw = new Float32Array(maxEmitters);
  emitters.forEach((source,i)=>{
    positions.set([...source.origin,source.weight],i*4);
    yaw[i]=source.yaw;
  });
  return { ...profile, origin, direction, emitters, positions, yaw };
}
