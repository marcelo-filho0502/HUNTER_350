import { ModelosPeca } from './ModelosPeca.js';
import { modelParts } from '../../data/modelParts.js';
import { AbasPartes } from './AbasPartes.js';
import { AmostrasCor } from './AmostrasCor.js';
import { PaletaCompleta } from './PaletaCompleta.js';

export function PainelEdicao(element, stage, customization) {
  const { finishes, models: selectedModels } = customization;
  element.innerHTML = `
    <fieldset class="editor-controls" disabled aria-label="Controles de edição">
      <div class="editor-row">
        <div class="actions">
          <button type="button" class="reset">Redefinir</button>
          <button type="button" class="save">Salvar configuração</button>
        </div>
      </div>
    </fieldset>
    <p class="notice" role="status"></p>`;
  const controls = element.querySelector('fieldset');
  const row = element.querySelector('.editor-row');
  const notice = element.querySelector('.notice');
  let active = 'paint';
  let noticeTimer;

  const tabs = AbasPartes(part => {
    if (active === part) return;
    sheet.close(false);
    active = part;
    render();
    customization.focus(part);
  }, Object.entries(modelParts).map(([part,{title}])=>[part,title]));
  const modelEditors = Object.fromEntries(Object.entries(modelParts).map(([part,{models}])=>
    [part,ModelosPeca(part,models,id=>{
      if (customization.setModel(part, id)) modelEditors[part].select(id);
    })]
  ));
  let thumbnail;
  function selectColor(color) {
    if (!customization.setColor(active, color)) return;
    swatches.select(active, color);
    sheet.select(active, color);
  }

  const swatches = AmostrasCor(selectColor, () => sheet.toggle(active, finishes[active]));
  const sheet = PaletaCompleta(selectColor, swatches.trigger);
  stage.append(sheet.element);

  function render() {
    tabs.select(active);
    const editor = modelEditors[active];
    for (const [part,modelEditor] of Object.entries(modelEditors)) modelEditor.element.hidden = part!==active;
    swatches.element.hidden = Boolean(editor);
    if (editor) {
      editor.select(selectedModels[active]);
      if (thumbnail) editor.addThumbnails(id=>thumbnail(active,id));
    } else {
      swatches.show(active, finishes[active]);
    }
  }

  controls.prepend(tabs.element);
  row.prepend(swatches.element, ...Object.values(modelEditors).map(editor=>editor.element));
  render();

  element.querySelector('.reset').addEventListener('click', () => {
    sheet.close(false);
    customization.reset();
    render();
  });
  element.querySelector('.save').addEventListener('click', () => {
    clearTimeout(noticeTimer);
    try {
      customization.save();
      notice.textContent = 'Configuração salva';
    } catch {
      notice.textContent = 'Não foi possível salvar neste navegador';
    }
    noticeTimer = setTimeout(() => { notice.textContent = ''; }, 3500);
  });

  return { enable(createThumbnail) { thumbnail = createThumbnail; controls.disabled = false; } };
}
