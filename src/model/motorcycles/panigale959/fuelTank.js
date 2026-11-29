import { CanvasTexture, MeshBasicMaterial, SurfaceGeometry } from '../../../renderer/geometry.js';
import { loft, sectionCurve, smooth, turn } from './surfaces.js';

export const tankSculpt = Object.freeze({
  kneeRecessDepth:.021, kneeRecessLength:.27, kneeRecessHeight:.48,
  kneeRecessFlatness:.68, kneeRecessPosition:-.12, shoulderWidth:.181,
  shoulderRadius:.11, rearTaper:.58, lowerEdgeRadius:.38, tankCrownHeight:1.033
});

// X, crown Y, base Y, shoulder half-width, knee half-width, shoulder height fraction.
const sections = [
  [-.326,.844,.821,.018,.015,.62],[-.307,.856,.803,.069,.045,.63],
  [-.280,.884,.792,.096,.069,.64],[-.251,.916,.790,.109,.081,.66],
  [-.219,.951,.793,.127,.088,.67],[-.183,.982,.794,.146,.103,.68],
  [-.145,1.010,.799,.164,.123,.69],[-.105,1.035,.805,.177,.139,.70],
  [-.060,1.049,.812,.181,.152,.71],[-.015,1.052,.824,.178,.154,.71],
  [.035,1.048,.837,.166,.151,.71],[.092,1.035,.846,.151,.138,.69],
  [.148,1.014,.853,.133,.120,.67],[.193,.987,.859,.114,.103,.64],
  [.218,.957,.874,.088,.083,.62],[.230,.922,.895,.052,.046,.58],
  [.231,.910,.909,.004,.004,.55]
];

const sculpted=sections.map(([x,top,bottom,w,knee,h])=>{
  const taper=smooth((x+.296)/.277);
  return [x,top-.019*taper,bottom,w,knee,h];
});
const profile=sectionCurve(sculpted);
function tankSection([x,top,bottom,shoulder,knee,shoulderY],v){
    const p=tankSculpt;
    const angle=v*turn, h=(1+Math.cos(angle))/2;
    const lateral=Math.sin(angle);
    const shoulderMask=smooth((h-.49)/(shoulderY-.49));
    const width=knee+(shoulder-knee)*shoulderMask;
    const longMask=1-smooth((Math.abs(x-p.kneeRecessPosition)-.038)/(p.kneeRecessLength/2-.038));
    const crossMask=1-smooth((Math.abs(h-p.kneeRecessHeight)-.045)/.17);
    const recess=p.kneeRecessDepth*longMask*crossMask;
    const crown=Math.sign(lateral)*Math.pow(Math.abs(lateral),.96-.26*p.kneeRecessFlatness);
    return [x,bottom+(top-bottom)*h,(width-recess)*crown];
}

export function buildTankSurface(detail) {
  return loft(sculpted,tankSection,detail,Math.max(32,detail));
}

function addWordmark(h,m) {
  if(typeof document==='undefined') return;
  const canvas=document.createElement('canvas');
  canvas.width=512; canvas.height=128;
  const ctx=canvas.getContext('2d');
  if(!ctx) return;
  const mat=new MeshBasicMaterial({color:0xededeb,map:new CanvasTexture(canvas)});
  mat.redraw=()=>{
    const value=mat.color.value.toString(16).padStart(6,'0');
    ctx.clearRect(0,0,512,128);
    ctx.font='italic 800 104px Arial, sans-serif';
    ctx.fillStyle=`#${value}`;
    ctx.fillText('DUCATI',12,108,488);
  };
  mat.redraw();
  m.finishes.logoColor=mat;
  for(const s of [-1,1]) {
    h.mesh(new SurfaceGeometry(22,8,(u,v)=>{
      const section=.61+.30*(s>0?u:1-u);
      const cross=.225-.072*v;
      const point=tankSection(profile(section),s>0?cross:1-cross);
      point[2]+=s*.0012;
      return point;
    },s),mat,0,0,0);
  }
}

export function addFuelTank(h,m,detail) {
  h.mesh(buildTankSurface(detail),m.tankPaint,0,0,0);
  addWordmark(h,m);
  for(const side of [-1,1]){
    const s=side>0?.39:.61;
    const front=tankSection(profile(.78),s), rear=tankSection(profile(.17),s);
    h.bar(front,[.115,.825,side*.083],.015,m.gasket,.011);
    h.bar(rear,[-.265,.798,side*.085],.013,m.gasket);
    h.bar([-.265,.798,side*.085],[-.201,.736,side*.104],.008,m.cast);
    h.fixing('socket',[-.265,.798,side*.085],[0,1,0],.005,m.machined);
  }
  const at=(y,z=0)=>[-.016+y*.105,1.031+y,z];
  h.bar(at(-.004),at(.001),.040,m.gasket);
  h.bar(at(.001),at(.004),.037,m.machined);
  h.bar(at(.004),at(.005),.027,m.cast);
  h.box(-.018,1.037,0,.004,.001,.013,m.ink);
  for(let i=0;i<5;i++){
    const a=i*turn/5;
    h.bar([-.016+.033*Math.cos(a),1.033,.033*Math.sin(a)],
      [-.016+.033*Math.cos(a),1.036,.033*Math.sin(a)],.0021,m.ink);
  }
}
