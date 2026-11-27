import { environmentCatalog, focusModes, graphicQuality } from '../../data/environmentCatalog.js';
import { icon } from './Icon.js';

export function EnvironmentSelector() {
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'environment-trigger';
  trigger.setAttribute('popovertarget','environment-options');
  trigger.setAttribute('aria-label','Ambientes');
  trigger.title = 'Ambientes';
  trigger.innerHTML = `${icon('landscape')}<span>Ambientes</span>`;

  const element = document.createElement('section');
  element.id = 'environment-options';
  element.setAttribute('popover','auto');
  element.setAttribute('aria-labelledby','environment-heading');
  element.className = 'viewer-settings environment-options';
  element.innerHTML = `
    <header><h2 id="environment-heading">Ambientes</h2></header>
    <div class="environment-grid" role="group" aria-label="Cenários">
      ${Object.entries(environmentCatalog).map(([id,entry])=>`
        <button type="button" data-environment="${id}" aria-pressed="false">
          <img src="${import.meta.env.BASE_URL}assets/environments/${id}.webp" alt="" width="320" height="180" loading="lazy" decoding="async">
          <span>${entry.name}</span>
        </button>`).join('')}
    </div>
    <label hidden class="environment-focus">Desfoque do galpão <select>${Object.entries(focusModes).map(([id,entry])=>`
      <option value="${id}">${entry.name}</option>`).join('')}</select></label>
    <label>Qualidade gráfica <select>${Object.entries(graphicQuality).map(([id,entry])=>`
      <option value="${id}">${entry.name}</option>`).join('')}</select></label>
    <p class="viewer-notice" role="status"></p>`;

  const focusRow = element.querySelector('.environment-focus');
  const focus = focusRow.querySelector('select');
  const quality = element.querySelector('label:not(.environment-focus) select');
  const notice = element.querySelector('[role=status]');
  const grid = element.querySelector('.environment-grid');
  let viewer, request = 0;
  function update() {
    const preferences = viewer.viewPreferences;
    quality.value = preferences.quality;
    focus.value = preferences.focus;
    focusRow.hidden = preferences.environment!=='warehouse';
    trigger.title = `Ambiente atual — ${environmentCatalog[preferences.environment].name}`;
    for (const button of grid.querySelectorAll('button'))
      button.setAttribute('aria-pressed',String(button.dataset.environment===preferences.environment));
  }
  focus.onchange = () => viewer.setFocus(focus.value);
  quality.onchange = () => viewer.setQuality(quality.value);
  grid.onclick = async event => {
    const option = event.target.closest('button[data-environment]');
    if (!option) return;
    const sequence=++request;
    notice.textContent='';
    grid.setAttribute('aria-busy','true');
    try {
      if (await viewer.setStudio(option.dataset.environment)) update();
    } catch (error) {
      console.error('Falha na seleção do ambiente', option.dataset.environment, error);
      if (sequence===request) notice.textContent='Não foi possível carregar este ambiente. Tente novamente.';
    } finally {
      if (sequence===request) grid.removeAttribute('aria-busy');
    }
  };
  return {trigger,element,enable(instance) { viewer=instance; update(); }};
}
