import { headlightBeam } from '../environment/headlightBeam.js';
import { createHeadlightController } from '../features/lighting/headlightController.js';
import { studioMap, studioModes } from '../environment/studioLighting.js';
import { atmosphereGeometry } from '../environment/atmosphere.js';
import { defaultModels, validModel } from '../data/modelParts.js';
import { modelThumbnail } from '../features/customization/modelThumbnail.js';
import { createCameraController } from '../features/camera/cameraController.js';
import { createBike } from '../model/createBike.js';
import { transform } from './transforms.js';
import { createWebGLResources } from './webglResources.js';
import { createMeshBuffers } from './meshBuffers.js';
import { createSceneRenderer } from './sceneRenderer.js';

const channels = value => [value >> 16, (value >> 8) & 255, value & 255];
const nextPaint = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));

export async function createViewer(canvas, { finishes: colors, models = defaultModels, signal, onProgress, onInteract, onOrbit }) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true });
  if (!gl) throw new Error('WebGL indisponível');
  const { program, resources, environments, compile, dispose: disposeResources } = createWebGLResources(gl);
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  let observer;
  let frame = 0;

  function dispose() {
    signal.removeEventListener('abort', dispose);
    listeners.abort();
    observer?.disconnect();
    cancelAnimationFrame(frame);
    disposeResources();
  }

  signal.addEventListener('abort', dispose, { once: true });
  try {
    onProgress(12);
    await nextPaint();
    signal.throwIfAborted();
    compile();
    environments.set('cinematic',studioMap(gl,true));
    gl.uniform1i(gl.getUniformLocation(program, 'studio'), 1);
    onProgress(34);
    await nextPaint();
    signal.throwIfAborted();

    const { bike, finishes, buildModel } = createBike();
    onProgress(68);
    await nextPaint();
    signal.throwIfAborted();

    return mountScene();

    function mountScene() {
      const { upload, batch, release } = createMeshBuffers(gl, resources);
      const drawScene = createSceneRenderer(gl, program, canvas, channels);
      const base = batch(bike.children);
      const buffers = new Map();
      const active = {};
      let opaque, overlays, transparent, lamp;
      const headlight = createHeadlightController();
      let lampBatch;
      let lampModel;
      function choose(part,id) {
        const key = part+'/'+id;
        if (part === 'headlight') {
          if (lampModel === id) return;
          const model = buildModel.headlight(id);
          const next = batch(model.children);
          if (lampBatch) release(lampBatch);
          lampBatch = next;
          lampModel = id;
          lamp = headlightBeam(id, model.lightOrigin);
          active[part] = next;
        } else {
          if (!buffers.has(key)) buffers.set(key,batch(buildModel[part](id).children));
          active[part] = buffers.get(key);
        }
        const groups = [base,...Object.values(active)];
        opaque = groups.flatMap(group=>group.solids);
        overlays = groups.flatMap(group=>group.decals);
        transparent = groups.flatMap(group=>group.translucent);
      }
      for(const [part,id] of Object.entries(defaultModels))
        choose(part,validModel(part,models[part]) ? models[part] : id);
      const shadow = upload(new Float32Array(
        [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]].flatMap(([u,v]) =>
          [(u-.5)*2.8,-.015,(v-.5)*1.2,0,1,0,u,v])
      ), null, 2);

      const atmosphere=atmosphereGeometry();
      const beam=upload(atmosphere.slices,null,3);
      const dust=upload(atmosphere.dust,null,4);
      const lampAir = { ...beam, mode: 6 };
      const lampFloor = upload(new Float32Array(
        [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]].flatMap(([u,v]) =>
          [.60 + u*4.5, -.014, (v-.5)*5, 0,1,0,u,v])
      ), null, 5);
      const sceneStart=performance.now();
      let studio='cinematic';

      function bindStudio(mode) {
        if(!Object.hasOwn(studioModes,mode) || studio===mode) return;
        studio=mode;
        if(!environments.has(mode)) environments.set(mode,studioMap(gl,mode==='cinematic'));
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D,environments.get(mode));
        gl.activeTexture(gl.TEXTURE0);
        render();
      }

      const motion = matchMedia('(prefers-reduced-motion: reduce)');
      const { camera, update, interact, focusPart, setView, setFov, zoom, reset } =
        createCameraController({ canvas, motion, options, render, onInteract, onOrbit });
      const transitions = new Map();
      function applyColor(mat, value) {
        mat.color.set(value);
        mat.linkedFinish?.color.set(value);
        if (!mat.redraw) return;
        mat.redraw();
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        for (const decal of base.decals) {
          if (decal.mat !== mat) continue;
          gl.bindTexture(gl.TEXTURE_2D, decal.texture);
          gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, mat.map.canvas);
        }
      }
      for (const [part, color] of Object.entries(colors)) applyColor(finishes[part], color);

      function render() {
        if (!frame) frame = requestAnimationFrame(draw);
      }

      function draw(now) {
        frame = 0;
        const moving = update(now);
        for (const [mat, { from, to, start }] of transitions) {
          const progress = motion.matches ? 1 : Math.min(1, (now - start) / 250);
          const value = from.reduce((rgb, channel, index) =>
            (rgb << 8) | Math.round(channel + (to[index] - channel) * progress), 0);
          applyColor(mat, value);
          if (progress === 1) transitions.delete(mat);
        }
        drawScene({ camera, studio, shadow, opaque, overlays, transparent, beam, dust, sceneStart,
          now, reducedMotion: motion.matches, lamp, lampFloor, lampAir, lampLevel: headlight.at(now) });
        if (!motion.matches || moving || transitions.size || headlight.transitioning(now)) render();
      }

      motion.addEventListener('change', render, options);
      observer = new ResizeObserver(render);
      observer.observe(canvas);
      onProgress(100);
      draw(performance.now());
      return {
        dispose,
        setStudio: bindStudio,
        setHeadlight(enabled) {
          headlight.set(Boolean(enabled), performance.now());
          render();
        },
        setModel(part,id) {
          if (!validModel(part,id)) return;
          interact(0,true);
          choose(part,id);
          render();
        },
        modelThumbnail(part,id) {
          const directions = {tailLight:[-.9,.20,.42],headlight:[.90,.22,.32],mirrors:[-.55,.27,.72]};
          return modelThumbnail(buildModel[part](id),transform,directions[part]);
        },
        focusPart, setView, setFov, zoom, reset,
        color(part, value) {
          interact();
          const mat = finishes[part];
          const to = Number.parseInt(value.slice(1), 16);
          transitions.delete(mat);
          if (mat.color.value !== to) {
            transitions.set(mat, { from: channels(mat.color.value), to: channels(to), start: performance.now() });
          }
          render();
        }
      };
    }
  } catch (error) {
    if (!signal.aborted) dispose();
    throw error;
  }
}
