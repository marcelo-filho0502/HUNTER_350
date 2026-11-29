import { SurfaceGeometry, interpolate } from '../../../renderer/geometry.js';
import { anchors as a, dimensions as d } from './anchors.js';
import { tailLampSurface } from './body.js';
import { addRecess, opticSurface } from './nose.js';
import { contourPanel, shell } from './surfaces.js';

const add = (h,g,m) => h.mesh(g,m,0,0,0);
const panel = (h,mat,side,edge,center,crown,depth) =>
  add(h,contourPanel(edge,center,crown,side,depth),mat);

export function addHeadlights(h,m,group,id,detail) {
  for(const s of [-1,1]) {
    const shape=(u,v,depth)=>opticSurface(u,v,s,depth);
    const lip=(u,v)=>shape(u,v,.0024);
    const reflector=addRecess(h,m,lip,.043,s,detail,false);
    add(h,new SurfaceGeometry(detail,12,(u,v)=>{
      const [x,y,z]=reflector(u,v);
      return [x-.012*Math.sin(Math.PI*u)*Math.sin(Math.PI*v),y,z];
    },-s),id==='dark'?m.ink:m.reflector);
    add(h,new SurfaceGeometry(detail,8,(u,v)=>{
      const [x,y,z]=shape(.24+.62*u,.12+.57*v,.025);
      return [x-.017*Math.sin(Math.PI*u)*Math.sin(Math.PI*v),y,z];
    },-s),m.lamp);
    add(h,new SurfaceGeometry(detail,5,(u,v)=>shape(.10+u*.79,.75+.14*v,.012),-s),m.positionLamp);
    add(h,new SurfaceGeometry(detail,12,(u,v)=>shape(.016+.968*u,.035+.93*v,.0005),-s),m.lens);
  }
  group.lightEmitters=[-1,1].map(side=>opticSurface(.55,.44,side,.004));
  group.lightOrigin=interpolate(...group.lightEmitters,.5);
}

export function addTailLights(h,m,group,id) {
  for(const s of [-1,1]) {
    const p=(u,v)=>tailLampSurface(u,v,s);
    add(h,shell(p,.009,18,8,s),id==='smoke'?m.tailSmoke:m.tailLight);
    add(h,new SurfaceGeometry(18,4,(u,v)=>{
      const [x,y,z]=p(.13+.77*u,.40+.16*v);
      return [x-.001,y-.001,z+s*.0015];
    },s),m.tailGlow);
    const tip=p(.10,.56);
    const rearLens=(u,v)=>{
      const width=.013+.064*u;
      const halfHeight=.004+.015*Math.sin(Math.PI*u*.83);
      return [tip[0]-.020+.039*u*u,tip[1]-.014+.010*u+(2*v-1)*halfHeight,s*width];
    };
    add(h,shell(rearLens,.010,20,8,s),m.ink);
    add(h,shell((u,v)=>{
      const [x,y,z]=rearLens(.065+.88*u,.07+.86*v);
      return [x-.002,y,z];
    },.003,20,8,s),id==='smoke'?m.tailSmoke:m.tailLight);
    for(const branch of [-1,1]) add(h,new SurfaceGeometry(20,4,(u,v)=>{
      const [x,y,z]=rearLens(.11+.77*u,.50+branch*(.07+.23*u)+.093*(v-.5));
      return [x-.004,y,z];
    },s),m.tailGlow);
  }
}

export function addMirrors(h,m,group,id) {
  group.indicatorEmitters=[];
  for(const s of [-1,1]) {
    const [x,y,z]=a.mirrorMounts[s>0?1:0];
    const compact=id==='compact', sequential=id==='sequential';
    const tip=compact?.308:d.width/2;
    const joint=[x-.087,y+.050,s*(tip-.099)];
    const foot=[x-.016,y-.065,z];
    h.disc(...foot,.018,.013,m.ink);
    h.curve([foot,[x-.012,y-.014,z+s*.025],[x-.041,y+.024,s*(tip-.151)],joint],.011,m.ink,24,10);
    h.disc(...joint,.015,.016,m.ink);
    panel(h,compact?m.carbon:m.mirrorHousing,s,
      [[x-.071,y+.079,tip-.126],[x-.101,y+.120,tip-.059],[x-.158,y+.089,tip-.006],
        [x-.176,y+.055,tip],[x-.156,y+.040,tip-.065],[x-.091,y+.046,tip-.114]],
      [x-.123,y+.071,tip-.056],.012,.038);
    add(h,shell((u,v)=>[x-.146-.024*u+.015*v,y+.046+.044*v+.014*Math.sin(Math.PI*u),s*(tip-.098+.087*u)],.002,20,9),m.mirrorGlass);
    const edge=(u,v)=>[x-.074-.065*u,y+.054+.022*u+.007*v,s*(tip-.111+.104*u)];
    const segments=sequential?5:1;
    const cover=new m.Material({color:0x8d775f,roughness:.24,opacity:.31,opticalTint:.47});
    for(let segment=0;segment<segments;segment++){
      const emitter=new m.Material({color:0x624027,roughness:.32});
      add(h,new SurfaceGeometry(8,3,(u,v)=>{
        const point=edge((segment+.1+.8*u)/segments,v);
        return [point[0]-.001,point[1],point[2]-s*.0025];
      },-s),emitter);
      group.indicatorEmitters.push({emitter,side:s,segment});
    }
    add(h,new SurfaceGeometry(18,4,edge,-s),cover);
  }
}

