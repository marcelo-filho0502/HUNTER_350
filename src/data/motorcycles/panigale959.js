import { createPanigale959 } from '../../model/motorcycles/panigale959/createPanigale959.js';
import { anchors as a, dimensions } from '../../model/motorcycles/panigale959/anchors.js';
import { bodyFinishes } from '../../model/motorcycles/panigale959/body.js';
import { finishDefaults, bodyStyles } from '../../model/motorcycles/panigale959/materials.js';
import { headlightProfiles } from '../headlightProfiles.js';

const models = (title,options) => ({
  title, models:Object.fromEntries(options.map(([id,name,concept])=>[id,{name,concept}]))
});
const modelParts = {
  passenger:models('Banco ou capa monoposto',[['original','Banco original'],['comfort','Banco Comfort',true],['cowl','Capa pintada',true],['carbon','Capa em carbono',true]]),
  exhaust:models('Escapamento',[['european','Original europeu'],['underbelly','Compacto inferior',true],['titanium','Titânio lateral',true]]),
  windscreen:models('Para-brisa',[['original','Original transparente'],['smoke','Fumê'],['bubble','Double Bubble',true]]),
  frontFender:models('Para-lama dianteiro',[['original','Original'],['carbon','Carbono',true],['sport','Sport curto',true]]),
  rearFender:models('Para-lama traseiro',[['original','Original'],['carbon','Carbono',true],['sport','Sport curto',true]]),
  wheels:models('Rodas',[['original','Liga de 10 raios'],['forged','Forjada de 5 raios',true]]),
  headlight:models('Faróis',[['original','Original'],['dark','Carcaça escura',true]]),
  tailLight:models('Lanternas',[['original','Original'],['smoke','Fumê',true]]),
  mirrors:models('Retrovisores e setas dianteiras',[['original','Original'],['compact','Compacto em carbono',true],['sequential','Seta sequencial',true]]),
  plate:models('Placa e setas traseiras',[['original','Original'],['compact','Suporte compacto',true]])
};
const defaultModels=Object.fromEntries(Object.entries(modelParts).map(([key,{models}])=>[key,Object.keys(models)[0]]));
const titles = {
  logoColor:'Inscrição do tanque', tankPaint:'Tanque', nosePaint:'Carenagem frontal', leftFairingPaint:'Carenagem esquerda',
  rightFairingPaint:'Carenagem direita', bellyPanPaint:'Carenagem inferior', tailPaint:'Rabeta',
  frontFenderPaint:'Pintura do para-lama dianteiro', frontRim:'Aro dianteiro', rearRim:'Aro traseiro',
  riderSeat:'Banco do piloto', stitching:'Costuras', passengerSeat:'Banco do passageiro', frontCaliper:'Pinças dianteiras',
  rearCaliper:'Pinça traseira', engineCover:'Tampas do motor', exhaustFinish:'Acabamento das ponteiras',
  forkFinish:'Suspensão dianteira', shockSpring:'Mola traseira', shockBody:'Corpo do amortecedor',
  swingarmFinish:'Balança', rearsetsFinish:'Pedaleiras', chainFinish:'Corrente', mirrorHousing:'Carcaça dos retrovisores',
  brakeSteel:'Discos de freio'
};
const paint = color=>Object.fromEntries(bodyFinishes.map(key=>[key,color]));
const factoryWhite = {...paint('#e8e7e0'),frontFenderPaint:'#252529',logoColor:'#28282a',frontRim:'#c41622',rearRim:'#c41622'};
const presets = {
  red:{name:'Ducati Red'},
  white:{name:'Arctic White Silk',finishes:factoryWhite},
  stealth:{name:'Stealth Black',concept:true,accessories:{body:{finish:'satin'}},finishes:{...paint('#232327'),frontCaliper:'#444448',rearCaliper:'#444448'},
    models:{windscreen:'smoke',frontFender:'carbon',rearFender:'carbon',headlight:'dark'}},
  midnight:{name:'Midnight Purple',concept:true,accessories:{body:{finish:'metallic'}},finishes:{...paint('#422456'),frontCaliper:'#c69b48'},
    models:{frontFender:'carbon',windscreen:'smoke'}},
  heritage:{name:'Racing Heritage',concept:true,finishes:{...paint('#c41622'),leftFairingPaint:'#ede9e1',rightFairingPaint:'#ede9e1',
    frontRim:'#a58451',rearRim:'#a58451'},models:{passenger:'cowl',frontFender:'carbon',exhaust:'underbelly'}},
  carbon:{name:'Full Carbon',concept:true,accessories:{body:{finish:'carbon'}},finishes:paint('#333335'),
    models:{passenger:'carbon',frontFender:'carbon',rearFender:'carbon',windscreen:'smoke'}},
  titanium:{name:'Titanium Edition',concept:true,accessories:{body:{finish:'metallic'}},finishes:{...paint('#787d83'),exhaustFinish:'#a1a1a4',frontRim:'#8e663c',rearRim:'#8e663c'}}
};

