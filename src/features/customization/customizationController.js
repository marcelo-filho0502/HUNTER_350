import { factoryFinishes } from '../../data/palette.js';
import { defaultModels, validModel } from '../../data/modelParts.js';
import { readFinishes, readModels, saveFinishes } from './configurationStorage.js';

export function createCustomizationController() {
  const finishes = readFinishes();
  const models = readModels();
  let viewer;
  let saved = true;

  function save() {
    saveFinishes(finishes, models);
  }

  function autosave() {
    try { save(); saved = true; } catch { saved = false; }
  }

  return {
    get saved() { return saved; },
    finishes,
    models,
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
    reset() {
      Object.assign(finishes, factoryFinishes);
      Object.assign(models, defaultModels);
      for (const [part, id] of Object.entries(models)) viewer.setModel(part, id);
      autosave();
      for (const [part, color] of Object.entries(finishes)) viewer.color(part, color);
    },
    save
  };
}
