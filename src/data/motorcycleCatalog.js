import { hunter350 } from './motorcycles/hunter350.js';
import { panigale959 } from './motorcycles/panigale959.js';

export const motorcycleCatalog=Object.freeze({hunter350,panigale959});
export const defaultMotorcycle='hunter350';

export function getMotorcycle(id) {
  if(!Object.hasOwn(motorcycleCatalog,id)) throw new RangeError(`Motocicleta desconhecida: ${id}`);
  return motorcycleCatalog[id];
}

export function createMotorcycle(id,options) {
  const motorcycle=getMotorcycle(id);
  return motorcycle.create(options);
}

export function validMotorcycleModel(motorcycle,part,id) {
  return Object.hasOwn(motorcycle.modelParts[part]?.models ?? {}, id);
}
