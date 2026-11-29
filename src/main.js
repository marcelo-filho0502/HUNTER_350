import './ui/styles/style.css';
import { Palco3D } from './ui/components/Palco3D.js';
import { PainelEdicao } from './ui/components/PainelEdicao.js';
import { PainelPanigale } from './ui/components/PainelPanigale.js';
import { GaragemLayout } from './ui/components/GaragemLayout.js';
import { MotorcycleSelector } from './ui/components/MotorcycleSelector.js';
import { createCustomizationController } from './features/customization/customizationController.js';
import { readActiveMotorcycle, saveMotorcycleConfiguration } from './features/customization/configurationStorage.js';
import { getMotorcycle } from './data/motorcycleCatalog.js';

const stage=document.querySelector('.stage');
const editor=document.querySelector('.editor');
const panelHost=document.createElement('div');
panelHost.dataset.editorContent='';
editor.append(panelHost);
const panels={hunter350:PainelEdicao,panigale959:PainelPanigale};
let motorcycle=getMotorcycle(readActiveMotorcycle());
let customization=createCustomizationController(motorcycle);
let panel, viewer, controls;

const selector=MotorcycleSelector(async next=>{
  const configuration=createCustomizationController(next);
  await viewer.setMotorcycle(next.id,configuration);
  motorcycle=next;
  customization=configuration;
  controls.setMotorcycle(motorcycle);
  mountPanel();
  updateVehicle();
  persistVehicle();
});
const layout=GaragemLayout({stage,editor,selector:selector.element,onReset:()=>panel.restore()});

function mountPanel() {
  panel?.dispose();
  panel=panels[motorcycle.id](panelHost,customization,motorcycle);
  if (!viewer) return;
  customization.attach(viewer);
  panel.enable(viewer.modelThumbnail);
}
function updateVehicle() {
  document.title=`Garagem 350 — ${motorcycle.maker} ${motorcycle.name}`;
  stage.dataset.motorcycle=motorcycle.id;
  stage.querySelector('h1').textContent=motorcycle.name;
  stage.querySelector('.stage-title p').textContent=motorcycle.maker;
  stage.querySelector('canvas').setAttribute('aria-label',
    `Modelo 3D da ${motorcycle.name}. Use as setas para girar e mais ou menos para ajustar o zoom.`);
  layout.setMotorcycle(motorcycle);
  selector.select(motorcycle);
}
function persistVehicle() {
  const {finishes,models,accessories}=customization;
  try {saveMotorcycleConfiguration(motorcycle,{finishes,models,accessories},true);} catch {}
}

mountPanel();
updateVehicle();
const {finishes,models,accessories}=customization;
const scene=await Palco3D(stage,finishes,models,accessories,motorcycle);
if (scene) {
  ({viewer,controls}=scene);
  customization.attach(viewer);
  panel.enable(viewer.modelThumbnail);
  selector.enable();
  layout.enable();
  persistVehicle();
}
