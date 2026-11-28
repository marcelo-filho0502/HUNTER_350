import { bikeAnchors } from '../../model/bikeAnchors.js';
import { plateMountModels } from '../../data/modelParts.js';

export const defaultFov = 38;
export const studioAngle = [.33, .17];

export const partViews = {
  paint: { zoom: 1.05, height: .68, x: 0 },
  logo: { zoom: 1.22, height: .80, x: .14, azimuth: .09, elevation: .08 },
  trim: { zoom: 1.01, height: .61, x: 0 },
  seat: { zoom: 1.03, height: .68, x: 0 },
  rim: { zoom: 1.01, height: .59, x: 0 },
  shocks: { zoom: 1.17, height: .55, x: -.25, azimuth: .09, elevation: .05 },
  shockBody: { zoom: 1.06, height: .56, x: 0, azimuth: .09, elevation: .05 },
  exhaust: { zoom: 1.04, height: .61, x: 0 },
  tailLight: {zoom:1.24,height:.74,x:-.48,azimuth:-1.19,elevation:.13},
  headlight: {zoom:1.27,height:.89,x:.40,azimuth:1.13,elevation:.12},
  mirrors: {zoom:1.17,height:1.00,x:.27,azimuth:-1.29,elevation:.18},
  wheels: {zoom:1.46,height:.33,x:.62,azimuth:.12,elevation:.06},
  tires: {zoom:1.48,height:.35,x:.60,azimuth:.64,elevation:.17},
  frontFender: {zoom:1.90,height:.60,x:.67,azimuth:.52,elevation:.18},
  rearFender: {zoom:1.89,height:.65,x:-.73,azimuth:-.64,elevation:.23},
  frontIndicators: {zoom:2.16,height:.87,x:.55,azimuth:1.28,elevation:.11},
  rearIndicators: {zoom:2.16,height:.75,x:-.82,azimuth:-1.34,elevation:.12},
  plate: {zoom:1.48,height:.56,x:-.79,azimuth:-1.32,elevation:.13}
};

const angle = (azimuth, elevation, extras = {}) => ({ azimuth, elevation, ...extras });
const detail = ([x,height,z], azimuth, elevation, zoom = 2.7) => angle(azimuth,elevation,{x,height,z,zoom});
const { frontAxle, rearAxle, headlamp, tailMount, cockpit, motor, fuelTank, muffler } = bikeAnchors;

export const cameraGroups = [
  ['Visualizações gerais', {
    studio: ['3/4', angle(...studioAngle)],
    right: ['Direita', angle(0,.05)], left: ['Esquerda', angle(Math.PI,.05)],
    front: ['Frente', angle(Math.PI/2,.12)], rear: ['Traseira', angle(-Math.PI/2,.12)],
    top: ['Superior', angle(0,1.52)], bottom: ['Inferior', angle(0,-1.52)],
    rearThreeQuarter: ['3/4 traseiro', angle(-.68,.16)]
  }],
  ['Perspectivas cinematográficas', {
    frontLeft: ['3/4 dianteiro esquerdo', angle(2.43,.20)],
    frontRight: ['3/4 dianteiro direito', angle(.70,.20)],
    rearLeft: ['3/4 traseiro esquerdo', angle(-2.42,.18)],
    rearRight: ['3/4 traseiro direito', angle(-.77,.18)],
    lowFront: ['Frontal inferior', angle(1.30,-.20,{eyeFloor:.28})],
    lowRear: ['Traseira inferior', angle(-1.33,-.20,{eyeFloor:.29})],
    lowSide: ['Lateral inferior', angle(.12,-.19,{eyeFloor:.24})],
    highFront: ['Frontal superior', angle(1.03,.64)],
    highRear: ['Traseira superior', angle(-1.10,.68)],
    rider: ['Visão do piloto', {...detail(cockpit,-Math.PI/2,.55,1), cockpit:1, fov:59, hold:1}],
    hero: ['Hero shot', angle(.58,-.11,{eyeFloor:.28,zoom:1.10})],
    lightTest: ['Teste do farol', angle(.18,.26,{x:1.38,height:.32,zoom:.72,hold:1,fov:44,frameWidth:5.90})]
  }],
  ['Detalhes da motocicleta', {
    engineRight: ['Motor direito', detail(motor,.18,.10)],
    engineLeft: ['Motor esquerdo', detail(motor,2.95,.12)],
    tank: ['Tanque', detail(fuelTank,.32,.43,2.8)],
    cockpit: ['Guidão e painel', detail(cockpit,-.97,.67,2.6)],
    frontWheel: ['Roda dianteira', detail(frontAxle,.40,.14,2.5)],
    rearWheel: ['Roda traseira', detail(rearAxle,-2.80,.13,2.55)],
    headlamp: ['Farol dianteiro', detail(headlamp,1.06,.13,2.85)],
    taillamp: ['Lanterna traseira', detail(tailMount,-1.23,.20,2.85)],
    plate: ['Placa', null],
    muffler: ['Escapamento', detail(muffler,-.36,.16,2.65)]
  }]
];

export const cameraViews = Object.assign({}, ...cameraGroups.map(([,views])=>views));

export function plateView(id) {
  const {x,y,z=0} = plateMountModels[id];
  return detail([x,y,z],z<0?-2.20:z>0?-.90:-1.31,.16,2.85);
}
