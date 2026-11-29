import { accessoryParts, finishCatalog } from '../../data/accessoryOptions.js';
import { ModelosPeca } from './ModelosPeca.js';
import { modelParts } from '../../data/modelParts.js';
import { palette } from '../../data/palette.js';
import { AmostrasCor } from './AmostrasCor.js';
import { PaletaCompleta } from './PaletaCompleta.js';
import { icon } from './Icon.js';

const groups = [
  ['Acabamento','Tanque, logotipo e banco', ['paint','logo','trim','seat']],
  ['Rodas e pneus','Aros, cores e banda de rodagem', ['wheels','rim','tires']],
  ['Mecânica','Suspensão, molas e escapamento', ['shocks','shockBody','exhaust']],
  ['Iluminação','Farol, lanterna e setas', ['headlight','tailLight','frontIndicators','rearIndicators']],
  ['Acessórios','Para-lamas, retrovisores e placa', ['mirrors','plate','frontFender','rearFender']]
];
const labels = {paint:'Tanque',logo:'Logotipo',trim:'Tampas e para-lamas',shocks:'Molas',shockBody:'Suspensão',exhaust:'Escapamento',rim:'Cor dos aros'};
const labelFor = id => labels[id] ?? palette[id]?.title ?? modelParts[id].title;

export function PainelEdicao(element, customization) {
  const { finishes, models, accessories } = customization;
  element.innerHTML = `<div class="editor-body">
    <fieldset class="editor-controls" disabled aria-label="Controles de edição">
      <div class="category-home"><h2>Personalizar</h2>
        <div class="category-list">${groups.map(([label,summary],i)=>`
          <button type="button" data-group="${i}"><span><strong>${label}</strong><small>${summary}</small></span>${icon('arrow')}</button>`).join('')}</div>
      </div>
      <div class="category-detail" hidden>
        <button type="button" class="back-button">${icon('back')} Categorias</button>
        <h2></h2>
        <label class="part-picker">Peça <select aria-label="Peça a personalizar"></select></label>
        <div class="part-options"></div>
      </div>
    </fieldset>
    <p class="notice" role="status"></p>
  </div>`;
  const controls = element.querySelector('fieldset');
  const options = element.querySelector('.part-options');
  const home = element.querySelector('.category-home');
  const detail = element.querySelector('.category-detail');
  const picker = detail.querySelector('select');
  const notice = element.querySelector('.notice');
  const editors = new Map();
  const recent = new Map();
  let groupIndex, active, thumbnail, noticeTimer;
  let demoMode='off';
  const demoModes={off:'Desligar',left:'Esquerda',right:'Direita',hazards:'Pisca-alerta'};
  let acknowledged = false;

  function notify(message) {
    clearTimeout(noticeTimer);
    notice.textContent = message;
    noticeTimer = setTimeout(() => { notice.textContent = ''; }, 2600);
  }
  function reportSaved() {
    notify(customization.saved ? 'Configuração salva neste navegador' : 'Não foi possível salvar neste navegador');
  }

  function acknowledgeChange() {
    if (!customization.saved || !acknowledged) reportSaved();
    acknowledged ||= customization.saved;
  }

  function selectColor(color) {
    if (!customization.setColor(active,color)) return;
    swatches.select(active,color);
    sheet.select(active,color);
    acknowledgeChange();
  }

  const swatches = AmostrasCor(selectColor, () => sheet.toggle(active,finishes[active]));
  const sheet = PaletaCompleta(selectColor,swatches.trigger);
  document.body.append(sheet.element);

  function accessoryControls(part) {
    const controls=document.createElement('div');
    controls.className='accessory-options';
    const spec=modelParts[part].models[models[part]];
    if (spec.concept || (part==='plate' && models.rearFender!=='original' && !spec.points)) {
      const note=document.createElement('p');
      note.className='accessory-note';
      note.textContent=spec.concept?'Configuração visual conceitual. Não indicada para uso em vias públicas.'
        :'A placa central usa o suporte da rabeta com este para-lama traseiro.';
      controls.append(note);
    }
    for (const field of spec.concept?[]:accessoryParts[part]??[]) {
      const label=document.createElement('label');
      label.className='part-picker';
      label.textContent=field==='lens'?'Lente':'Acabamento';
      const select=document.createElement('select');
      select.append(...Object.entries(finishCatalog[field]).map(([id,name])=>new Option(name,id)));
      select.value=accessories[part][field];
      select.onchange=()=>{
        if (customization.setAccessoryOption(part,field,select.value)) acknowledgeChange();
      };
      label.append(select);
      controls.append(label);
    }
    return controls;
  }

  function indicatorControls() {
    const group=document.createElement('div');
    group.className='indicator-demo';
    group.innerHTML='<p>Demonstração digital</p>';
    const actions=document.createElement('div');
    actions.setAttribute('role','group');
    actions.setAttribute('aria-label','Demonstração das setas');
    for (const [mode,name] of Object.entries(demoModes)) {
      const button=document.createElement('button');
      button.type='button';
      button.textContent=name;
      button.dataset.mode=mode;
      actions.append(button);
    }
    const update=()=>{
      for (const button of actions.children)
        button.setAttribute('aria-pressed',String(button.dataset.mode===demoMode));
    };
    actions.onclick=event=>{
      const button=event.target.closest('button[data-mode]');
      if (!button) return;
      demoMode=button.dataset.mode;
      customization.demo(demoMode);
      update();
    };
    update();
    group.append(actions);
    return group;
  }

  function renderPart() {
    sheet.close(false);
    if (Object.hasOwn(modelParts,active)) {
      const part = active;
      if (!editors.has(part)) {
        const editor = ModelosPeca(part,modelParts[part].models,id=>{
          if (!customization.setModel(part,id)) return;
          editor.select(id);
          options.lastElementChild.replaceWith(accessoryControls(part));
          acknowledgeChange();
        });
        editor.addThumbnails(id=>thumbnail(part,id));
        editors.set(part,editor);
      }
      const editor = editors.get(part);
      editor.select(models[part]);
      const demo=accessoryParts[part]?.includes('lens')?[indicatorControls()]:[];
      options.replaceChildren(...demo,editor.element,accessoryControls(part));
    } else {
      swatches.show(active,finishes[active]);
      options.replaceChildren(swatches.element);
    }
  }

  home.addEventListener('click',event=>{
    const button = event.target.closest('[data-group]');
    if (!button) return;
    groupIndex = Number(button.dataset.group);
    const [label,,parts] = groups[groupIndex];
    active = recent.get(groupIndex) ?? parts[0];
    detail.querySelector('h2').textContent = label;
    picker.replaceChildren(...parts.map(part=>new Option(labelFor(part),part)));
    picker.value = active;
    home.hidden = true;
    detail.hidden = false;
    renderPart();
    if (accessoryParts[active]) customization.focus(active);
    detail.querySelector('.back-button').focus();
  });
  detail.querySelector('.back-button').onclick = () => {
    home.hidden = false;
    detail.hidden = true;
    home.querySelector(`[data-group="${groupIndex}"]`).focus();
  };
  picker.onchange = () => {
    active = picker.value;
    recent.set(groupIndex,active);
    renderPart();
    customization.focus(active);
  };

  return {
    dispose() { clearTimeout(noticeTimer); sheet.close(false); sheet.element.remove(); },
    enable(createThumbnail) { thumbnail = createThumbnail; controls.disabled = false; },
    restore() {
      customization.reset();
      demoMode='off';
      if (active) renderPart();
      reportSaved();
    }
  };
}
