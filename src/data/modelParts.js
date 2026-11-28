import { frontFenderModels, rearFenderModels, indicatorModels } from './accessoryOptions.js';
import { bikeAnchors, metroDimensions } from '../model/bikeAnchors.js';
import { rimModels, tireModels } from './runningGearModels.js';

export const headlightModels = {
  original:       {name:'Original halógeno', width:.095, height:.095, depth:.114},
  modernLed:      {name:'LED original moderno', width:.093, height:.093, depth:.099},
  angelEyes:      {name:'Angel Eyes', width:.090, height:.090, depth:.103},
  dualProjector:  {name:'Projetor duplo', width:.092, height:.092, depth:.105},
  scrambler:      {name:'Scrambler com grade', width:.095, height:.095, depth:.114},
  classicChrome:  {name:'Clássico cromado', width:.097, height:.097, depth:.116},
  horizontalLed:  {name:'LED horizontal', width:.091, height:.091, depth:.093},
  bates:          {name:'Bates compacto', width:.074, height:.074, depth:.122},
  oval:           {name:'Oval moderno', width:.108, height:.080, depth:.094}
};

export const tailLightModels = {
  original: { name: 'Original Hunter 350', width: .084, height: .084, depth: .048, roundness: 1, dome: .010, optics:[.90,.78] },
  compactRound: { name: 'Redonda compacta', width: .063, height: .063, depth: .033, roundness: 1, dome: .007, optics:[.86,.70] },
  retroOval: { name: 'Oval retrô', width: .104, height: .062, depth: .033, roundness: .91, dome: .010, optics:[.88,.67] },
  slim: { name: 'Retangular slim', width: .140, height: .034, depth: .027, roundness: .38, dome: .004, optics:[.83,.82] },
  lucas: { name: 'Lucas clássica', width: .107, height: .053, depth: .051, roundness: .54, dome: .013, optics:[.91,.67] },
  bullet: { name: 'Bullet vintage', width: .058, height: .058, depth: .076, roundness: 1, dome: .009, optics:[.89,.73] }
};

export const mirrorModels = {
  original:      {name:'Original Hunter 350', width:.102, height:.102, rise:.181, reach:.091},
  touring:       {name:'Touring', width:.129, height:.107, rise:.201, reach:.124, depth:.023},
  barEndUp:      {name:'Bar End superior', width:.076, height:.076, rise:.064, reach:.048, end:true},
  barEndDown:    {name:'Bar End inferior', width:.074, height:.074, rise:-.073, reach:.045, end:true},
  retroOval:     {name:'Oval retrô', width:.122, height:.073, rise:.140, reach:.108},
  sportAngular:  {name:'Esportivo angular', width:.138, height:.070, rise:.152, reach:.123},
  classicChrome: {name:'Clássico cromado', width:.105, height:.105, rise:.169, reach:.111},
  rectangular:  {name:'Retangular', width:.132, height:.077, rise:.152, reach:.115},
  teardrop:      {name:'Gota', width:.129, height:.085, rise:.150, reach:.122}
};

const stockPlateAngle = -.28;
const frontTireEnd = bikeAnchors.frontAxle[0] + metroDimensions.tireRadius.front;
// The lower reflector is the rearmost component in the stock configuration.
const stockPlateX = frontTireEnd - metroDimensions.length
  + .0935*Math.abs(Math.sin(stockPlateAngle)) + .012*Math.cos(stockPlateAngle);

export const plateMountModels = {
  original: {name:'Original central', x:stockPlateX, y:.531, angle:stockPlateAngle, railSpacing:.044},
  compact: {name:'Suporte compacto', x:-1.007, y:.584, angle:-.20, railSpacing:.035},
  low: {name:'Suporte baixo', x:-1.074, y:.481, angle:-.16, railSpacing:.048},
  sport: {name:'Suporte esportivo', x:-1.039, y:.567, angle:-.40, railSpacing:.027},
  sideLeft: {name:'Lateral esquerda', x:-.907, y:.404, z:-.251, angle:-.12,
    points:[[-.699,.323,-.112],[-.716,.336,-.177],[-.845,.393,-.198]]},
  sideRight: {name:'Lateral direita', x:-.921, y:.491, z:.274, angle:-.19,
    points:[[-.702,.325,.112],[-.738,.443,.138],[-.803,.473,.233]]}
};

export const modelParts = {
  frontFender:{title:'Para-lama dianteiro',models:frontFenderModels},
  rearFender:{title:'Para-lama traseiro',models:rearFenderModels},
  frontIndicators:{title:'Setas dianteiras',models:indicatorModels},
  rearIndicators:{title:'Setas traseiras',models:indicatorModels},
  tailLight: { title:'Lanterna traseira', models:tailLightModels },
  headlight: { title:'Farol dianteiro', models:headlightModels },
  mirrors: { title:'Retrovisores', models:mirrorModels },
  wheels: { title:'Rodas', models:rimModels },
  tires: { title:'Pneus', models:tireModels },
  plate: { title:'Suporte da placa', models:plateMountModels }
};

export const defaultModels = Object.fromEntries(Object.keys(modelParts).map(part=>[part,'original']));

export function validModel(part,id) {
  return Object.hasOwn(modelParts,part) && Object.hasOwn(modelParts[part].models,id);
}
