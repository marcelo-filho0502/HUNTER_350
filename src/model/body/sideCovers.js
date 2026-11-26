import { PlaneGeometry } from '../../renderer/geometry.js';
import { panelLoft } from '../shared/panelGeometry.js';

const outline = [
  [-.439,.724], [-.400,.746], [-.318,.741], [-.225,.730],
  [-.133,.714], [-.080,.680], [-.095,.649], [-.156,.600],
  [-.219,.564], [-.261,.563], [-.314,.596], [-.389,.658]
];
const center = [-.249,.665];
const faceDepth = .156;
const badge = [-.261,.677];
const lock = [-.247,.586];

export function addSideCover({ helpers, materials }, z) {
  const { mesh, ring, disc, decal, bar, fixing, sideNormal } = helpers;
  const { trim, steel, panelInset, machined, gasket, enamel } = materials;
  const side = Math.sign(z);
  const addLayer = (rings, finish) => mesh(panelLoft(outline, center, rings, side), finish, 0, 0, 0);

  bar([-.384,.716,side*.101],[-.378,.709,side*.136],.007,enamel);
  bar([-.238,.586,side*.102],[-.238,.586,side*.136],.007,enamel);
  addLayer([[.91,.112],[.98,.125],[.98,.132]], gasket);
  addLayer([[.98,.131],[1,.136],[1,.140],[.96,.149]], trim);
  addLayer([[.96,.149],[.88,.155],[.84,faceDepth],[0,faceDepth]], trim);

  disc(...badge,side*(faceDepth+.0024),.032,.005,panelInset);
  ring(...badge,side*(faceDepth+.005),.025,.0015,steel);
  const panelLabel = decal(.051,.033,(ink,w,h)=>{
    ink.fillStyle='#9dc0e4';
    ink.font='bold 82px Arial';
    ink.textAlign='center';
    ink.fillText('HUNTER',w/2,h*.49);
    ink.fillText('350',w/2,h*.80);
  });
  mesh(new PlaneGeometry(.051,.033),panelLabel,...badge,side*(faceDepth+.0052)).rotation.y = side < 0 ? Math.PI : 0;

  if (side > 0) {
    disc(...lock,faceDepth+.001,.008,.004,panelInset);
    fixing('socket',[...lock,faceDepth+.003],sideNormal(side),.005,machined);
  }
}