const wide=(azimuth,elevation)=>({azimuth,elevation,hold:1});
const detail=([x,height,z],azimuth,elevation,zoom=2.6)=>({azimuth,elevation,x,height,z,zoom,hold:1});
const cameraGroups=[
  ['Visualizações gerais',{
    studio:['Estúdio',{azimuth:.51,elevation:.16}], right:['Direita',wide(0,0)], left:['Esquerda',wide(Math.PI,0)],
    front:['Frente',wide(Math.PI/2,0)], rear:['Traseira',wide(-Math.PI/2,0)],
    top:['Superior',wide(0,1.54)], bottom:['Inferior',wide(0,-1.54)],
    frontRight:['3/4 dianteira direita',wide(.71,.20)], frontLeft:['3/4 dianteira esquerda',wide(2.43,.20)],
    rearRight:['3/4 traseira direita',wide(-.69,.19)], rearLeft:['3/4 traseira esquerda',wide(-2.45,.19)]
  }],
  ['Detalhes da motocicleta',{
    tank:['Tanque',detail(a.fuelTankMount,.24,.35)],
    cockpit:['Cockpit',detail(a.upperTripleClamp,-.87,.73,2.55)],
    headlamp:['Faróis',detail(a.noseMount,1.28,.12)],
    fairings:['Carenagens',detail([.24,.62,0],.12,.10,1.95)],
    engineRight:['Motor',detail(a.engineCenter,.08,.11)],
    muffler:['Escapamento',detail(a.exhaustMounts[0],-.30,.15,2.15)],
    frontWheel:['Roda dianteira',detail(a.frontAxle,.17,.10,2.55)],
    rearWheel:['Roda traseira',detail(a.rearAxle,-2.90,.12,2.55)],
    suspension:['Suspensão traseira',detail(a.shockMountUpper,3.00,.18)],
    seat:['Banco',detail(a.riderSeatMount,-.21,.42)],
    tail:['Rabeta',detail(a.passengerSeatMount,-.82,.32)],
    plate:['Placa',detail(a.plateMount,-1.22,.18)],
    lightTest:['Teste do farol',{...wide(.27,.22),x:1.20,height:.37,zoom:.84,fov:44,frameWidth:5.3}]
  }]
];
const cameraViews=Object.assign({},...cameraGroups.map(([,views])=>views));
const partViews=Object.fromEntries(Object.entries({
  tank:'tankPaint logoColor', cockpit:'windscreen', headlamp:'headlight', tail:'tailLight', plate:'plate',
  frontWheel:'wheels frontRim frontCaliper frontFender', rearWheel:'rearRim rearCaliper rearFender',
  engineRight:'engineCover swingarmFinish rearsetsFinish chainFinish',
  muffler:'exhaust exhaustFinish', suspension:'shockSpring shockBody',
  fairings:'nosePaint leftFairingPaint rightFairingPaint bellyPanPaint', seat:'riderSeat passengerSeat stitching tailPaint passenger'
}).flatMap(([view,parts])=>parts.split(' ').map(part=>[part,cameraViews[view][1]])));

export const panigale959 = {
  id:'panigale959', maker:'Ducati', name:'959 Panigale', year:2016, category:'Superesportiva',
  create:createPanigale959, dimensions, modelParts, defaultModels, factoryFinishes:finishDefaults, presets, bodyFinishes,
  palette:Object.fromEntries(Object.entries(titles).map(([id,title])=>[id,{title}])),
  accessoryParts:{}, bodyStyles,
  demonstrations:{dashboard:true,tail:true},
  normalizeAccessoryOptions:options=>({body:{
    finish:Object.hasOwn(bodyStyles,options?.body?.finish)?options.body.finish:'gloss'
  }}),
  linkedParts:(part,selected)=>part==='exhaust'?{bellyPan:selected.exhaust==='underbelly'?'underbelly':'european'}:{},
  modelOptions:()=>undefined,
  hiddenForInspection:['fairings','bellyPan','headlight','windscreen','mirrors'],
  headlightProfile:()=>({...headlightProfiles.original,weights:[.55,.55],splay:.045}),
  cameraGroups,cameraViews,partViews,
  initialCamera:{...cameraViews.studio[1],height:.566,frameWidth:4.35},
  resolveCamera:id=>cameraViews[id][1],
  specifications:[
    ['Ano','2016'],['Motor','Superquadro bicilíndrico em L, 955 cm³, refrigeração líquida'],
    ['Capacidade do tanque','17 L'],['Dimensões (C × L × A)','2.056 × 746 × 1.115 mm'],
    ['Entre-eixos','1.431 mm'],['Altura do assento','830 mm'],['Cáster e trail','24° e 96 mm'],
    ['Pneus','Dianteiro 120/70 ZR17 · traseiro 180/60 ZR17'],
    ['Freios','Dois discos dianteiros de 320 mm, Brembo M4.32 · traseiro de 245 mm · ABS Bosch'],
    ['Suspensão','Showa BPF invertida de 43 mm · monoamortecedor Sachs'],
    ['Chassi','Monocoque de liga de alumínio · balança de dois braços'],
    ['Peso declarado (configuração europeia)','176 kg a seco · 200 kg em ordem de marcha']
  ]
};
