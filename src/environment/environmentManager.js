import { environmentCatalog } from '../data/environmentCatalog.js';
import { sceneEnvironmentMap } from './studioLighting.js';
import { setGeometry } from './scenes/sceneGeometry.js';

export function createEnvironmentManager({gl, textures, batch, release, signal}) {
  const cache = new Map();
  let target, previous, start, request = 0;
  const duration = 300;

  return {
    async select(id, immediate = false) {
      if (!Object.hasOwn(environmentCatalog,id)) return false;
      const revision = ++request;
      if (target?.id === id) return true;
      let entry = cache.get(id);
      if (!entry) {
        let geometry, texture;
        try {
          const {default:profile} = await environmentCatalog[id].load();
          if (signal.aborted || revision !== request) return false;
          const meshes = setGeometry(profile.build);
          if (!meshes.length) throw new Error('O cenário não gerou malhas.');
          geometry = batch(meshes);
          if (!geometry.solids.length || !geometry.solids.every(item => item.buffer && item.count > 0))
            throw new Error('O cenário não gerou buffers opacos válidos.');
          texture = sceneEnvironmentMap(gl,profile);
          const error = gl.getError();
          if (!texture || error !== gl.NO_ERROR)
            throw new Error(`Falha no envio do cenário ao WebGL (${error}).`);
          entry = { id, profile, geometry, texture };
          textures.set(id,texture);
        } catch (cause) {
          if (geometry) release(geometry);
          if (texture) gl.deleteTexture(texture);
          if (signal.aborted || revision !== request) return false;
          throw new Error(`Falha ao carregar o ambiente "${id}".`, {cause});
        }
      }
      cache.set(id,entry);
      previous = immediate ? undefined : target;
      target = entry;
      start = performance.now();
      return true;
    },
    get active() { return target.id; },
    at(now, reducedMotion) {
      const elapsed = (now-start)/duration;
      if (!previous || reducedMotion || elapsed>=1) {
        previous = undefined;
        return {target, mix:1};
      }
      const t = Math.max(0,elapsed);
      return {previous,target,mix:t*t*(3-2*t)};
    }
  };
}
