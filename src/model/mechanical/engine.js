import { BandedGeometry, interpolate } from '../../renderer/geometry.js';

import { roundedContour } from '../shared/panelGeometry.js';

function bands(mesh, sections, sample, material, outward=1, steps=48) {
  const geometry=new BandedGeometry(sections.length-1,steps,
    (index,u,v)=>sample(interpolate(sections[index],sections[index+1],u),v),outward);
  mesh(geometry,material,0,0,0);
}

// Cast footprints in X/Z. The head includes wider valve pockets, a front
// exhaust shoulder and a shallow cutaway toward the intake.
const barrel=[
  [.96,-.44],[1,-.15],[.99,.42],[.82,.80],[.43,.98],[-.32,1],
  [-.77,.86],[-1,.51],[-1,-.26],[-.85,-.68],[-.56,-.95],[.45,-1]
];
const head=[
  [.84,-.64],[1,-.20],[1,.37],[.88,.69],[.58,.94],[-.15,1],
  [-.37,.93],[-.79,.98],[-1,.60],[-.87,.16],[-1,-.40],[-.76,-.90],
  [-.27,-1],[.47,-.95]
];

export function addUpperEngine({helpers,materials,anchors}) {
  const {mesh,fixing,bar}=helpers;
  const {casting,caseCover,gasket,machined,alloy}=materials;
  const shape=(outline,round)=> ([y,sx,sz,offset],v)=>{
    const [x,z]=roundedContour(outline,v,round);
    return [.079+(y-.44)*.19+offset+x*sx,y,z*sz];
  };
  const block=shape(barrel,.17), valves=shape(head,.24);
  bands(mesh,[[.422,.110,.100,-.010],[.439,.108,.100,-.006],[.460,.093,.088,0],
    [.470,.079,.077,0],[.587,.086,.081,0],[.604,.092,.087,-.001]],block,casting);
  bands(mesh,[[.458,.095,.089,0],[.461,.095,.089,0]],block,gasket);
  bands(mesh,[[.578,.095,.087,0],[.594,.116,.109,-.002],[.629,.119,.110,-.004],
    [.650,.108,.102,-.006]],valves,casting);
  bands(mesh,[[.649,.109,.103,-.006],[.653,.109,.103,-.006]],valves,gasket);
  bands(mesh,[[.653,.105,.100,-.006],[.661,.115,.102,-.006],[.675,.111,.100,-.008],
    [.685,.095,.088,-.012],[.690,.076,.065,-.018],[.690,0,0,-.018]],valves,caseCover,1,56);
  const {exhaustPort,intakePort}=anchors;
  bar([exhaustPort[0]-.029,exhaustPort[1]+.006,exhaustPort[2]-.010],
    exhaustPort,.033,casting,.031);
  bar(intakePort,[intakePort[0]+.025,intakePort[1],intakePort[2]],.029,casting,.030);

  // Separate fin families, with side-specific reliefs around the ports.
  const fins=[
    [.477,.100,.090,.0053], [.490,.107,.096,.0050], [.503,.111,.100,.0048],
    [.517,.114,.107,.0047], [.531,.114,.108,.0047], [.545,.115,.109,.0048],
    [.559,.116,.111,.0049], [.573,.118,.112,.0050],
    [.587,.128,.116,.0064], [.601,.133,.119,.0061],
    [.617,.130,.119,.0060], [.634,.123,.115,.0058]
  ];
  for(const [i,[y,w,d,thickness]] of fins.entries()){
    const isHead=i>=8;
    const finShape=([h,xr,zr,shift],v)=>{
      const point=(isHead?valves:block)([h,xr,zr,shift],v);
      const frontRelief=Math.exp(-(((point[2]-.055)/.028)**2));
      const rearRelief=Math.exp(-(((point[2]+.016)/.043)**2));
      const front=Math.max(0,(point[0]-.125)/.10);
      const rear=Math.max(0,(.057-point[0])/.11);
      point[0]+=(isHead?.018:.008)*rearRelief*rear
        -(isHead?.024:.006)*frontRelief*front;
      return point;
    };
    const half=thickness/2;
    bands(mesh,[
      [y-half,w*.67,d*.67,-.002],[y-half,w-.0025,d-.0025,-.002],
      [y-half*.43,w,d,-.002],[y+half*.52,w,d,-.002],
      [y+half,w-.0023,d-.0023,-.002],[y+half,w*.67,d*.67,-.002]
    ],finShape,casting,1,isHead?56:48);
  }
  for(const side of [-1,1]){
    for(const x of [.036,.156]) {
      const z=side*.045;
      fixing('socket',[x,.688,z],[.02,1,side*.06],.0047,alloy);
    }
    bar([.032,.447,side*.065],[.035,.470,side*.068],.007,casting);
    fixing('flange',[.035,.469,side*.068],[0,1,0],.0052,machined);
  }
}

const rightOutline=[
  [.164,.455],[.202,.433],[.220,.393],[.218,.345],[.207,.295],[.180,.252],
  [.140,.221],[.078,.212],[-.020,.215],[-.091,.226],[-.140,.255],[-.165,.305],
  [-.173,.360],[-.156,.414],[-.118,.452],[-.068,.470],[-.010,.459],[.065,.449]
];
const leftOutline=[
  [.187,.429],[.200,.384],[.189,.338],[.162,.288],[.127,.248],[.071,.226],
  [.004,.227],[-.085,.238],[-.151,.257],[-.192,.288],[-.215,.334],[-.216,.391],
  [-.190,.433],[-.119,.456],[-.055,.468],[-.003,.462],[.069,.444],[.140,.449]
];

