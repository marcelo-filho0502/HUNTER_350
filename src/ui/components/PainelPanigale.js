import { ModelosPeca } from './ModelosPeca.js';
import { icon } from './Icon.js';

const groups = [
  ['Carroceria','Pintura, carenagens e para-brisa',['body','tankPaint','nosePaint','leftFairingPaint','rightFairingPaint',
    'bellyPanPaint','tailPaint','logoColor','frontFenderPaint','windscreen','frontFender','rearFender']],
  ['Bancos','Piloto e passageiro',['riderSeat','stitching','passenger','passengerSeat']],
  ['Rodas e freios','Aros, pinças e discos',['wheels','frontRim','rearRim','frontCaliper','rearCaliper','brakeSteel']],
  ['Mecânica','Motor, suspensão e escapamento',['engineCover','exhaust','exhaustFinish','forkFinish',
    'shockSpring','shockBody','swingarmFinish','rearsetsFinish','chainFinish']],
  ['Iluminação e acessórios','Faróis, lanternas, retrovisores e placa',['headlight','tailLight','mirrors','mirrorHousing','plate']]
];

export function PainelPanigale(element,controller,motorcycle) {
  element.innerHTML=`<div class="editor-body">
    <fieldset class="editor-controls" disabled aria-label="Controles de edição">
      <div class="category-home"><h2>Personalizar</h2>
        <label class="part-picker">Configuração <select data-preset aria-label="Configuração Ducati"></select></label>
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
  const home=element.querySelector('.category-home'), detail=element.querySelector('.category-detail');
  const picker=detail.querySelector('select'), options=detail.querySelector('.part-options');
  const preset=element.querySelector('[data-preset]'), notice=element.querySelector('.notice');
  const getTitle=id=>id==='body'?'Aplicar a toda a carroceria':motorcycle.modelParts[id]?.title ?? motorcycle.palette[id].title;
  let thumbnail, activeGroup, noticeTimer, demo='off';
  preset.replaceChildren(new Option('Escolher configuração',''),
    ...Object.entries(motorcycle.presets).map(([id,data])=>new Option(data.concept?`${data.name} · conceito`:data.name,id)));
  preset.onchange=()=>{
    if(!preset.value) return;
    controller.applyPreset(preset.value);
    demo='off';
    notify();
  };
  function notify() {
    clearTimeout(noticeTimer);
    notice.textContent=controller.saved?'Configuração salva neste navegador':'Não foi possível salvar neste navegador';
    noticeTimer=setTimeout(()=>{notice.textContent='';},2600);
  }
  function changed() {
    preset.value='';
    notify();
  }
  function renderPart() {
    const part=picker.value;
    const spec=motorcycle.modelParts[part];
    if (!spec) {
      const label=document.createElement('label');
      label.className='part-picker color-input';
      label.textContent=part==='body'?'Cor de toda a carroceria':getTitle(part);
      const input=document.createElement('input');
      input.type='color';
      input.value=controller.finishes[part==='body'?'tankPaint':part];
      input.oninput=()=>{
        if(part==='body') controller.paintBody(input.value);
        else controller.setColor(part,input.value);
        changed();
      };
      label.append(input);
      options.replaceChildren(label);
      if(part==='body'){
        const finish=document.createElement('label');
        finish.className='part-picker';
        finish.textContent='Acabamento da pintura';
        const select=document.createElement('select');
        select.append(...Object.entries(motorcycle.bodyStyles).map(([id,[name]])=>new Option(name,id)));
        select.value=controller.accessories.body.finish;
        select.onchange=()=>{controller.setFinishStyle(select.value);changed();};
        finish.append(select);
        options.append(finish);
      }
      return;
    }
    const models=ModelosPeca(part,spec.models,id=>{
      if(controller.setModel(part,id)){
        models.select(id);
        changed();
      }
    });
    models.select(controller.models[part]);
    models.addThumbnails(id=>thumbnail(part,id),true);
    const note=document.createElement('p');
    note.className='accessory-note';
    function reflectModel() {
      const id=controller.models[part];
      note.textContent=spec.models[id].concept?'Customização visual conceitual':'';
      note.hidden=!note.textContent;
    }
    models.element.addEventListener('click',reflectModel);
    reflectModel();
    options.replaceChildren(models.element,note);
    if (part==='mirrors' || part==='plate') {
      const label=document.createElement('label');
      label.className='part-picker';
      label.textContent='Demonstração das setas';
      const select=document.createElement('select');
      select.append(new Option('Desligadas','off'),new Option('Esquerda','left'),
        new Option('Direita','right'),new Option('Pisca-alerta','hazards'));
      select.value=demo;
      select.onchange=()=>{demo=select.value;controller.demo(demo);};
      label.append(select);
      options.append(label);
    }
  }
  home.querySelector('.category-list').onclick=event=>{
    const button=event.target.closest('[data-group]');
    if (!button) return;
    activeGroup=button;
    const [label,,parts]=groups[Number(button.dataset.group)];
    detail.querySelector('h2').textContent=label;
    picker.replaceChildren(...parts.map(id=>new Option(getTitle(id),id)));
    home.hidden=true;
    detail.hidden=false;
    renderPart();
    detail.querySelector('.back-button').focus();
  };
  detail.querySelector('.back-button').onclick=()=>{
    home.hidden=false;
    detail.hidden=true;
    activeGroup?.focus();
  };
  picker.onchange=()=>{
    renderPart();
    if(picker.value!=='body') controller.focus(picker.value);
  };
  return {
    enable(createThumbnail) {thumbnail=createThumbnail;element.querySelector('fieldset').disabled=false;},
    restore() {controller.reset();demo='off';preset.value='';if(!detail.hidden) renderPart();notify();},
    dispose() {clearTimeout(noticeTimer);}
  };
}
