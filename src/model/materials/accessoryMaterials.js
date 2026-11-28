import { MeshPhysicalMaterial } from '../../renderer/geometry.js';

export function accessoryMaterial(materials,requested,factory) {
  const id=requested && requested!=='factory'?requested:factory;
  if (id==='trim' || id==='paint') return materials[id];
  const values={
    matte:[0x191b1d,.09,.78], gloss:[0x17191b,.15,.25,.86], satin:[0x232529,.19,.43],
    aluminium:[0xa4aab0,.85,.37], chrome:[0xbbc0c7,.98,.14],
    carbon:[0x25272a,.31,.33,.7]
  };
  const [color,metalness,roughness,clearcoat]=values[id]??values.satin;
  const surface=id==='carbon'?{pattern:9,scale:125,amount:.27,bump:.000035}
    :id==='aluminium'?{pattern:8,scale:105,amount:.13,bump:.00004}:undefined;
  return new MeshPhysicalMaterial({color,metalness,roughness,clearcoat,surface});
}
