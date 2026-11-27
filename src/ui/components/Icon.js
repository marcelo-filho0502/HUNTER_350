const paths = {
  landscape: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 16 6-6 4 4 2-2 6 5"/><circle cx="16.5" cy="8.5" r=".8"/>',
  arrow: '<path d="m9 18 6-6-6-6"/>',
  back: '<path d="m15 18-6-6 6-6"/>',
  up: '<path d="m6 15 6-6 6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  orbit: '<path d="M20 7v5h-5m5-.5a8 8 0 1 0-2 6"/>',
  pause: '<path d="M9 5v14M15 5v14"/>',
  plus: '<path d="M5 12h14m-7-7v14"/>',
  minus: '<path d="M5 12h14"/>',
  reset: '<path d="M4 7v5h5m-5-.5a8 8 0 1 1 2 6"/>',
  fullscreen: '<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
  panel: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M15 5v14"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
  settings: '<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2" fill="currentColor"/><circle cx="15" cy="17" r="2" fill="currentColor"/>'
};
export function icon(name) {
  return `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
}
export function iconButton(name,label,attributes='') {
  return `<button class="icon-button" type="button" aria-label="${label}" title="${label}" ${attributes}>${icon(name)}</button>`;
}
