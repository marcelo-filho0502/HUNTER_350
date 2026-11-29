import { indicatorLevel } from '../features/lighting/indicatorDemo.js';
import { headlightBeam } from '../environment/headlightBeam.js';
import { createHeadlightController } from '../features/lighting/headlightController.js';
import { createEnvironmentManager } from '../environment/environmentManager.js';
import { environmentCatalog, focusModes, graphicQuality } from '../data/environmentCatalog.js';
import { readViewPreferences, saveViewPreferences } from '../features/customization/viewPreferences.js';
import { atmosphereGeometry } from '../environment/atmosphere.js';
import { modelThumbnail } from '../features/customization/modelThumbnail.js';
import { defaultFov } from '../features/camera/cameraPresets.js';
import { createCameraController } from '../features/camera/cameraController.js';
import { createMotorcycle, getMotorcycle, defaultMotorcycle, validMotorcycleModel } from '../data/motorcycleCatalog.js';
import { transform } from './transforms.js';
import { createWebGLResources } from './webglResources.js';
import { createMeshBuffers } from './meshBuffers.js';
import { createSceneRenderer } from './sceneRenderer.js';

const channels = value => [value >> 16, (value >> 8) & 255, value & 255];
const rgbHex = value => `#${value.toString(16).padStart(6,"0")}`;
const nextPaint = () => new Promise(resolve => {
  let frame;
  const complete=()=>{
    clearTimeout(timeout);
    cancelAnimationFrame(frame);
    resolve();
  };
  // Hidden or throttled tabs can defer animation frames indefinitely.
  const timeout=setTimeout(complete,120);
  frame=requestAnimationFrame(()=>{frame=requestAnimationFrame(complete);});
});

