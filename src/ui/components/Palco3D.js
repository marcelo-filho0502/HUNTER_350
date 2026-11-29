import { ControlesCamera } from './ControlesCamera.js';
import { createViewer } from '../../renderer/createViewer.js';

export async function Palco3D(element, finishes, models, accessories, motorcycle) {
  const canvas = element.querySelector('canvas');
  const hint = element.querySelector('#drag-hint');
  const loading = element.querySelector('#loading');
  const progress = element.querySelector('progress');
  const recovery = element.querySelector('#environment-recovery');
  const controls = ControlesCamera(element,motorcycle);
  element.append(controls.element);
  const lifecycle = new AbortController();
  window.addEventListener('pagehide', event => {
    if (!event.persisted) lifecycle.abort();
  });

  try {
    const viewer = await createViewer(canvas, {
      motorcycleId:motorcycle.id, finishes, models, accessories,
      signal: lifecycle.signal,
      onProgress: value => { progress.value = value; },
      onOrbit: () => controls.showPerspective(''),
      onPerspective: controls.showPerspective,
      onEnvironmentRecovery: name => {
        recovery.textContent = name ? `Falha ao abrir ${name}. O visor abriu o Estúdio cinematográfico. Recarregue a página para tentar novamente.` : '';
        recovery.hidden = !name;
      },
      onInteract: () => { hint.hidden = true; }
    });
    controls.enable(viewer, lifecycle.signal);
    canvas.tabIndex = 0;
    hint.hidden = false;
    return {viewer,controls};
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
