import { tailLightModels } from '../../data/modelParts.js';
import { redTailLens } from '../materials/opticalMaterials.js';
import { createOpticalLamp } from '../shared/lampOptics.js';

export function createTailLight(id, origin, materials) {
  const spec=tailLightModels[id];
  const lens=redTailLens(...spec.optics);
  return createOpticalLamp(origin,-1,{...spec,depth:spec.depth+.016,design:id},{...materials,redLens:lens});
}
