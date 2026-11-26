import { MeshPhysicalMaterial, MeshStandardMaterial } from '../../renderer/geometry.js';

export function opticalMaterials(housing, gasket) {
  return {
    housing, gasket,
    backing: new MeshStandardMaterial({color:0x98704a, metalness:.64, roughness:.41}),
    redReflector: new MeshStandardMaterial({color:0xa6373a, metalness:.39, roughness:.34}),
    emitter: new MeshStandardMaterial({color:0xb99c67, metalness:.38, roughness:.24}),
    redEmitter: new MeshStandardMaterial({color:0xc66a68, metalness:.30, roughness:.29}),
    amberLens: new MeshPhysicalMaterial({
      color:0xe08a27, roughness:.21, opacity:.53, opticalTint:.82, opticalPrisms:1
    })
  };
}

export function redTailLens(opacity, prismStrength) {
  return new MeshPhysicalMaterial({
    color:0xd72b34, roughness:.21, opacity, opticalTint:.96, opticalPrisms:prismStrength
  });
}
