import { finishCatalog, normalizeAccessoryOptions } from '../../data/accessoryOptions.js';
import { factoryFinishes } from '../../data/palette.js';
import { defaultModels, validModel } from '../../data/modelParts.js';
import { readFinishes, readModels, readAccessoryOptions, saveFinishes } from './configurationStorage.js';

export function createCustomizationController() {
  const finishes = readFinishes();
  const models = readModels();
  const accessories = readAccessoryOptions();
  let viewer;
  let saved = true;

  function save() {
    saveFinishes(finishes, models, accessories);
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
      if (!Object.hasOwn(factoryFinishes, part) || !/^#[0-9a-f]{6}$/i.test(color) || finishes[part] === color) return false;
      finishes[part] = color;
      viewer.color(part, color);
      autosave();
      return true;
    },
    setModel(part, id) {
      if (!validModel(part, id) || models[part] === id) return false;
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
    reset() {
      Object.assign(finishes, factoryFinishes);
      Object.assign(models, defaultModels);
      const previous=Object.fromEntries(Object.entries(accessories));
      Object.assign(accessories,normalizeAccessoryOptions());
      for (const [part, id] of Object.entries(models)) {
        if (previous[part] && Object.values(previous[part]).some(value=>value!=='factory'))
          viewer.setAccessoryOptions(part,accessories[part],id);
        else viewer.setModel(part,id);
      }
      viewer.setIndicatorDemo?.('off');
      autosave();
      for (const [part, color] of Object.entries(finishes)) viewer.color(part, color);
    },
    save
  };
}
