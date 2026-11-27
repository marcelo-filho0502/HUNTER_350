import * as T from '../../renderer/geometry.js';
import { factoryFinishes } from '../../data/palette.js';
import { drawWordmark } from '../shared/wordmark.js';

// Longitudinal stations ordered from the saddle to the steering head.
// Each station controls the crown, shoulder, flank and return into the tunnel.
const stations = [
  [-.203,.782,.782,0],[-.177,.740,.802,.049],[-.130,.716,.836,.083],
  [-.064,.698,.867,.114],[.020,.692,.889,.144],[.105,.692,.904,.163],
  [.185,.697,.906,.167],[.249,.704,.900,.157],[.300,.727,.881,.129],
  [.339,.757,.852,.088],[.361,.791,.821,.047],[.365,.803,.809,.012],[.366,.806,.806,0]
];

const sectionCurves = [
  // Height fraction, width fraction, longitudinal offset in metres.
  [1,0,0],[.983,.39,.002],[.91,.73,.006],[.75,.95,.007],
  [.53,1,.003],[.27,.942,-.004],[.09,.79,-.008],[.018,.61,-.010],[.31,0,-.006]
].map(([h,w,dx], index) => new T.CatmullRomCurve3(stations.map(([x,bottom,top,width]) => {
  const fullness = Math.min(1,width/.12);
  const knee = .11 * Math.exp(-((x+.035)**2)/.010) * Math.exp(-((index-5.7)**2)/1.5);
  return new T.Vector3(x+dx*fullness,bottom+(top-bottom)*h,width*w*(1-knee));
})));

function tankSurface(u,v) {
  const side = v <= .5 ? 1 : -1;
  const t = side === 1 ? v*2 : (1-v)*2;
  const end = sectionCurves.length-1;
  const i = Math.min(end-1,Math.floor(t*end));
  const f = t*end-i;
  const b = sectionCurves[i].at(u), c = sectionCurves[i+1].at(u);
  const a = i === 0 ? [c[0],c[1],-c[2]] : sectionCurves[i-1].at(u);
  const d = i+1 === end ? [b[0],b[1],-b[2]] : sectionCurves[i+2].at(u);
  return b.map((value,j) => {
    const result = value + .5*f*((c[j]-a[j]) + f*((2*a[j]-5*value+4*c[j]-d[j])
      + f*(3*(value-c[j])+d[j]-a[j])));
    return j === 2 ? result*side : result;
  });
}

function addCap({mesh,bar,box}, {steel,enamel,machined}) {
  const [x,y] = tankSurface(.52,0);
  const profile = [[.035,-.009],[.035,-.001],[.033,.0015],[.029,.0015],
    [.027,-.001],[.025,-.001]];
  mesh(new T.BandedGeometry(profile.length-1,64,(band,u,v) => {
    const [r,h] = T.interpolate(profile[band],profile[band+1],u);
    const angle = v*2*Math.PI;
    return [r*Math.cos(angle),h,r*Math.sin(angle)];
  },1),steel,x,y,0);
  bar([x,y-.005,0],[x,y+.0005,0],.028,enamel);
  bar([x,y-.001,0],[x,y+.0035,0],.025,machined,.023);
  box(x-.004,y+.0037,0,.013,.0008,.003,enamel);
}

export function addTank({ helpers, materials }) {
  const { mesh, bar, disc, decal } = helpers;
  const { paint, enamel, steel } = materials;
  mesh(new T.SurfaceGeometry(96,80,tankSurface,-1),paint,0,0,0);
  addCap(helpers,materials);
  for(const side of [-1,1]){
    const mountZ=side*.101;
    bar([.243,.696,mountZ],[.309,.723,mountZ],.012,enamel);
    disc(.277,.711,mountZ*1.11,.010,.008,steel);
  }
  // Rebel Blue uses a light rear panel and side-specific lettering.
  const rearTankGraphic = decal(.25,.20,(ink,w,h)=>{
    ink.fillStyle='#d9dadd';
    ink.fillRect(0,0,w,h);
  });
  mesh(new T.SurfaceGeometry(64,80,(u,v)=>{
    const shoulder = .28 + .055*(1-Math.cos(v*2*Math.PI))*.5;
    const [x,y,z] = tankSurface(u*shoulder,v);
    return [x-.00065,y+(y-.77)*.012,z*1.009];
  },-1),rearTankGraphic,0,0,0);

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
      const angle=side>0?.311-.123*v:.689+.123*v;
      const point=tankSurface(side>0?.31+.45*u:.76-.45*u,angle);
      point[2]+=side*.0019;
      return point;
    };
    const geometry = new T.SurfaceGeometry(40,24,badgeSurface);
    const offset = side>0 ? 0 : .5;
    for (let i=6; i<geometry.data.length; i+=8) geometry.data[i] = offset + geometry.data[i]*.5;
    mesh(geometry,logo,0,0,0);
  }
  return logo;
}
