import * as T from '../../renderer/geometry.js';
import { factoryFinishes } from '../../data/palette.js';
import { drawWordmark } from '../shared/wordmark.js';

export function addTank({ helpers, materials }) {
  const { mesh, ball, box, bar, disc, decal } = helpers;
  const { paint, enamel, steel } = materials;
  // The tank swells at the front and draws inward toward the saddle.
  // Right-side studio photograph, scaled by the 1370 mm axle separation.
  // Depth remains an estimate from the three-quarter view.
  const tankSections=[
    [-.170,.763,.764,.006],[-.147,.700,.800,.050],[-.087,.689,.845,.092],
    [-.020,.686,.878,.125],[.082,.685,.902,.150],[.160,.686,.910,.159],
    [.237,.689,.904,.153],[.298,.704,.889,.119],[.337,.737,.850,.065],
    [.350,.797,.799,.004]
  ];
  const crownPath=new T.CatmullRomCurve3(tankSections.map(([x,,top,width])=>new T.Vector3(x,top,width)));
  const basePath=new T.CatmullRomCurve3(tankSections.map(([x,bottom])=>new T.Vector3(x,bottom,0)));
  const tankSurface=(u,v)=>{
    const [x,top,width]=crownPath.at(u);
    const [,bottom]=basePath.at(u);
    const angle=v*2*Math.PI;
    const sine=Math.sin(angle), cosine=Math.cos(angle);
    const height=.5+.5*Math.sign(cosine)*Math.abs(cosine)**.82;
    const knee=.13*Math.exp(-((x-.045)*(x-.045))/.008)*Math.max(0,-cosine);
    const shoulder=1-.11*cosine-.14*Math.max(0,-cosine)**2-knee;
    return [x,bottom+(top-bottom)*height,width*shoulder*Math.sign(sine)*Math.abs(sine)**.78];
  };
  mesh(new T.SurfaceGeometry(64,64,tankSurface,-1),paint,0,0,0);
  const [capX,capY]=tankSurface(.59,0);
  ball(capX,capY+.001,0,.038,.006,.037,steel);
  ball(capX,capY+.007,0,.031,.005,.023,enamel);
  box(capX-.005,capY+.012,0,.018,.002,.003,steel);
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
  mesh(new T.SurfaceGeometry(24,48,(u,v)=>{
    const shoulder = .24 + .12*(1-Math.cos(v*2*Math.PI))*.5;
    const [x,y,z] = tankSurface(u*shoulder,v);
    return [x-.0004,y+(y-.82)*.006,z*1.009];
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
      const angle=side>0?.319-.115*v:.681+.115*v;
      const point=tankSurface(side>0?.34+.48*u:.82-.48*u,angle);
      point[2]+=side*.0019;
      return point;
    };
    const geometry = new T.SurfaceGeometry(25,12,badgeSurface);
    const offset = side>0 ? 0 : .5;
    for (let i=6; i<geometry.data.length; i+=8) geometry.data[i] = offset + geometry.data[i]*.5;
    mesh(geometry,logo,0,0,0);
  }
  return logo;
}
