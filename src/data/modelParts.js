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
  original:      {name:'Original Hunter 350', width:.102, height:.102, rise:.181, reach:.111},
  touring:       {name:'Touring', width:.129, height:.107, rise:.201, reach:.124, depth:.023},
  barEndUp:      {name:'Bar End superior', width:.076, height:.076, rise:.064, reach:.048, end:true},
  barEndDown:    {name:'Bar End inferior', width:.074, height:.074, rise:-.073, reach:.045, end:true},
  retroOval:     {name:'Oval retrô', width:.122, height:.073, rise:.140, reach:.108},
  sportAngular:  {name:'Esportivo angular', width:.138, height:.070, rise:.152, reach:.123},
  classicChrome: {name:'Clássico cromado', width:.105, height:.105, rise:.169, reach:.111},
  rectangular:  {name:'Retangular', width:.132, height:.077, rise:.152, reach:.115},
  teardrop:      {name:'Gota', width:.129, height:.085, rise:.150, reach:.122}
};

export const modelParts = {
  tailLight: { title:'Lanterna traseira', models:tailLightModels },
  headlight: { title:'Farol dianteiro', models:headlightModels },
  mirrors: { title:'Retrovisores', models:mirrorModels }
};

export const defaultModels = Object.fromEntries(Object.keys(modelParts).map(part=>[part,'original']));

export function validModel(part,id) {
  return Object.hasOwn(modelParts,part) && Object.hasOwn(modelParts[part].models,id);
}
