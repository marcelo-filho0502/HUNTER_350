import { ControlesIluminacao } from './ControlesIluminacao.js';
import { EnvironmentSelector } from './EnvironmentSelector.js';
import { defaultFov } from '../../features/camera/cameraPresets.js';
import { icon, iconButton } from './Icon.js';

export function ControlesCamera(stage, motorcycle) {
  let current=motorcycle;
  const element = document.createElement('fieldset');
  element.className = 'camera-controls';
  element.disabled = true;
  element.setAttribute('aria-label','Controles da visualização');
  element.innerHTML = `
    <select class="camera-perspective" aria-label="Perspectiva">
    </select>
    ${iconButton('pause','Rotação automática','data-camera="orbit" aria-pressed="true"')}
    ${iconButton('settings','Ajustes da câmera e do estúdio','popovertarget="viewer-settings"')}
    ${iconButton('fullscreen','Tela cheia','data-camera="fullscreen" aria-pressed="false"')}
    <div id="viewer-settings" popover class="viewer-settings" aria-label="Ajustes da visualização">
      <label for="fov">Campo de visão <output for="fov">${defaultFov}°</output></label>
      <input id="fov" type="range" min="24" max="70" value="${defaultFov}">
      <div class="zoom-controls" role="group" aria-label="Zoom e restauração da câmera">
        ${iconButton('minus','Afastar','data-camera="farther"')}
        ${iconButton('plus','Aproximar','data-camera="closer"')}
        ${iconButton('reset','Restaurar câmera','data-camera="reset"')}
      </div>
      <div class="inspection-controls" hidden>
        <label>Inspeção <select aria-label="Inspeção">
          <option value="normal">Materiais</option>
          <option value="clay">Clay</option>
          <option value="zebra">Zebra</option>
          <option value="wireframe">Wireframe</option>
          <option value="normals">Normais</option>
          <option value="anchors">Âncoras de montagem</option>
          <option value="neutral">Estúdio neutro</option>
          <option value="mechanical">Sem carenagens</option>
        </select></label>
        <label><input type="checkbox" data-ortho> Projeção ortográfica</label>
        <label data-dashboard><input type="checkbox"> Painel LCD</label>
        <label data-tail>Lanterna <select aria-label="Demonstração da lanterna">
          <option value="off">Desligada</option>
          <option value="position">Luz de posição</option>
          <option value="brake">Luz de freio</option>
        </select></label>
      </div>
      <p class="viewer-notice" role="status"></p>
    </div>`;
  let viewer;
  let preferredFov = defaultFov;
  const get = selector => element.querySelector(selector);
  const perspective = get('.camera-perspective');
  const orbit = get('[data-camera="orbit"]');
  const fullscreen = get('[data-camera="fullscreen"]');
  const fov = get('#fov');
  const settings = get('#viewer-settings');
  const notice = get('.viewer-notice');
  const inspectionPanel=get('.inspection-controls');
  const inspection=inspectionPanel.querySelector('select');
  const ortho=get('[data-ortho]');
  const dashboard=get('[data-dashboard] input');
  const tail=get('[data-tail] select');
  dashboard.onchange=()=>viewer.setDashboard(dashboard.checked);
  tail.onchange=()=>viewer.setTailDemo(tail.value);
  function setMotorcycle(descriptor) {
    current=descriptor;
    const groups=current.cameraGroups.map(([label,views])=>{
      const group=document.createElement('optgroup');
      group.label=label;
      group.append(...Object.entries(views).filter(([id])=>id!=='lightTest').map(([id,[label]])=>new Option(label,id)));
      return group;
    });
    const free=new Option('Vista livre','');
    free.disabled=true;
    const lamps=document.createElement('optgroup');
    lamps.label='Iluminação';
    lamps.append(new Option('Teste do farol','lightTest'));
    perspective.replaceChildren(free,...groups,lamps);
    perspective.value='studio';
    inspectionPanel.hidden=!current.hiddenForInspection;
    inspection.value='normal';
    ortho.checked=false;
    dashboard.closest('label').hidden=!current.demonstrations?.dashboard;
    dashboard.checked=false;
    tail.closest('label').hidden=!current.demonstrations?.tail;
    tail.value='off';
    preferredFov=defaultFov;
    showFov(defaultFov);
  }
  inspection.onchange=ortho.onchange=()=>viewer.setInspection(inspection.value,ortho.checked);
  setMotorcycle(current);
  const environments = EnvironmentSelector();
  orbit.after(ControlesIluminacao(enabled=>viewer.setHeadlight(enabled)),environments.trigger);
  element.append(environments.element);

  function showFov(value) {
    fov.value = value;
    get('output').value = `${value}°`;
  }
  perspective.onchange = () => {
    const id = perspective.value;
    if (!id) return;
    const effective = current.cameraViews[id][1]?.fov ?? preferredFov;
    viewer.setPerspective(id,effective);
    showFov(effective);
  };
  fov.oninput = () => {
    preferredFov = fov.valueAsNumber;
    showFov(preferredFov);
    viewer.setFov(preferredFov);
  };
  get('[data-camera="closer"]').onclick = () => viewer.zoom(1/.86);
  get('[data-camera="farther"]').onclick = () => viewer.zoom(1/1.16);
  get('[data-camera="reset"]').onclick = () => {
    viewer.reset();
    preferredFov = defaultFov;
    showFov(defaultFov);
    perspective.value = 'studio';
  };

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let orbitEnabled = true;
  function reflectOrbit() {
    const running = orbitEnabled && !reduced.matches;
    orbit.disabled = reduced.matches;
    orbit.setAttribute('aria-pressed',String(running));
    orbit.innerHTML = icon(running ? 'pause' : 'orbit');
    orbit.title = reduced.matches ? 'Rotação pausada por movimento reduzido' : running ? 'Pausar rotação' : 'Ativar rotação';
  }
  orbit.onclick = () => {
    orbitEnabled = !orbitEnabled;
    viewer.setAutoOrbit(orbitEnabled);
    reflectOrbit();
  };

  fullscreen.hidden = !document.fullscreenEnabled;
  fullscreen.onclick = async () => {
    try {
      if (document.fullscreenElement === stage) await document.exitFullscreen();
      else await stage.requestFullscreen();
    } catch {
      notice.textContent = 'Tela cheia indisponível neste navegador.';
      settings.showPopover();
    }
  };

  return {
    element,setMotorcycle,
    showPerspective: id => { perspective.value = id; },
    enable(instance,signal) {
      viewer = instance;
      environments.enable(viewer);
      element.disabled = false;
      reflectOrbit();
      reduced.addEventListener('change',reflectOrbit,{signal});
      document.addEventListener('fullscreenchange',()=>{
        const active = document.fullscreenElement === stage;
        fullscreen.setAttribute('aria-pressed',String(active));
        fullscreen.title = active ? 'Sair da tela cheia' : 'Tela cheia';
      },{signal});
    }
  };
}
