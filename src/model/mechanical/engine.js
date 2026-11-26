import { BandedGeometry, interpolate } from '../../renderer/geometry.js';

import { roundedContour } from '../shared/panelGeometry.js';

function bands(mesh, sections, sample, material, outward=1, steps=48) {
  const geometry=new BandedGeometry(sections.length-1,steps,
    (index,u,v)=>sample(interpolate(sections[index],sections[index+1],u),v),outward);
  mesh(geometry,material,0,0,0);
}

export function addUpperEngine({mesh,fixing,bar}, {casting,caseCover,gasket,machined,alloy}) {
  const outline=[
    [.96,-.59],[1,-.18],[.92,.61],[.62,.91],[.19,.99],[-.48,.99],
    [-.91,.75],[-1,.28],[-1,-.32],[-.79,-.87],[-.29,-1],[.51,-.96]
  ];
  const shape=([y,sx,sz,offset],v)=>{
    const [x,z]=roundedContour(outline,v);
    return [.081+(y-.44)*.21+offset+x*sx,y,z*sz];
  };
  const cast=(data,mat)=>bands(mesh,data,shape,mat);
  cast([[.427,.101,.092,-.008],[.447,.096,.089,-.004],[.454,.084,.078,0]],casting);
  cast([[.452,.088,.082,0],[.454,.088,.082,0],[.456,.085,.080,0]],gasket);
  cast([[.454,.080,.075,0],[.463,.079,.073,0],[.484,.064,.060,0],[.610,.077,.070,0]],casting);
  cast([[.602,.078,.072,0],[.613,.089,.086,-.002],[.645,.092,.085,-.004]],casting);
  cast([[.644,.092,.086,-.004],[.647,.092,.086,-.004]],gasket);
  cast([[.647,.091,.084,-.004],[.653,.095,.087,-.004],[.666,.091,.083,-.006],
    [.678,.079,.065,-.010],[.681,.070,.057,-.012],[.681,0,0,-.012]],caseCover);

  // The wide head fins and the narrower barrel fins have distinct footprints.
  const fins=[
    [.481,.083,.073],[.494,.088,.080],[.507,.093,.083],[.520,.095,.085],
    [.533,.095,.088],[.546,.096,.088],[.559,.098,.089],[.572,.098,.090],
    [.585,.100,.091],[.598,.100,.092],[.612,.105,.093],[.626,.108,.095],[.639,.104,.093]
  ];
  for(const [i,[y,w,d]] of fins.entries()){
    const head=i>=10;
    const finShape=([h,xr,zr,shift],v)=>{
      const point=shape([h,xr,zr,shift],v);
      const portNotch=head?Math.exp(-(((v-.22)/.11)**2))*.006:0;
      const rearNotch=Math.exp(-(((v-.46)/.10)**2))*.005;
      point[2]=(point[2]<0?-1:1)*Math.max(0,Math.abs(point[2])-portNotch-rearNotch);
      return point;
    };
    bands(mesh,[
      [y-.0027,w*.69,d*.71,0],[y-.0027,w-.002,d-.002,0],[y-.0015,w,d,0],
      [y+.0013,w,d,0],[y+.0026,w-.002,d-.002,0],[y+.0026,w*.69,d*.71,0]
    ],finShape,casting,1,44);
  }
  for(const side of [-1,1]){
    for(const x of [.049,.153]) {
      const z=side*.045;
      fixing('socket',[x,.679,z],[.02,1,side*.06],.0047,alloy);
    }
    bar([.032,.447,side*.065],[.035,.470,side*.068],.007,casting);
    fixing('flange',[.035,.469,side*.068],[0,1,0],.0052,machined);
  }
}