export function addLowerEngine({mesh,fixing,bar,decal}, {casting,caseCover,gasket,machined,optical,alloy}, drawWordmark) {
  function castSide(outline,center,side,sections,mat) {
    const [cx,cy]=center;
    bands(mesh,sections,([scale,z,lobe],v)=>{
      const [x,y]=roundedContour(outline,v);
      const px=cx+(x-cx)*scale, py=cy+(y-cy)*scale;
      const ox=side>0?-.048:.052, oy=side>0?.351:.357;
      const main=Math.exp(-(((px-ox)/.101)**2+((py-oy)/.083)**2)*1.2);
      const front=Math.exp(-(((px-.115)/.067)**2+((py-.381)/.064)**2)*1.4);
      return [px,py,side*(z+(main*.026+front*.014)*lobe)];
    },mat,side,72);
  }
  function cap(x,y,z,side,profile,mat,oval=1){
    const geometry=new BandedGeometry(profile.length-1,48,(i,u,v)=>{
      const [radius,depth]=interpolate(profile[i],profile[i+1],u);
      const angle=-v*2*Math.PI;
      return [radius*Math.cos(angle),radius*oval*Math.sin(angle),side*depth];
    },side);
    for(let i=0;i<geometry.data.length;i+=8){
      if (geometry.data[i]===0 && geometry.data[i+1]===0) {
        geometry.data[i+3]=0;
        geometry.data[i+4]=0;
        geometry.data[i+5]=side;
      }
    }
    mesh(geometry,mat,x,y,z);
  }
  for(const [side,outline,center] of [
    [1,rightOutline,[.020,.340]],[-1,leftOutline,[.005,.345]]
  ]){
    castSide(outline,center,side,[[.83,0,0],[.98,.066,0],[1,.097,0],[.99,.111,.58]],casting);
    castSide(outline,center,side,[[.99,.111,.58],[.985,.116,.64]],gasket);
    castSide(outline,center,side,[[.985,.116,.64],[.99,.132,.72],[.965,.143,.81],
      [.906,.153,.86],[.74,.158,.94],[.50,.160,1],[0,.160,1]],caseCover);
    for(const j of [0,1,3,4,6,8,9,11,12,13,15,17]){
      const [x,y]=outline[j];
      const p=interpolate([x,y],center,.090);
      const z=.153+.026*.86*Math.exp(-(((p[0]-(side>0?-.048:.052))/.101)**2
        +((p[1]-(side>0?.351:.357))/.083)**2)*1.2)
        +.014*.86*Math.exp(-(((p[0]-.115)/.067)**2+((p[1]-.381)/.064)**2)*1.4);
      fixing('flange',[...p,side*z],[(x-center[0])*.35,(y-center[1])*.28,side],.0043,machined);
    }
  }
  cap(-.048,.351,.169,1,[[.089,0],[.087,.006],[.085,.009]],gasket,1.03);
  cap(-.048,.351,.175,1,[[.086,0],[.085,.008],[.081,.017],[.075,.022],[.059,.025],[0,.026]],caseCover,1.03);
  const mark=decal(.079,.044,(ctx,w,h)=>drawWordmark(ctx,w,h,'#65666a',0,0,true));
  mesh(new BandedGeometry(1,12,(_band,u,v)=>[-.048+(u-.5)*.079,.351+(v-.5)*.044,.2015]),mark,0,0,0);
  cap(.082,.382,.167,1,[[.039,0],[.038,.008],[.035,.012],[.030,.013],[0,.014]],casting,1.1);
  cap(.102,.251,.15,1,[[.014,0],[.013,.006],[0,.006]],machined);
  cap(.102,.251,.156,1,[[.009,0],[.008,.002],[0,.002]],optical);
  fixing('hex',[.045,.436,.147],[.05,.64,.78],.008,caseCover);
  for(const [x,y] of [[.048,.430],[.118,.399], [.077,.337]])
    fixing('flange',[x,y,.158],[0,.03,1],.0041,alloy);
  cap(.052,.357,-.166,-1,[[.074,0],[.073,.010],[.069,.016],[.055,.021],[0,.024]],casting);
  cap(.052,.357,-.189,-1,[[.029,0],[.027,.006],[.024,.008],[0,.008]],caseCover);
  cap(-.047,.373,-.163,-1,[[.020,0],[.020,.002],[.018,.004],[0,.004]],caseCover);
  fixing('socket',[-.047,.373,-.168],[0,0,-1],.009,casting);
  fixing('socket',[.067,.420,-.154],[0,0,-1],.005,machined);
  const drive=[[-.207,.415],[-.159,.445],[-.093,.423],[-.082,.375],[-.098,.292],
    [-.145,.280],[-.203,.307],[-.226,.354]];
  castSide(drive,[-.157,.362],-1,[[.92,.094,0],[1,.112,0],[.98,.136,0],[.88,.151,0],[0,.152,0]],casting);
  for(const [x,y] of [[-.191,.404],[-.115,.413],[-.162,.301]])
    fixing('socket',[x,y,-.151],[0,0,-1],.0045,machined);

  const sump=[[.170,.267],[.132,.213],[.050,.208],[-.058,.209],[-.117,.222],
    [-.138,.258],[-.100,.292],[.126,.296]];
  for(const side of [-1,1]){
    castSide(sump,[.019,.247],side,[[.85,0,0],[1,.064,0],[.97,.106,0],
      [.89,.113,0],[0,.115,0]],casting);
    for(const height of [.224,.235]) bar([-.065,height,side*.110],[.097,height,side*.112],.0026,casting);
  }
  fixing('hex',[.025,.211,.026],[0,-1,0],.010,machined);
}
