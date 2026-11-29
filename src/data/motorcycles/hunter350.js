import { createBike } from '../../model/createBike.js';
import { metroDimensions } from '../../model/bikeAnchors.js';
import { cameraGroups, cameraViews, partViews, plateView } from '../../features/camera/cameraPresets.js';
import { accessoryParts, normalizeAccessoryOptions } from '../accessoryOptions.js';
import { defaultModels, modelParts, plateMountModels } from '../modelParts.js';
import { factoryFinishes, palette } from '../palette.js';
import { specifications } from '../specifications.js';
import { headlightProfiles } from '../headlightProfiles.js';

export const hunter350 = {
  id:'hunter350', maker:'Royal Enfield', name:'Hunter 350', year:2023, category:'Roadster',
  legislation:true, create:createBike, dimensions:metroDimensions, specifications,
  modelParts, defaultModels, factoryFinishes, palette, accessoryParts, normalizeAccessoryOptions,
  presets:{}, cameraGroups, cameraViews, partViews,
  headlightProfile:id=>headlightProfiles[id],
  modelOptions:(part,selected,appearance)=>part==='plate'?{rearFender:selected.rearFender}:appearance[part],
  linkedParts:(part,selected)=>part==='rearFender' && selected.plate && !plateMountModels[selected.plate].points
    ? {plate:selected.plate} : {},
  resolveCamera:(id,selected)=>id==='plate'?plateView(selected.plate):cameraViews[id][1]
};
