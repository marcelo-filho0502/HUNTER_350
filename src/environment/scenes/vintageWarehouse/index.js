import { architecture } from './architecture.js';
import { furnishings } from './furnishings.js';

const bounds = {x:[-4.5,3.25],z:[-4.25,4.25]};
const height = 3.78;

export default {
  bounds, ceiling:3.12, cameraFloor:.10,
  cameraBounds:{x:[-3.42,2.71],z:[-3.29,3.34]},
  lensScale:1.03, endLensScale:.87, depthOfField:true,
  key:[-.32,2.98,.71], tint:[1,.86,.67], fill:[.83,.91,.98], sky:[.13,.112,.097],
  light:1.75, ambient:.36, architectureAmbient:.42, exposure:1.06, fog:.06,
  dust:.35, volume:.38, headAir:.155, shadow:.67,
  aperture:[.25,2.50,bounds.z[0],1.18],
  workLight:[-2.55,1.51,-3.98,1.10],
  contacts:new Float32Array([-2.55,-3.85,1.32,.55,2.39,-3.92,.66,.46,1.98,3.88,1.09,.42,-3.94,3.10,.53,.58]),
  lobes:[[1.95,1.12,.75,.25,2.8],[-1.57,.49,.83,.27,1.47],[-2.7,.30,.78,.30,.80]],
  build(api) {
    architecture(api,bounds,height);
    furnishings(api,bounds);
  }
};
