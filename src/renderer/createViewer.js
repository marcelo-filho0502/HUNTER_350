import { indicatorLevel } from '../features/lighting/indicatorDemo.js';
import { cameraViews, plateView } from '../features/camera/cameraPresets.js';
import { headlightBeam } from '../environment/headlightBeam.js';
import { createHeadlightController } from '../features/lighting/headlightController.js';
import { createEnvironmentManager } from '../environment/environmentManager.js';
import { environmentCatalog, focusModes, graphicQuality } from '../data/environmentCatalog.js';
import { readViewPreferences, saveViewPreferences } from '../features/customization/viewPreferences.js';
import { atmosphereGeometry } from '../environment/atmosphere.js';
import { defaultModels, validModel, plateMountModels } from '../data/modelParts.js';
import { modelThumbnail } from '../features/customization/modelThumbnail.js';
import { createCameraController } from '../features/camera/cameraController.js';
import { createBike } from '../model/createBike.js';
import { transform } from './transforms.js';
import { createWebGLResources } from './webglResources.js';
import { createMeshBuffers } from './meshBuffers.js';
import { createSceneRenderer } from './sceneRenderer.js';

const channels = value => [value >> 16, (value >> 8) & 255, value & 255];
const nextPaint = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));

export async function createViewer(canvas, { finishes: colors, models = defaultModels, accessories = {}, signal, onProgress, onInteract, onOrbit, onPerspective = () => {}, onEnvironmentRecovery = () => {} }) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true });
  if (!gl) throw new Error('WebGL indisponível');
  const { program, resources, environments, compile, dispose: disposeResources } = createWebGLResources(gl);
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  let observer, disposeScene;
  let frame = 0;

  function dispose() {
    signal.removeEventListener('abort', dispose);
    listeners.abort();
    observer?.disconnect();
    cancelAnimationFrame(frame);
    disposeScene?.();
    disposeResources();
  }

  signal.addEventListener('abort', dispose, { once: true });
  try {
    onProgress(12);
    await nextPaint();
    signal.throwIfAborted();
    compile();
    onProgress(34);
    await nextPaint();
    signal.throwIfAborted();

    const { bike, finishes, buildModel } = createBike();
    onProgress(68);
    await nextPaint();
    signal.throwIfAborted();

    return await mountScene();

    async function mountScene() {
      const { upload, batch, release } = createMeshBuffers(gl, resources);
      const drawScene = createSceneRenderer(gl, program, canvas, channels);
      disposeScene = drawScene.dispose;
      const base = batch(bike.children,true);
      const selected = {};
      const active = {};
      let opaque, overlays, transparent, lamp, bikeBounds, windowDust;
      const headlight = createHeadlightController();
      const appearance={...accessories};
      const indicatorSets={};
      let indicatorMode='off', indicatorStart=0;
      function mount(part,id) {
        const options=part==='plate'?{rearFender:selected.rearFender}:appearance[part];
        const model=buildModel[part](id,false,options);
        swap(part,batch(model.children,true));
        if (part==='headlight') lamp=headlightBeam(id,model.lightOrigin,model.lightEmitters);
        if (model.indicatorEmitters) indicatorSets[part]=model.indicatorEmitters;
      }
      function choose(part,id,force=false) {
        const changed=selected[part]!==id;
        if (!changed && !force) return;
        selected[part]=id;
        mount(part,id);
        if (changed && part==='rearFender' && selected.plate && !plateMountModels[selected.plate].points)
          mount('plate',selected.plate);
        const groups = [base,...Object.values(active)];
        bikeBounds = groups.reduce((result,group)=>result.map((value,i)=>
          i<3 ? Math.min(value,group.bounds[i]) : Math.max(value,group.bounds[i])),base.bounds);
        opaque = groups.flatMap(group=>group.solids);
        overlays = groups.flatMap(group=>group.decals);
        transparent = groups.flatMap(group=>group.translucent);
      }
      function swap(part, next) {
        if (active[part]) release(active[part]);
        active[part] = next;
      }
      for(const [part,id] of Object.entries(defaultModels))
        choose(part,validModel(part,models[part]) ? models[part] : id);
      const atmosphere = atmosphereGeometry();
      const beam = upload(atmosphere.slices,null,3);
      const dust = upload(atmosphere.dust,null,4);
      const lampAir = { ...beam, mode:6 };
      const sceneStart = performance.now();
      const preferences = readViewPreferences();
      const environment = createEnvironmentManager({gl,textures:environments,batch,release,signal});
      try {
        await environment.select(preferences.environment,true);
      } catch (error) {
        if (preferences.environment === 'cinematic') throw error;
        console.error('Falha ao abrir o ambiente salvo. Usando cinematic.', error);
        await environment.select('cinematic',true);
        onEnvironmentRecovery(environmentCatalog[preferences.environment].name);
      }
      signal.throwIfAborted();
      canvas.dataset.activeEnvironment = environment.active;

      const motion = matchMedia('(prefers-reduced-motion: reduce)');
      let perspective = 'studio';
      const { camera, update, interact, focusPart, setView, setFov, zoom, reset, setAutoOrbit } =
        createCameraController({ canvas, motion, options, render, onInteract, onOrbit: () => { perspective = ''; onOrbit(); } });
      function setPerspective(id, fov) {
        if (!Object.hasOwn(cameraViews,id)) return;
        perspective = id;
        const view = id === 'plate' ? plateView(selected.plate) : cameraViews[id][1];
        setView(Number.isFinite(fov) ? {...view,fov} : view);
        onPerspective(id);
      }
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
        for (const emitters of Object.values(indicatorSets))
          for (const {emitter,side,segment} of emitters)
            emitter.emissive=indicatorLevel(indicatorMode,side,segment,now-indicatorStart,motion.matches);
        const backdrop = environment.at(now,motion.matches);
        if (!windowDust && backdrop.target.profile.aperture)
          windowDust = upload(atmosphere.windowDust,null,4);
        drawScene({ camera, bikeBounds, focus:focusModes[preferences.focus].strength, windowDust, environment:backdrop, quality:graphicQuality[preferences.quality], opaque, overlays, transparent, beam, dust, sceneStart,
          now, reducedMotion: motion.matches, lamp, lampAir, lampLevel: headlight.at(now) });
        if (!motion.matches || moving || transitions.size || headlight.transitioning(now)) render();
      }

      motion.addEventListener('change', render, options);
      observer = new ResizeObserver(render);
      observer.observe(canvas);
      onProgress(100);
      draw(performance.now());
      return {
        dispose,
        get viewPreferences() { return {...preferences, environment:environment.active}; },
        async setStudio(id) {
          if (!await environment.select(id,motion.matches)) return false;
          preferences.environment = environment.active;
          saveViewPreferences(preferences);
          canvas.dataset.activeEnvironment = environment.active;
          onEnvironmentRecovery('');
          render();
          return true;
        },
        setFocus(id) {
          if (!Object.hasOwn(focusModes,id)) return;
          preferences.focus=id;
          saveViewPreferences(preferences);
          render();
        },
        setQuality(id) {
          if (!Object.hasOwn(graphicQuality,id)) return;
          preferences.quality=id;
          saveViewPreferences(preferences);
          render();
        },
        setHeadlight(enabled) {
          headlight.set(Boolean(enabled), performance.now());
          render();
        },
        setIndicatorDemo(mode) {
          if (!['off','left','right','hazards'].includes(mode) || indicatorMode===mode) return;
          indicatorMode=mode;
          indicatorStart=performance.now();
          render();
        },
        setAccessoryOptions(part,options,id=selected[part]) {
          if (!validModel(part,id)) return;
          appearance[part]={...options};
          choose(part,id,true);
          render();
        },
        setModel(part,id) {
          if (!validModel(part,id)) return;
          interact(0,true);
          choose(part,id);
          if (part === 'plate' && perspective === 'plate') setPerspective('plate');
          render();
        },
        modelThumbnail(part,id) {
          const directions = {tailLight:[-.9,.20,.42],headlight:[.90,.22,.32],mirrors:[-.55,.27,.72],
            wheels:[.23,.13,.95],tires:[.75,.30,.66],frontFender:[.42,.53,.87],rearFender:[-.64,.48,.86],
            frontIndicators:[.88,.23,.36],rearIndicators:[-.88,.23,.36],plate:[-.90,.18,id==='sideLeft'?-.41:.41]};
          return modelThumbnail(buildModel[part](id,true),transform,directions[part]);
        },
        focusPart(part) {
          if (part === 'headlight' && perspective === 'lightTest') return;
          if (part === 'plate') {
            setPerspective('plate');
            return;
          }
          focusPart(part);
        },
        setPerspective, setAutoOrbit, setView, setFov, zoom,
        reset() { perspective = 'studio'; reset(); },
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
