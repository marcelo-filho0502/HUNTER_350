import './ui/styles/style.css';
import { Palco3D } from './ui/components/Palco3D.js';
import { PainelEdicao } from './ui/components/PainelEdicao.js';
import { createCustomizationController } from './features/customization/customizationController.js';

import { Especificacoes } from './ui/components/Especificacoes.js';
import { Legislacao } from './ui/components/Legislacao.js';

document.querySelector('.top').append(Especificacoes());
document.querySelector('.studio').after(Legislacao());

const stage = document.querySelector('.stage');
const customization = createCustomizationController();
const { finishes, models } = customization;
const panel = PainelEdicao(document.querySelector('.editor'), stage, customization);
const viewer = await Palco3D(stage, finishes, models);
if (viewer) {
  customization.attach(viewer);
  panel.enable(viewer.modelThumbnail);
}
