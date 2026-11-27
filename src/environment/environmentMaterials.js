import { MeshStandardMaterial } from '../renderer/geometry.js';

export const finish = (color, pattern=0, roughness=.83, emissive=0) =>
  new MeshStandardMaterial({color,roughness,emissive,surface:{pattern,scale:0,amount:0,bump:0}});
