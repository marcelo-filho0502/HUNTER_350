import { CatmullRomCurve3, PlaneGeometry, SurfaceGeometry, Vector3 } from '../../renderer/geometry.js';
import { panelLoft, roundedContour } from '../shared/panelGeometry.js';

const outline = [
  [-.438,.710],[-.413,.734],[-.353,.737],[-.268,.730],
  [-.178,.716],[-.104,.686],[-.085,.662],[-.114,.630],
  [-.169,.591],[-.215,.556],[-.245,.548],[-.275,.565],
  [-.337,.614],[-.403,.668]
];
const badge = [-.263,.665];
const lock = [-.243,.568];
const crownDepth=.171;
const crownProfile=new CatmullRomCurve3([
  [1,.137],[.984,.145],[.949,.153],[.912,.155],
  [.870,.156],[.778,.164],[.551,.170],[.280,.171],[0,.171]
].map(([r,d])=>new Vector3(r,d,0)));

export function addSideCover({ helpers, materials }, z) {
  const { mesh, ring, disc, decal, bar, fixing, sideNormal } = helpers;
  const { trim, steel, panelInset, machined, gasket, enamel } = materials;
  const side = Math.sign(z);
  const addLayer = (rings, finish) => mesh(panelLoft(outline, badge, rings, side), finish, 0, 0, 0);

  bar([-.384,.716,side*.101],[-.378,.709,side*.136],.007,enamel);
  bar([...lock,side*.102],[...lock,side*.149],.007,enamel);
  addLayer([[.91,.112],[.98,.125],[.98,.132]], gasket);
  addLayer([[.98,.131],[1,.137]], trim);
  mesh(new SurfaceGeometry(30,64,(u,v)=>{
    const [r,d]=crownProfile.at(u);
    const [x,y]=roundedContour(outline,v);
    return [badge[0]+(x-badge[0])*r,badge[1]+(y-badge[1])*r,side*d];
  },side),trim,0,0,0);

  disc(...badge,side*(crownDepth+.0024),.032,.005,panelInset);
  ring(...badge,side*(crownDepth+.005),.025,.0015,steel);
  const panelLabel = decal(.051,.033,(ink,w,h)=>{
    ink.fillStyle='#9dc0e4';
    ink.font='bold 82px Arial';
    ink.textAlign='center';
    ink.fillText('HUNTER',w/2,h*.49);
    ink.fillText('350',w/2,h*.80);
  });
  mesh(new PlaneGeometry(.051,.033),panelLabel,...badge,side*(crownDepth+.0052)).rotation.y = side < 0 ? Math.PI : 0;

  if (side > 0) {
    disc(...lock,.152,.008,.004,panelInset);
    fixing('socket',[...lock,.156],sideNormal(side),.005,machined);
  }
}
