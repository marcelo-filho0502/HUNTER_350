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
  ['Iluminação','Farol e lanterna', ['headlight','tailLight']],
  ['Acessórios','Retrovisores e suporte da placa', ['mirrors','plate']]
];
const labels = {paint:'Tanque',logo:'Logotipo',trim:'Tampas e para-lamas',shocks:'Molas',shockBody:'Suspensão',exhaust:'Escapamento',rim:'Cor dos aros'};
const labelFor = id => labels[id] ?? palette[id]?.title ?? modelParts[id].title;

export function PainelEdicao(element, customization) {
  const { finishes, models } = customization;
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

  function renderPart() {
    sheet.close(false);
    if (Object.hasOwn(modelParts,active)) {
      const part = active;
      if (!editors.has(part)) {
        const editor = ModelosPeca(part,modelParts[part].models,id=>{
          if (!customization.setModel(part,id)) return;
          editor.select(id);
          acknowledgeChange();
        });
        editor.addThumbnails(id=>thumbnail(part,id));
        editors.set(part,editor);
      }
      const editor = editors.get(part);
      editor.select(models[part]);
      options.replaceChildren(editor.element);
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
    enable(createThumbnail) { thumbnail = createThumbnail; controls.disabled = false; },
    restore() {
      customization.reset();
      if (active) renderPart();
      reportSaved();
    }
  };
}
