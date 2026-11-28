import './ui/styles/style.css';
import { Palco3D } from './ui/components/Palco3D.js';
import { PainelEdicao } from './ui/components/PainelEdicao.js';
import { GaragemLayout } from './ui/components/GaragemLayout.js';
import { createCustomizationController } from './features/customization/customizationController.js';

const stage = document.querySelector('.stage');
const editor = document.querySelector('.editor');
const customization = createCustomizationController();
const { finishes, models, accessories } = customization;
const panel = PainelEdicao(editor,customization);
const layout = GaragemLayout({stage,editor,onReset:panel.restore});
const viewer = await Palco3D(stage,finishes,models,accessories);
if (viewer) {
  customization.attach(viewer);
  panel.enable(viewer.modelThumbnail);
  layout.enable();
}
