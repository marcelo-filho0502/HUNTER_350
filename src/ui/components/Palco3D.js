import { ControlesCamera } from './ControlesCamera.js';
import { createViewer } from '../../renderer/createViewer.js';

export async function Palco3D(element, finishes, models) {
  const canvas = element.querySelector('canvas');
  const hint = element.querySelector('#drag-hint');
  const loading = element.querySelector('#loading');
  const progress = element.querySelector('progress');
  const controls = ControlesCamera();
  element.insertBefore(controls.element, element.querySelector('#color-sheet'));
  const lifecycle = new AbortController();
  window.addEventListener('pagehide', event => {
    if (!event.persisted) lifecycle.abort();
  });

  try {
    const viewer = await createViewer(canvas, {
      finishes, models,
      signal: lifecycle.signal,
      onProgress: value => { progress.value = value; },
      onOrbit: controls.clearAngle,
      onInteract: () => { hint.hidden = true; }
    });
    controls.enable(viewer);
    canvas.tabIndex = 0;
    hint.hidden = false;
    return viewer;
  } catch (error) {
    if (!lifecycle.signal.aborted) {
      element.querySelector('#viewer-error').hidden = false;
      console.warn('Visor 3D indisponível', error);
    }
  } finally {
    loading.hidden = true;
    element.setAttribute('aria-busy', 'false');
  }
}
