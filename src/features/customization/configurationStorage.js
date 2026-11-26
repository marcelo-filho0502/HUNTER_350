import { palette, factoryFinishes } from '../../data/palette.js';
import { defaultModels, validModel } from '../../data/modelParts.js';

const storageKey = 'garagem350.finishes.v1';

export function readFinishes() {
  const finishes = { ...factoryFinishes };
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    for (const [part, { options }] of Object.entries(palette)) {
      const value = saved?.[part];
      if (Number.isInteger(value) && options[value]) finishes[part] = options[value][1];
      if (typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value)) finishes[part] = value.toLowerCase();
    }
  } catch {}
  return finishes;
}

export function readModels() {
  const models = { ...defaultModels };
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey))?.models;
    for (const part of Object.keys(models)) {
      if (validModel(part,stored?.[part])) models[part] = stored[part];
    }
  } catch {}
  return models;
}

export function saveFinishes(finishes, models = readModels()) {
  localStorage.setItem(storageKey, JSON.stringify({...finishes, models}));
}
