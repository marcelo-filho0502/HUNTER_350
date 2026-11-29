import { createMotorcycle, motorcycleCatalog } from '../../data/motorcycleCatalog.js';
import { modelThumbnail } from '../../features/customization/modelThumbnail.js';
import { transform } from '../../renderer/transforms.js';
import { icon } from './Icon.js';

export function MotorcycleSelector(onChange) {
  const element=document.createElement('div');
  element.className='motorcycle-selector';
  const trigger=document.createElement('button');
  trigger.type='button';
  trigger.disabled=true;
  trigger.setAttribute('popovertarget','motorcycle-options');
  trigger.setAttribute('aria-label','Selecionar motocicleta');
  const options=document.createElement('div');
  options.id='motorcycle-options';
  options.setAttribute('popover','auto');
  options.setAttribute('aria-label','Motocicletas');
  const message=document.createElement('p');
  message.setAttribute('role','status');
  const cards=Object.values(motorcycleCatalog).map(motorcycle=>{
    const button=document.createElement('button');
    button.type='button';
    button.dataset.motorcycle=motorcycle.id;
    const label=document.createElement('span');
    const title=document.createElement('strong'), meta=document.createElement('small');
    title.textContent=`${motorcycle.maker} ${motorcycle.name}`;
    meta.textContent=`${motorcycle.year} · ${motorcycle.category}`;
    label.append(title,meta);
    button.append(label);
    button.onclick=async()=>{
      if(button.getAttribute('aria-pressed')==='true') { options.hidePopover(); return; }
      for (const {button} of cards) button.disabled=true;
      message.textContent='Preparando motocicleta…';
      try {
        await onChange(motorcycle);
        options.hidePopover();
        trigger.focus();
        message.textContent='';
      } catch (error) {
        console.error('Falha ao trocar de motocicleta',error);
        message.textContent='Não foi possível abrir esta motocicleta. Tente novamente.';
      } finally {
        for (const {button} of cards) button.disabled=false;
      }
    };
    return {motorcycle,button};
  });
  options.append(...cards.map(({button})=>button),message);
  element.append(trigger,options);
  let supplied=false;
  options.addEventListener('beforetoggle',async event=>{
    if (event.newState!=='open' || supplied) return;
    supplied=true;
    for(const {motorcycle,button} of cards) {
      await new Promise(resolve=>setTimeout(resolve,0));
      try {
        const {bike,fairings,buildModel}=createMotorcycle(motorcycle.id,{quality:'low'});
        const parts=[...bike.children,...(fairings?.children ?? [])];
        const originals={...motorcycle.defaultModels,...motorcycle.linkedParts('exhaust',motorcycle.defaultModels)};
        for (const [part,id] of Object.entries(originals))
          parts.push(...buildModel[part](id,true,motorcycle.modelOptions(part,originals,{})).children);
        button.prepend(modelThumbnail({children:parts},transform,[.58,.24,.81],14000));
      } catch (error) {
        console.warn('Miniatura de motocicleta indisponível',motorcycle.id,error);
      }
    }
  });
  return {
    element,
    enable() {trigger.disabled=false;},
    select(motorcycle) {
      trigger.innerHTML=`<span>${motorcycle.name}</span>${icon('down')}`;
      for (const card of cards) card.button.setAttribute('aria-pressed',String(card.motorcycle===motorcycle));
    }
  };
}