export async function createViewer(canvas, { motorcycleId = defaultMotorcycle, finishes: colors, models = {}, accessories = {}, signal, onProgress, onInteract, onOrbit, onPerspective = () => {}, onEnvironmentRecovery = () => {} }) {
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

    const preferences = readViewPreferences();
    let motorcycle = getMotorcycle(motorcycleId);
    let model = createMotorcycle(motorcycle.id,{quality:preferences.quality});
    onProgress(68);
    await nextPaint();
    signal.throwIfAborted();

    return await mountScene();

    async function mountScene() {
      const { upload, batch, release, wireframe } = createMeshBuffers(gl, resources);
      const drawScene = createSceneRenderer(gl, program, canvas, channels);
      disposeScene = drawScene.dispose;
      let diagnostic, parts={}, base, active={}, selected={}, appearance={}, indicatorSets={};
      let opaque, overlays, transparent, lamp, bikeBounds, windowDust;
      let inspection='normal', orthographic=false, dashboard=false, tailMode='off';
      const thumbnailCache=new Map();
      const headlight = createHeadlightController();
      let indicatorMode='off', indicatorStart=0;

      function buildPart(descriptor, instance, part, id, models, options) {
        const geometry=instance.buildModel[part](id,false,descriptor.modelOptions(part,models,options));
        const lights=geometry.lightEmitters
          ? headlightBeam(id,geometry.lightOrigin,geometry.lightEmitters,descriptor.headlightProfile(id)) : undefined;
        return {buffers:batch(geometry.children,true), geometry, lights, emitters:geometry.indicatorEmitters};
      }
      function install(descriptor,instance,config) {
        const next={}, nextParts={}, nextIndicators={};
        const defaults=descriptor.defaultModels;
        const nextSelected=Object.fromEntries(Object.entries(defaults).map(([part,id])=>
          [part,validMotorcycleModel(descriptor,part,config.models[part])?config.models[part]:id]));
        const nextAppearance={...config.accessories};
        let nextBase, nextLamp;
        try {
          nextBase=batch(instance.bike.children,true);
          if (instance.fairings) {
            next.fairings=batch(instance.fairings.children,true);
            nextParts.fairings=instance.fairings;
          }
          const mountedVariants={...nextSelected};
          for(const part of Object.keys(nextSelected))
            Object.assign(mountedVariants,descriptor.linkedParts(part,nextSelected));
          for(const [part,id] of Object.entries(mountedVariants)) {
            const {buffers,geometry,lights,emitters}=buildPart(descriptor,instance,part,id,nextSelected,nextAppearance);
            next[part]=buffers;
            if(instance.buildMountInspection) nextParts[part]=geometry;
            if(lights) nextLamp=lights;
            if(emitters) nextIndicators[part]=emitters;
          }
        } catch (error) {
          if(nextBase) release(nextBase);
          for(const group of Object.values(next)) release(group);
          throw error;
        }
        if(base) release(base);
        for(const group of Object.values(active)) release(group);
        model=instance;
        motorcycle=descriptor;
        base=nextBase;
        active=next;
        parts=nextParts;
        selected=nextSelected;
        appearance=nextAppearance;
        lamp=nextLamp;
        indicatorSets=nextIndicators;
        model.applyFinishStyle?.(appearance.body?.finish);
        model.setDashboard?.(dashboard);
        model.setTailDemo?.(tailMode);
        for (const [part,color] of Object.entries(config.finishes)) {
          if (model.finishes[part]) applyColor(model.finishes[part],color);
        }
        collect();
      }
      function collect() {
        if(diagnostic) {
          release(diagnostic);
          diagnostic=undefined;
        }
        const all=[base,...Object.values(active)];
        bikeBounds=all.reduce((result,group)=>result.map((value,i)=>
          i<3 ? Math.min(value,group.bounds[i]) : Math.max(value,group.bounds[i])),base.bounds);
        const groups=[base,...Object.entries(active).filter(([part])=>
          !['mechanical','anchors'].includes(inspection) || !motorcycle.hiddenForInspection?.includes(part)).map(([,group])=>group)];
        opaque=groups.flatMap(group=>group.solids);
        overlays=groups.flatMap(group=>group.decals);
        transparent=groups.flatMap(group=>group.translucent);
        if(inspection==='anchors' && model.buildMountInspection) {
          diagnostic=batch(model.buildMountInspection().children);
          opaque.push(...diagnostic.solids);
        }
        if(inspection==='wireframe' && model.buildMountInspection) {
          diagnostic=wireframe([model.bike,...Object.values(parts)].flatMap(group=>group.children));
        }
      }
      function choose(part,id,force=false) {
        const changed=selected[part]!==id;
        if (!changed && !force) return;
        const nextSelected={...selected,[part]:id};
        const replacements={ [part]:id,...(changed?motorcycle.linkedParts(part,nextSelected):{}) };
        const next={};
        try {
          for (const [key,variant] of Object.entries(replacements)) {
            next[key]=buildPart(motorcycle,model,key,variant,nextSelected,appearance);
          }
        } catch (error) {
          for (const {buffers} of Object.values(next)) release(buffers);
          throw error;
        }
        selected=nextSelected;
        for (const [key,{buffers,geometry,lights,emitters}] of Object.entries(next)) {
          if(active[key]) release(active[key]);
          active[key]=buffers;
          if(model.buildMountInspection) parts[key]=geometry;
          if(lights) lamp=lights;
          if(emitters) indicatorSets[key]=emitters;
          else delete indicatorSets[key];
        }
        collect();
      }
      install(motorcycle,model,{finishes:colors,models,accessories});
      const atmosphere = atmosphereGeometry();
      const beam = upload(atmosphere.slices,null,3);
      const dust = upload(atmosphere.dust,null,4);
      const lampAir = { ...beam, mode:6 };
      const sceneStart = performance.now();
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
        createCameraController({ canvas, motion, options, render, onInteract, getMotorcycle:()=>motorcycle, onOrbit: () => { perspective = ''; onOrbit(); } });
      function setPerspective(id, fov) {
        if (!Object.hasOwn(motorcycle.cameraViews,id)) return;
        perspective = id;
        const view = motorcycle.resolveCamera(id,selected);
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
        drawScene({ camera, bikeBounds, inspection, orthographic, useVehicleBounds:Boolean(motorcycle.initialCamera), focus:focusModes[preferences.focus].strength, windowDust, environment:backdrop, quality:graphicQuality[preferences.quality], wire:inspection==='wireframe'?diagnostic?.solids[0]:undefined, opaque, overlays, transparent, beam, dust, sceneStart,
          now, reducedMotion: motion.matches, lamp, lampAir, lampLevel: inspection==='normal' && lamp ? headlight.at(now) : 0 });
        if (!motion.matches || moving || transitions.size || headlight.transitioning(now)) render();
      }

      motion.addEventListener('change', render, options);
      observer = new ResizeObserver(render);
      observer.observe(canvas);
      onProgress(100);
      draw(performance.now());
      return {
        dispose,
        async setMotorcycle(id,config) {
          const descriptor=getMotorcycle(id);
          await nextPaint();
          signal.throwIfAborted();
          const instance=createMotorcycle(id,{quality:preferences.quality});
          install(descriptor,instance,config);
          transitions.clear();
          indicatorMode='off';
          dashboard=false;
          tailMode='off';
          model.setDashboard?.(dashboard);
          model.setTailDemo?.(tailMode);
          inspection='normal';
          orthographic=false;
          collect();
          setPerspective('studio',defaultFov);
          cancelAnimationFrame(frame);
          draw(performance.now());
        },
        setFinishStyle(id) {
          if (!model.applyFinishStyle) return;
          appearance.body={finish:id};
          model.applyFinishStyle(id);
          render();
        },
        setDashboard(enabled) {
          dashboard=enabled;
          model.setDashboard?.(enabled);
          render();
        },
        setTailDemo(mode) {
          tailMode=mode;
          model.setTailDemo?.(mode);
          render();
        },
        setInspection(mode,ortho) {
          inspection=mode;
          orthographic=ortho;
          collect();
          render();
        },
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
          if (preferences.quality===id) return;
          if (motorcycle.initialCamera) {
            const finishes=Object.fromEntries(Object.entries(model.finishes).map(([part,mat])=>[
              part,transitions.has(mat)?rgbHex(transitions.get(mat).value):rgbHex(mat.color.value)
            ]));
            install(motorcycle,createMotorcycle(motorcycle.id,{quality:id}),{finishes,models:selected,accessories:appearance});
            transitions.clear();
          }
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
          if (!validMotorcycleModel(motorcycle,part,id)) return;
          appearance[part]={...options};
          choose(part,id,true);
          render();
        },
        setModel(part,id) {
          if (!validMotorcycleModel(motorcycle,part,id)) return;
          interact(0,true);
          choose(part,id);
          if (part === 'plate' && perspective === 'plate') setPerspective('plate');
          render();
        },
        modelThumbnail(part,id) {
          const directions = {tailLight:[-.9,.20,.42],headlight:[.90,.22,.32],mirrors:[-.55,.27,.72],
            wheels:[.23,.13,.95],tires:[.75,.30,.66],frontFender:[.42,.53,.87],rearFender:[-.64,.48,.86],
            frontIndicators:[.88,.23,.36],rearIndicators:[-.88,.23,.36],plate:[-.90,.18,id==='sideLeft'?-.41:.41]};
          const key=`${motorcycle.id}:${part}:${id}`;
          if (!thumbnailCache.has(key))
            thumbnailCache.set(key,modelThumbnail(model.buildModel[part](id,true),transform,directions[part] ?? [.57,.33,.75]));
          const source=thumbnailCache.get(key);
          const canvas=source.cloneNode();
          canvas.getContext('2d').drawImage(source,0,0);
          return canvas;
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
          const mat = model.finishes[part];
          if(!mat) return;
          const to = Number.parseInt(value.slice(1), 16);
          transitions.delete(mat);
          if (mat.color.value !== to) {
            transitions.set(mat, { from: channels(mat.color.value), to: channels(to), value:to, start: performance.now() });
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
