import { createOpticalLamp } from '../shared/lampOptics.js';

export function addIndicator({ materials, bike }, x, y, z, direction) {
  const { optics } = materials;
    const housingOrigin=[x-direction*.022,y,z];
    const lamp=createOpticalLamp(housingOrigin,direction,
      {design:'indicator',width:.038,height:.038,depth:.022,dome:.005},optics);
    for(const part of lamp.children) bike.add(part);
}
