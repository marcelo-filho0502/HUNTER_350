import { environmentCatalog, focusModes, graphicQuality } from '../../data/environmentCatalog.js';

const key = 'garagem350.viewer.v1';
const defaults = {environment:'cinematic',quality:'balanced',focus:'cinematic'};

export function readViewPreferences() {
  let saved;
  try { saved = JSON.parse(localStorage.getItem(key)); } catch {}
  const preferences = {
    environment: Object.hasOwn(environmentCatalog,saved?.environment) ? saved.environment : defaults.environment,
    quality: Object.hasOwn(graphicQuality,saved?.quality) ? saved.quality : defaults.quality,
    focus: Object.hasOwn(focusModes,saved?.focus) ? saved.focus : defaults.focus
  };
  if (typeof saved?.environment === 'string' && saved.environment !== preferences.environment)
    saveViewPreferences({environment:preferences.environment});
  return preferences;
}

export function saveViewPreferences(preferences) {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? 'null');
    localStorage.setItem(key,JSON.stringify({...saved,...preferences}));
  } catch {
    try { localStorage.setItem(key,JSON.stringify(preferences)); } catch {}
  }
}
