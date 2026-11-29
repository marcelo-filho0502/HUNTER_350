import { motorcycleCatalog, validMotorcycleModel } from "../../data/motorcycleCatalog.js";
import { normalizeAccessoryOptions } from '../../data/accessoryOptions.js';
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

export function readAccessoryOptions() {
  try { return normalizeAccessoryOptions(JSON.parse(localStorage.getItem(storageKey))?.accessories); }
  catch { return normalizeAccessoryOptions(); }
}

export function saveFinishes(finishes, models = readModels(), accessories = readAccessoryOptions()) {
  const hasCustom=Object.values(accessories).some(options=>Object.values(options).some(id=>id!=='factory'));
  localStorage.setItem(storageKey,JSON.stringify({...finishes,models,...(hasCustom?{accessories}:{})}));
}

export const garageStorageKey = 'garagem350.finishes.v2';

function storedGarage() {
  try {
    const state=JSON.parse(localStorage.getItem(garageStorageKey));
    if (state?.version===2 && state.motorcycles && typeof state.motorcycles==='object') return state;
  } catch {}
  return {version:2,activeMotorcycle:'hunter350',motorcycles:{}};
}

export function readActiveMotorcycle() {
  const {activeMotorcycle}=storedGarage();
  return Object.hasOwn(motorcycleCatalog,activeMotorcycle)?activeMotorcycle:'hunter350';
}

export function readMotorcycleConfiguration(motorcycle) {
  const stored=storedGarage().motorcycles[motorcycle.id];
  if (!stored && motorcycle.id==='hunter350')
    return {finishes:readFinishes(),models:readModels(),accessories:readAccessoryOptions()};
  const finishes={...motorcycle.factoryFinishes}, models={...motorcycle.defaultModels};
  for (const part of Object.keys(finishes)) {
    const value=stored?.finishes?.[part];
    if (typeof value==='string' && /^#[0-9a-f]{6}$/i.test(value)) finishes[part]=value.toLowerCase();
  }
  for (const part of Object.keys(models)) {
    const id=stored?.models?.[part];
    if (validMotorcycleModel(motorcycle,part,id)) models[part]=id;
  }
  return {finishes,models,accessories:motorcycle.normalizeAccessoryOptions(stored?.accessories)};
}

export function saveMotorcycleConfiguration(motorcycle, configuration, activate=false) {
  const state=storedGarage();
  if (activate) state.activeMotorcycle=motorcycle.id;
  state.motorcycles[motorcycle.id]=configuration;
  localStorage.setItem(garageStorageKey,JSON.stringify(state));
}