const rightOutline=[
  [.136,.435],[.181,.418],[.199,.384],[.203,.336],[.184,.288],[.156,.251],
  [.111,.227],[.057,.225],[-.028,.229],[-.096,.251],[-.127,.276],[-.145,.326],
  [-.151,.371],[-.131,.416],[-.096,.447],[-.054,.455],[-.004,.444],[.054,.438]
];
const leftOutline=[
  [.169,.409],[.184,.376],[.168,.322],[.148,.286],[.113,.257],[.066,.245],
  [.002,.241],[-.077,.251],[-.138,.273],[-.170,.301],[-.193,.340],[-.195,.385],
  [-.173,.425],[-.111,.449],[-.056,.453],[-.009,.448],[.059,.436],[.113,.435]
];

export function addLowerEngine({mesh,fixing,bar,decal}, {casting,caseCover,gasket,machined,optical,alloy}, drawWordmark) {
  function castSide(outline,center,side,sections,mat) {
    const [cx,cy]=center;
    bands(mesh,sections,([scale,z,lobe],v)=>{
      const [x,y]=roundedContour(outline,v);
      const px=cx+(x-cx)*scale, py=cy+(y-cy)*scale;
      const shoulder=.012*Math.exp(-(((px+.054)/.098)**2));
      return [px,py,side*(z+shoulder*lobe)];
    },mat,side,72);
  }
  function cap(x,y,z,side,profile,mat,oval=1){
    bands(mesh,profile,([radius,depth],v)=>{
      const angle=-v*2*Math.PI;
      return [x+radius*Math.cos(angle),y+radius*oval*Math.sin(angle),z+side*depth];
    },mat,side,48);
  }
  for(const [side,outline,center] of [
    [1,rightOutline,[.020,.340]],[-1,leftOutline,[.005,.345]]
  ]){
    castSide(outline,center,side,[[.86,0,0],[1,.071,0],[1,.098,0],[.99,.111,1]],casting);
    castSide(outline,center,side,[[.99,.111,1],[.99,.115,1]],gasket);
    castSide(outline,center,side,[[.99,.115,1],[.99,.134,1],[.961,.145,1],
      [.912,.153,1],[.66,.156,.77],[0,.157,.77]],caseCover);
    for(const j of [0,1,3,4,6,8,9,11,12,13,15,17]){
      const [x,y]=outline[j];
      const p=interpolate([x,y],center,.090);
      const z=.150+.012*Math.exp(-(((p[0]+.054)/.098)**2));
      fixing('flange',[...p,side*z],[(x-center[0])*.35,(y-center[1])*.28,side],.0043,machined);
    }
  }
  cap(-.048,.351,.157,1,[[.085,0],[.084,.005],[.082,.007]],gasket,1.03);
  cap(-.048,.351,.163,1,[[.080,0],[.079,.017],[.075,.024],[.067,.029],[.049,.032],[0,.033]],caseCover,1.03);
  const mark=decal(.079,.044,(ctx,w,h)=>drawWordmark(ctx,w,h,'#65666a',0,0,true));
  mesh(new BandedGeometry(1,12,(_band,u,v)=>[-.048+(u-.5)*.079,.351+(v-.5)*.044,.1965]),mark,0,0,0);
  cap(.082,.382,.155,1,[[.039,0],[.038,.008],[.035,.012],[.030,.013],[0,.014]],casting,1.1);
  cap(.102,.251,.15,1,[[.014,0],[.013,.006],[0,.006]],machined);
  cap(.102,.251,.156,1,[[.009,0],[.008,.002],[0,.002]],optical);
  fixing('hex',[.045,.436,.147],[.05,.64,.78],.008,caseCover);
  for(const [x,y] of [[.048,.430],[.118,.399], [.077,.337]])
    fixing('flange',[x,y,.158],[0,.03,1],.0041,alloy);
  cap(.052,.357,-.151,-1,[[.073,0],[.073,.004],[.069,.008],[.055,.011],[0,.011]],casting);
  cap(.052,.357,-.162,-1,[[.029,0],[.027,.006],[.024,.008],[0,.008]],caseCover);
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
