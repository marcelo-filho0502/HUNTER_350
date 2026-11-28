import { panelLoft } from '../shared/panelGeometry.js';

const outline = [
  [-.378,.702], [-.343,.727], [-.227,.719], [-.169,.700],
  [-.154,.672], [-.156,.631], [-.184,.600], [-.244,.596],
  [-.326,.607], [-.368,.640]
];
const center = [-.262,.663];
const outlet = [-.160,.641,-.061];
const intakeJoint = [-.119,.619,-.010];

export function addAirbox({ helpers, materials }) {
  const { mesh, box, bar, fixing } = helpers;
  const { rubber, enamel, airboxPlastic, gasket, panelInset, alloy } = materials;
  const molded = (rings, finish) => mesh(panelLoft(outline, center, rings, -1), finish, 0, 0, 0);
  molded([[.89,.020],[.98,.034],[1,.044],[1,.100],[.97,.108]], airboxPlastic);
  molded([[.97,.108],[.975,.110],[.97,.113]], gasket);
  molded([[.97,.113],[.96,.119],[.91,.125],[.80,.127],[0,.127]], airboxPlastic);
  bar(outlet,[-.140,.630,-.033],.028,airboxPlastic,.026);
  bar([-.144,.632,-.037],intakeJoint,.026,rubber);
  for (const [x,y] of [[-.330,.665],[-.204,.662]]) {
    fixing('socket',[x,y,-.127],[0,0,-1],.0035,alloy);
  }

  // The opposite bay retains its separate battery and electrical tray.
  box(-.245,.660,.058,.134,.098,.092,panelInset);
  box(-.245,.708,.057,.143,.019,.096,enamel);
  box(-.336,.727,.078,.081,.031,.060,enamel);
}

export function addIntake({ helpers, materials, anchors }) {
  const { box, bar, disc } = helpers;
  const { rubber, enamel, casting, alloy, panelInset } = materials;
  // Intake boot ties the airbox to the throttle body behind the barrel.
  const intakeFront=[-.037,.609,-.006];
  bar(intakeJoint,[-.103,.617,-.010],.030,rubber,.027);
  bar([-.103,.617,-.010],intakeFront,.028,casting,.026);
  bar([-.047,.610,-.007],anchors.intakePort,.027,rubber,.025);
  for(const x of [-.117,-.051])
    bar([x-.002,.613,-.008],[x+.002,.613,-.008],.029,alloy);
  disc(-.088,.613,.028,.015,.009,enamel);
  box(-.092,.639,.010,.028,.022,.025,panelInset);
  bar([-.092,.638,.008],[-.099,.655,-.025],.0045,rubber);
}
