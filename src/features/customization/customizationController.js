import { validMotorcycleModel } from '../../data/motorcycleCatalog.js';
import { finishCatalog, normalizeAccessoryOptions } from '../../data/accessoryOptions.js';
import { factoryFinishes } from '../../data/palette.js';
import { defaultModels, validModel } from '../../data/modelParts.js';
import { readFinishes, readModels, readAccessoryOptions, saveFinishes, readMotorcycleConfiguration, saveMotorcycleConfiguration } from './configurationStorage.js';

export function createCustomizationController(motorcycle) {
  const originalFinishes=motorcycle?.factoryFinishes ?? factoryFinishes;
  const originalModels=motorcycle?.defaultModels ?? defaultModels;
  const {finishes,models,accessories}=motorcycle?readMotorcycleConfiguration(motorcycle):
    {finishes:readFinishes(),models:readModels(),accessories:readAccessoryOptions()};
  let viewer;
  let saved = true;

  function save() {
    if (motorcycle) saveMotorcycleConfiguration(motorcycle,{finishes,models,accessories});
    else saveFinishes(finishes,models,accessories);
  }

  function autosave() {
    try { save(); saved = true; } catch { saved = false; }
  }

  return {
    get saved() { return saved; },
    finishes,
    models, accessories,
    demo(mode) { viewer.setIndicatorDemo(mode); },
    attach(visualizer) { viewer = visualizer; },
    focus(part) { viewer.focusPart(part); },
    setColor(part, color) {
      if (!Object.hasOwn(originalFinishes, part) || !/^#[0-9a-f]{6}$/i.test(color) || finishes[part] === color) return false;
      finishes[part] = color;
      viewer.color(part, color);
      autosave();
      return true;
    },
    setModel(part, id) {
      if (!(motorcycle?validMotorcycleModel(motorcycle,part,id):validModel(part,id)) || models[part] === id) return false;
      models[part] = id;
      viewer.setModel(part, id);
      autosave();
      return true;
    },
    setAccessoryOption(part,field,id) {
      if (!Object.hasOwn(accessories,part) || !Object.hasOwn(accessories[part],field)
        || !Object.hasOwn(finishCatalog[field],id) || accessories[part][field]===id) return false;
      accessories[part][field]=id;
      viewer.setAccessoryOptions(part,accessories[part]);
      autosave();
      return true;
    },
    reset() { applyConfiguration(); },
    applyPreset(id) {
      const preset=motorcycle?.presets[id];
      if (!preset) return;
      applyConfiguration(preset);
    },
    setFinishStyle(id) {
      if (!Object.hasOwn(motorcycle?.bodyStyles ?? {},id)) return;
      accessories.body.finish=id;
      viewer.setFinishStyle(id);
      autosave();
    },
    paintBody(color) {
      if (!motorcycle?.bodyFinishes || !/^#[0-9a-f]{6}$/i.test(color)) return;
      for (const part of motorcycle.bodyFinishes) {
        finishes[part]=color;
        viewer.color(part,color);
      }
      autosave();
    },
    save
  };

  function applyConfiguration(preset={}) {
    Object.assign(finishes,originalFinishes,preset.finishes);
    Object.assign(models,originalModels,preset.models);
    const previous=Object.fromEntries(Object.entries(accessories));
    Object.assign(accessories,motorcycle ? motorcycle.normalizeAccessoryOptions(preset.accessories) : normalizeAccessoryOptions());
    for (const [part, id] of Object.entries(models)) {
      if (previous[part] && Object.values(previous[part]).some(value=>value!=='factory'))
        viewer.setAccessoryOptions(part,accessories[part],id);
      else viewer.setModel(part,id);
    }
    if (motorcycle?.bodyStyles) viewer.setFinishStyle(accessories.body.finish);
    viewer.setIndicatorDemo?.('off');
    autosave();
    for (const [part, color] of Object.entries(finishes)) viewer.color(part, color);
  }
}
