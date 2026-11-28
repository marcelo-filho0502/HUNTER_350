import * as T from '../../renderer/geometry.js';
import { bikeAnchors } from '../bikeAnchors.js';
import { factoryFinishes } from '../../data/palette.js';
import { drawWordmark } from '../shared/wordmark.js';

// Modelling values in metres, estimated from the Metro reference views.
export const tankForm = {
  kneeRecessDepth: .024,
  kneeRecessLength: .286,
  kneeRecessHeight: .102,
  kneeRecessPosition: [-.042,.779],
  kneeRecessFlatness: .86,
  kneeRecessSlope: .27,
  shoulderWidth: .174,
  edgeFilletRadius: .019,
  lowerLipWidth: .010,
  rearTankWidth: .096,
  frontTankVolume: 1.04
};

export function createTankSurface(form) {
  const [saddleX]=bikeAnchors.tankSeatJunction;
  const shoulder=form.shoulderWidth;
  const front=form.frontTankVolume;
  // Each row has its own shoulder, flank and hem half-widths.
  const stations=[
    [saddleX-.026,.774,.774,0,0,0],
    [saddleX-.015,.750,.804,.038,.046,.038],
    [saddleX+.021,.730,.826,form.rearTankWidth*.5,.070,.051],
    [-.112,.714,.852,.090,.097,.067],
    [-.039,.700,.877,.124,.126,.086],
    [.041,.695,.899,.154,.150,.109],
    [.121,.698,.911,shoulder,.166*front,.123],
    [.203,.707,.914,shoulder,.166*front,.127],
    [.263,.721,.905,shoulder*.91,.154*front,.115],
    [.307,.743,.889,shoulder*.74,.131*front,.094],
    [.339,.766,.868,shoulder*.54,.099*front,.071],
    [.364,.788,.844,.059,.065,.045],
    [.378,.811,.821,.021,.023,.013],
    [.381,.816,.816,0,0,0]
  ];
  const sections=Array.from({length:11},(_,i)=>new T.CatmullRomCurve3(stations.map(
    ([x,bottom,top,wide,flank,hem])=>{
      const scale=Math.min(1,wide/.082);
      const height=top-bottom, fillet=form.edgeFilletRadius*scale;
      const lip=form.lowerLipWidth*scale;
      const profile=[
        [top,0],[top-.055*height,wide*.51],[top-.17*height,wide*.85],
        [top-.30*height,wide],[top-.48*height,flank],
        [bottom+.33*height,flank*.945],[bottom+fillet,hem+lip],
        [bottom+fillet*.34,hem+lip*.74],[bottom,hem],
        [bottom+.115*height,hem*.52],[bottom+.30*height,0]
      ];
      return new T.Vector3(x,...profile[i]);
    }
  )));
  const [centerX,centerY]=form.kneeRecessPosition;
  const smooth=t=>t*t*t*(t*(t*6-15)+10);
  function recess(x,y,z) {
    const q=(x-centerX)/(form.kneeRecessLength/2);
    const h=(y-centerY-form.kneeRecessSlope*(x-centerX))/(form.kneeRecessHeight/2);
    const radius=(Math.abs(q)**2+Math.abs(h+.19*q*q-.07*q)**2.8)**.5;
    const blend=smooth(Math.max(0,Math.min(1,(1-radius)/.60)));
    // A sloped floor follows the waist, with a shallow dish across its center.
    const depth=form.kneeRecessDepth;
    const floor=.102+.39*(x-centerX)+.022*(y-centerY)+.003*h*h;
    const inset=depth*(1+.28*form.kneeRecessFlatness*Math.tanh((z-floor-depth)/.013));
    const flank=smooth(Math.max(0,Math.min(1,z/.077)));
    return z-flank*blend*inset;
  }
  return function tankSurface(u,v) {
    const side = v <= .5 ? 1 : -1;
    const t = side === 1 ? v*2 : (1-v)*2;
    const end = sections.length-1;
    const i = Math.min(end-1,Math.floor(t*end));
    const f = t*end-i;
    const b = sections[i].at(u), c = sections[i+1].at(u);
    const a = i === 0 ? [c[0],c[1],-c[2]] : sections[i-1].at(u);
    const d = i+1 === end ? [b[0],b[1],-b[2]] : sections[i+2].at(u);
    const [x,y,z]=b.map((value,j) => {
      const result = value + .5*f*((c[j]-a[j]) + f*((2*a[j]-5*value+4*c[j]-d[j])
        + f*(3*(value-c[j])+d[j]-a[j])));
      return result;
    });
    return [x,y,side*recess(x,y,z)];
  };
}

export const tankSurface=createTankSurface(tankForm);

// Offset overlays along the shell normal, including around the compound shoulder.
function paintedSurface(u, v, offset) {
  const du = T.sub(tankSurface(Math.min(1,u+.0002),v),tankSurface(Math.max(0,u-.0002),v));
  const dv = T.sub(tankSurface(u,(v+.0002)%1),tankSurface(u,(v+.9998)%1));
  const normal = T.unit(T.cross(dv,du));
  return tankSurface(u,v).map((coordinate,i) => coordinate+normal[i]*offset);
}

