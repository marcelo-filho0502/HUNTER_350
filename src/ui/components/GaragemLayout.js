import { Especificacoes } from './Especificacoes.js';
import { Legislacao } from './Legislacao.js';
import { icon, iconButton } from './Icon.js';

export function GaragemLayout({stage, editor, onReset, selector}) {
  const studio = stage.closest('.studio');
  const top = studio.querySelector('.top');
  top.innerHTML = `
    <div class="brand">Garagem <span>350</span></div>
    <div class="top-actions">
      ${iconButton('info','Especificações e legislação','data-info')}
      ${iconButton('reset','Restaurar configuração original','data-restore disabled')}
      <button type="button" class="presentation" aria-label="Modo apresentação" title="Modo apresentação" aria-pressed="false">${icon('panel')}<span>Modo apresentação</span></button>
    </div>`;
  top.querySelector('.brand').after(selector);
  const infoTrigger = top.querySelector('[data-info]');
  const resetTrigger = top.querySelector('[data-restore]');
  const presentation = top.querySelector('.presentation');
  const narrow = matchMedia('(max-width: 700px)');
  let state = 'middle';

  const info = document.createElement('dialog');
  info.className = 'info-dialog';
  info.setAttribute('aria-labelledby','info-title');
  info.innerHTML = `<header class="dialog-heading"><h2 id="info-title">Sobre a Hunter 350</h2>
    <form method="dialog">${iconButton('close','Fechar informações').replace('type="button"','type="submit"')}</form></header>`;
  const contentInfo=document.createElement('div');
  info.append(contentInfo);
  function setMotorcycle(motorcycle) {
    info.querySelector('h2').textContent=`Sobre a ${motorcycle.name}`;
    infoTrigger.title=motorcycle.legislation?'Especificações e legislação':'Especificações';
    infoTrigger.setAttribute('aria-label',infoTrigger.title);
    contentInfo.replaceChildren(Especificacoes(motorcycle.specifications),...(motorcycle.legislation?[Legislacao()]:[]));
  }

  const confirm = document.createElement('dialog');
  confirm.setAttribute('aria-labelledby','reset-title');
  confirm.innerHTML = `<h2 id="reset-title">Restaurar configuração?</h2>
    <p>As cores e peças escolhidas serão substituídas pelos modelos originais.</p>
    <form method="dialog" class="dialog-actions">
      <button value="cancel" autofocus>Cancelar</button>
      <button value="restore" class="primary">Restaurar original</button>
    </form>`;
  studio.append(info,confirm);
  infoTrigger.onclick = () => info.showModal();
  resetTrigger.onclick = () => confirm.showModal();
  confirm.querySelector('form').addEventListener('submit',event=>{
    event.preventDefault();
    confirm.close();
    if (event.submitter?.value === 'restore') onReset();
  });

  const sheet = document.createElement('div');
  sheet.className = 'sheet-tools';
  sheet.innerHTML = `<span>Personalização</span><div role="group" aria-label="Altura da gaveta">
    ${iconButton('down','Recolher gaveta','data-size="closed" aria-pressed="false"')}
    ${iconButton('panel','Altura intermediária','data-size="middle" aria-pressed="true"')}
    ${iconButton('up','Expandir gaveta','data-size="expanded" aria-pressed="false"')}
  </div>`;
  editor.prepend(sheet);
  const content = editor.querySelector('[data-editor-content]');
  function update() {
    const showing = presentation.getAttribute('aria-pressed') !== 'true';
    studio.dataset.sheet = state;
    studio.classList.toggle('presenting',!showing);
    editor.hidden = !showing;
    const collapsed = narrow.matches && state === 'closed';
    if (collapsed && content.contains(document.activeElement)) sheet.querySelector('[data-size="middle"]').focus();
    content.inert = collapsed;
    for (const button of sheet.querySelectorAll('[data-size]'))
      button.setAttribute('aria-pressed',String(button.dataset.size === state));
  }
  sheet.onclick = event => {
    const button = event.target.closest('[data-size]');
    if (!button) return;
    state = button.dataset.size;
    update();
  };
  presentation.onclick = () => {
    const enabled = presentation.getAttribute('aria-pressed') === 'false';
    presentation.setAttribute('aria-pressed',String(enabled));
    const label = enabled ? 'Voltar à edição' : 'Modo apresentação';
    presentation.querySelector('span').textContent = label;
    presentation.setAttribute('aria-label',label);
    presentation.title=label;
    if (!enabled && state === 'closed') state = 'middle';
    update();
  };
  narrow.addEventListener('change',update);
  update();
  return { setMotorcycle, enable() { resetTrigger.disabled = false; } };
}
