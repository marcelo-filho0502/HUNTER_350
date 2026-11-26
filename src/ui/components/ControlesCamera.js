import { ControlesIluminacao } from './ControlesIluminacao.js';
import { studioModes } from '../../environment/studioLighting.js';
import { defaultFov, studioAngle } from '../../features/camera/cameraPresets.js';

const angles = [
  ['3/4', studioAngle], ['Direita', [0, .05]], ['Esquerda', [Math.PI, .05]],
  ['Frente', [Math.PI / 2, .12]], ['Traseira', [-Math.PI / 2, .12]],
  ['Superior', [0, 1.52]], ['Inferior', [0, -1.52]], ['3/4 traseiro', [-.68,.16]]
];

export function ControlesCamera() {
  const element = document.createElement('fieldset');
  element.className = 'camera-controls';
  element.disabled = true;
  element.setAttribute('aria-label', 'Controles da câmera');
  element.innerHTML = `
    <div class="camera-fov">
      <label for="fov">Campo de visão</label>
      <input id="fov" type="range" min="24" max="70" value="${defaultFov}">
      <output for="fov">${defaultFov}°</output>
      <div class="studio-controls">
        <select class="studio-mode" aria-label="Iluminação do estúdio">
        ${Object.entries(studioModes).map(([mode,label])=>`<option value="${mode}">${label}</option>`).join('')}
        </select>
      </div>
    </div>
    <div class="camera-angles" role="group" aria-label="Ângulos da câmera"></div>
    <div class="camera-tools" role="group" aria-label="Zoom e restauração da câmera">
      <button type="button" data-camera="closer" aria-label="Aproximar">+</button>
      <button type="button" data-camera="farther" aria-label="Afastar">−</button>
      <button type="button" data-camera="reset" aria-label="Restaurar câmera">↺</button>
    </div>`;
  let viewer;
  const angleTrack = element.querySelector('.camera-angles');
  const fov = element.querySelector('input');
  const output = element.querySelector('output');
  const buttons = angles.map(([name, angle], index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = name;
    button.addEventListener('click', () => {
      viewer.setView(...angle);
      setActive(index);
    });
    angleTrack.append(button);
    return button;
  });

  function setActive(active) {
    buttons.forEach((button, index) => button.setAttribute('aria-pressed', String(index === active)));
  }

  setActive(0);
  fov.addEventListener('input', () => {
    output.value = `${fov.value}°`;
    viewer.setFov(fov.valueAsNumber);
  });
  const studio = element.querySelector('.studio-mode');
  studio.after(ControlesIluminacao(enabled => viewer.setHeadlight(enabled)));
  studio.addEventListener('change',()=>viewer.setStudio(studio.value));
  element.querySelector('[data-camera="closer"]').onclick = () => viewer.zoom(1 / .86);
  element.querySelector('[data-camera="farther"]').onclick = () => viewer.zoom(1 / 1.16);
  element.querySelector('[data-camera="reset"]').onclick = () => {
    viewer.reset();
    fov.value = defaultFov;
    output.value = `${defaultFov}°`;
    setActive(0);
  };

  return {
    element,
    clearAngle: () => setActive(-1),
    enable(instance) {
      viewer = instance;
      element.disabled = false;
    }
  };
}
