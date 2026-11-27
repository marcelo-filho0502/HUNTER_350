import { finish } from '../environmentMaterials.js';
const graphite = finish(0x41403e,1,.64);
export default {
  key:[.16,1.53,.12], tint:[1,.73,.48], fill:[.63,.77,1], sky:[.058,.056,.055],
  light:1.72, ambient:.15, exposure:.86, dust:1, volume:1, headAir:.105, shadow:.65,
  fog:1,
  lobes:[ [.8,1.02,1.27,.29,3.35],[-1.42,.36,.74,.18,1.45],[1.7,.34,.80,.57,.96] ],
  build({floor}) { floor(graphite,80); }
};