function addCap({mesh,bar,box,fixing}, {steel,enamel,machined}) {
  const [x,y] = tankSurface(.55,0);
  const profile = [[.035,-.009],[.035,-.001],[.033,.0015],[.029,.0015],
    [.027,-.001],[.025,-.001]];
  mesh(new T.BandedGeometry(profile.length-1,64,(band,u,v) => {
    const [r,h] = T.interpolate(profile[band],profile[band+1],u);
    const angle = v*2*Math.PI;
    return [r*Math.cos(angle),h,r*Math.sin(angle)];
  },1),steel,x,y,0);
  bar([x,y-.005,0],[x,y+.0005,0],.028,enamel);
  bar([x,y-.001,0],[x,y+.0035,0],.025,machined,.023);
  box(x-.006,y+.0037,0,.011,.0008,.003,enamel);
  for (const side of [-1,1])
    fixing('socket',[x-.016,y+.0034,side*.012],[0,1,0],.0018,enamel);
}

export function addTank({ helpers, materials }) {
  const { mesh, bar, disc, decal } = helpers;
  const { paint, enamel, steel } = materials;

  addCap(helpers,materials);
  for(const side of [-1,1]){
    const mountZ=side*.101;
    bar([.243,.696,mountZ],[.309,.723,mountZ],.012,enamel);
    disc(.277,.711,mountZ*1.11,.010,.008,steel);
  }
  // Rebel Blue uses a light rear panel and side-specific lettering.
  const rearTankGraphic = new T.MeshPhysicalMaterial({
    color: 0xd9dadd, roughness: paint.roughness, metalness: paint.metalness,
    clearcoat: paint.clearcoat, surface: paint.surface
  });
  const paintBoundary = v => .307 + .089*Math.sin(Math.PI*v)**2;
  // Concentrate the shell rows around the flank and lower fillet.
  const sampleFlank=v=>{
    const t=2*Math.min(v,1-v);
    const s=t+.089*Math.sin(2*Math.PI*t);
    return v<=.5?s/2:1-s/2;
  };
  const shell=(columns,range,material)=>mesh(new T.SurfaceGeometry(columns,112,(u,v)=>{
    const angle=sampleFlank(v);
    return tankSurface(range(u,paintBoundary(angle)),angle);
  },-1),material,0,0,0);
  shell(44,(u,boundary)=>u*boundary,rearTankGraphic);
  shell(62,(u,boundary)=>boundary+u*(1-boundary),paint);

  function drawRebelLetters(ink,w,h,color) {
    ink.clearRect(0,0,w,h);
    ink.fillStyle=color;
    const glyphs = {
      R:'M0 0H6L8 2V5L6 7L9 12H6L3 8H2V12H0ZM2 2V6H5L6 5V3L5 2Z',
      O:'M2 0H7L9 2V10L7 12H2L0 10V2ZM3 2L2 3V9L3 10H6L7 9V3L6 2Z',
      Y:'M0 0H2L4.5 4.5L7 0H9L5.6 7V12H3.4V7Z',
      A:'M3 0H6L9 12H6.7L6 9H3L2.3 12H0ZM3.5 7H5.5L4.5 2.3Z',
      L:'M0 0H2V10H8V12H0Z',
      E:'M0 0H8V2H2V5H7V7H2V10H8V12H0Z',
      N:'M0 0H2L7 8V0H9V12H7L2 4V12H0Z',
      F:'M0 0H8V2H2V5H7V7H2V12H0Z',
      I:'M0 0H2V12H0Z',
      D:'M0 0H6L9 3V9L6 12H0ZM2 2V10H5L7 8.5V3.5L5 2Z'
    };
    for (const [index,text] of ['ROYAL','ENFIELD'].entries()) {
      ink.save();
      ink.translate(w*(index*.5+.025),h*.32);
      const advance = letter => letter==='I' ? 4 : 10;
      const width = Array.from(text).reduce((sum,letter)=>sum+advance(letter),0);
      ink.scale(w*.445/width,h*.056);
      ink.transform(1,0,-.14,1,1.7,0);
      for (const letter of text) {
        ink.fill(new Path2D(glyphs[letter]),'evenodd');
        ink.translate(advance(letter),0);
      }
      ink.restore();
      drawWordmark(ink,w*.075,h*.25,color,index*w*.5+w*.055,h*.04,true);
    }
  }

  const logo = decal(.56,.086,(ink,w,h)=>drawRebelLetters(ink,w,h,factoryFinishes.logo));
  logo.color.set(factoryFinishes.logo);
  logo.redraw=()=>{
    const canvas=logo.map.canvas;
    const color='#'+logo.color.value.toString(16).padStart(6,0);
    drawRebelLetters(canvas.getContext('2d'),canvas.width,canvas.height,color);
  };
  for (const side of [-1,1]) {
    const badgeSurface=(u,v)=>{
      const angle=side>0?.299-.112*v:.701+.112*v;
      const [start,end]=[paintBoundary(angle)+.018,.80];
      const longitudinal=side>0?u:1-u;
      return paintedSurface(start+(end-start)*longitudinal,angle,.00092);
    };
    const geometry = new T.SurfaceGeometry(58,34,badgeSurface);
    const offset = side>0 ? 0 : .5;
    for (let i=6; i<geometry.data.length; i+=8) geometry.data[i] = offset + geometry.data[i]*.5;
    mesh(geometry,logo,0,0,0);
  }
  return logo;
}