export function addPlate(h,m,group,id) {
  group.indicatorEmitters=[];
  const [x,y]=a.plateMount;
  const compact=id==='compact', tip=compact?-.946:x+.026, low=compact?.765:y+.025;
  for(const s of [-1,1]) h.bar([-.825,.916,s*.048],[tip,low,s*.060],.011,m.ink,.008);
  const plate=h.box(tip-.012,low,0,.008,.088,.152,m.plate);
  plate.rotation.z=-.28;
  h.box(tip,low+.049,0,.018,.016,.067,m.ink);
  h.box(tip-.004,low+.041,0,.016,.003,.041,m.positionLamp);
  h.box(tip-.014,low-.053,0,.005,.011,.066,m.tailLight);
  for(const s of [-1,1]) {
    const z=compact?.111:.159;
    h.bar([tip+.028,low+.051,s*.059],[tip+.024,low+.064,s*z],.008,m.gasket);
    const emitter=new m.Material({color:0x523017,roughness:.24});
    h.bar([tip+.024,low+.064,s*(z-.014)],[tip+.020,low+.064,s*(z+.018)],.012,emitter,.008);
    group.indicatorEmitters.push({emitter,side:s,segment:0});
  }
}

export function addCockpit(h,m) {
  for(const s of [-1,1]) {
    const [x,y,z]=a.forkAt(.901,s);
    const end=[x-.078,y-.020,s*.276];
    h.bar([x,y,z],end,.0126,m.cast);
    const start=[x-.046,y-.012,s*.177];
    h.bar(start,end,.017,m.grips);
    for(let k=0;k<13;k++){
      const t=(k+.2)/13;
      h.bar(interpolate(start,end,t),interpolate(start,end,t+.038),.0185,m.grips);
    }
    h.box(x-.031,y-.010,s*.169,.041,.042,.023,m.ink);
    h.box(x-.015,y+.013,s*.169,.011,.010,.012,s>0?m.killSwitch:m.gasket);
    if(s>0){
      h.bar([x-.023,y-.004,s*.139],[x-.045,y+.045,s*.152],.007,m.cast);
      h.bar([x-.045,y+.039,s*.152],[x-.045,y+.064,s*.152],.017,m.brakeFluid,.016);
      h.bar([x-.045,y+.064,s*.152],[x-.045,y+.069,s*.152],.019,m.ink);
    }
    h.bar(end,[end[0]-.007,end[1],s*.290],.018,m.machined);
    h.curve([[x-.009,y-.013,s*.151],[x+.012,y-.032,s*.202],[x-.021,y-.040,s*.273]],.006,m.machined,24,8);
    h.curve([[x-.022,y,s*.154],[x+.059,y-.037,s*.123],[x+.091,y-.099,s*.085]],.0039,m.gasket);
  }
  function dash(u,v,offset=0) {
    const z=(u-.5)*(.221-.052*v);
    return [.518+.090*v-.030*Math.abs(u-.5),.928+.064*v+offset,z];
  }
  add(h,shell(dash,.021,24,10),m.ink);
  add(h,new SurfaceGeometry(24,10,(u,v)=>dash(.10+.80*u,.12+.76*v,.002)),m.lcd);
  for(let i=0;i<13;i++) {
    const p=dash(.16+i*.055,.74,.003);
    h.box(...p,.003,.001,.007,m.lcdText);
  }
  const digits=[
    {u:.46,v:.44,w:.060,h:.121,bars:[0,1,2,3,4,5]},
    {u:.71,v:.44,w:.048,h:.109,bars:[0,1,2,4,5,6]}
  ];
  for(const {u,v,w,h:height,bars} of digits) {
    const horizontal=(du,dv)=>[u+du*w,v+dv*height];
    const positions=[[0,1,1,0],[1,.5,0,.5],[1,-.5,0,.5],[0,-1,1,0],
      [-1,-.5,0,.5],[-1,.5,0,.5],[0,0,1,0]];
    for(const id of bars){
      const [x,y,sx,sy]=positions[id];
      const p=horizontal(x-sx*.76,y-sy*.7),q=horizontal(x+sx*.76,y+sy*.7);
      h.bar(dash(...p,.0032),dash(...q,.0032),.0014,m.lcdText);
    }
  }
  const [x,y]=a.upperTripleClamp;
  h.bar([x-.019,y-.009,0],[x-.020,y+.017,0],.019,m.ink,.015);
}
