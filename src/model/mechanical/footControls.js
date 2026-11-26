import { addSideCover } from '../body/sideCovers.js';

export function addRearsets(context) {
  const { helpers, materials } = context;
  const { bar, curve, fixing, sideNormal, sidePanel } = helpers;
  const { rubber, enamel, alloy, panelInset, gripRubber } = materials;
  for (const z of [-.118,.118]) {
    curve([[-.31,.762,z*.77],[-.48,.775,z*.86],[-.65,.785,z*.81],[-.744,.769,z*.81]],.018,enamel);
    bar([-.58,.786,z*.86],[-.631,.685,z*.60],.009,enamel);
    curve([[-.48,.784,z],[-.59,.817,z*1.14],[-.72,.819,z*.99],[-.744,.769,z*.81]],.013,enamel);
    bar([-.48,.775,z*.86],[-.48,.784,z],.011,enamel);
    bar([-.62,.807,z*1.05],[-.73,.810,z*.95],.016,enamel,.013);
    fixing('socket',[-.651,.797,z*1.06],sideNormal(Math.sign(z)),.006,alloy);
    addSideCover(context, z);
    const side=Math.sign(z);
    const bracket=[
      [-.482,.746,.111],[-.364,.758,.135],[-.218,.671,.142],
      [-.146,.55,.132],[-.186,.506,.134],[-.261,.599,.139],
      [-.365,.663,.136],[-.466,.691,.117]
    ];
    sidePanel(bracket,[-.323,.685,.120],side,.016,panelInset);
    fixing('flange',[-.440,.732,side*.126],sideNormal(side),.008,alloy);
    fixing('flange',[-.201,.545,side*.144],sideNormal(side),.008,alloy);
    const rearset=[
      [-.362,.525,.121],[-.219,.544,.129],[-.107,.474,.136],
      [-.129,.355,.152],[-.187,.289,.133],[-.23,.309,.127],[-.214,.397,.139],[-.341,.467,.12]
    ];
    sidePanel(rearset,[-.202,.445,.133],side,.014,panelInset);
    for(const [x,y,width] of [[-.343,.495,.13],[-.186,.499,.146],[-.181,.329,.15]]){
      fixing('socket',[x,y,side*width],sideNormal(side),.008,alloy);
    }
    bar([-.181,.329,side*.15],[-.162,.291,side*.153],.012,enamel);
    bar([-.162,.291,side*.145],[-.162,.291,side*.208],.012,alloy);
    bar([-.162,.291,side*.179],[-.162,.291,side*.235],.015,gripRubber);
    for(const ridge of [.187,.199,.211,.223]) {
      bar([-.162,.291,side*(ridge-.0013)],[-.162,.291,side*(ridge+.0013)],.0158,rubber);
    }
    bar([-.321,.484,side*.124],[-.421,.48,side*.152],.011,enamel);
    bar([-.421,.48,side*.148],[-.421,.48,side*.201],.013,rubber);
  }
}

export function addRearBrakeControl({ helpers, materials, brakeFittings }) {
  const { bar, cable } = helpers;
  const { enamel, alloy, panelInset } = materials;
  bar([-.302,.564,.125],[-.302,.524,.125],.020,panelInset);
  bar([-.302,.563,.125],[-.302,.567,.125],.021,enamel);
  const rearMaster=[-.191,.395,.157];
  bar([-.203,.418,.156],[-.183,.38,.157],.011,alloy);
  cable([[-.302,.524,.125],[-.312,.507,.139],[-.278,.469,.159],
    [-.225,.433,.171],[-.203,.417,.157]],.0036);
  cable([rearMaster,[-.225,.407,.170],[-.366,.412,.161],[-.542,.382,.159],
    [-.670,.381,.156],[-.742,.417,.153],brakeFittings.rear],.0033);
  bar([-.358,.394,.101],[-.366,.412,.160],.004,enamel);
  bar([-.542,.350,.093],[-.542,.382,.158],.004,enamel);
}

export function addFootControls({ helpers, materials }) {
  const { box, bar, curve, disc, sidePanel } = helpers;
  const { rubber, enamel, steel, machined } = materials;
  // The free end of each foot control is shaped around its own mounting point.
  disc(-.159,.289,-.166,.012,.020,steel);
  curve([[-.159,.289,-.166],[-.104,.272,-.180],[-.018,.279,-.180]],.006,enamel,16,8);
  bar([-.018,.279,-.175],[-.018,.279,-.213],.010,rubber);
  disc(-.166,.288,.163,.014,.021,steel);
  sidePanel([[-.181,.298,.173],[-.128,.251,.179],[-.027,.247,.211],
    [-.028,.264,.210],[-.127,.268,.180]],[-.106,.269,.188],1,.006,enamel);
  box(-.022,.263,.221,.032,.008,.030,machined);
  bar([-.192,.381,.160],[-.178,.296,.172],.005,machined);
  for (const side of [-1,1]) {
    sidePanel([[-.391,.510,.145],[-.339,.513,.150],[-.354,.474,.157],
      [-.405,.461,.156]],[-.375,.489,.161],side,.006,enamel);
  }

  // Folded side stand, with a separate twin-leg center stand below the frame.
  disc(-.218,.322,-.128,.015,.012,steel);
  curve([[-.218,.322,-.127],[-.277,.262,-.145],[-.387,.237,-.174],[-.455,.227,-.178]],.010,enamel);
  box(-.455,.228,-.178,.036,.010,.025,enamel).rotation.z=.14;
  bar([-.23,.303,-.131],[-.327,.263,-.145],.005,machined);
  for(const side of [-1,1]){
    const z=side*.082;
    disc(-.291,.311,z,.014,.021,steel);
    curve([[-.291,.311,z],[-.364,.235,z],[-.492,.205,z]],.009,enamel);
    box(-.497,.205,z,.032,.011,.026,enamel).rotation.z=.12;
  }
  bar([-.427,.220,-.082],[-.427,.220,.082],.009,enamel);
  curve([[-.461,.212,-.082],[-.515,.205,-.121],[-.544,.211,-.161]],.007,enamel);
  box(-.547,.212,-.162,.022,.008,.024,enamel);
}
