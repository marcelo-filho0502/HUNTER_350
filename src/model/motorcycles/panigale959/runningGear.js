import { SurfaceGeometry, cross, interpolate, sub, unit } from '../../../renderer/geometry.js';
import { addBrakeRotor } from '../../mechanical/brakeRotor.js';
import { anchors as a, dimensions as d } from './anchors.js';
import { contourPanel, revolve, sectionCurve, turn } from './surfaces.js';

const add = (h,g,m) => h.mesh(g,m,0,0,0);
const panel = (h,m,s,outline,center,crown=.011,depth=.018) =>
  add(h,contourPanel(outline,center,crown,s,depth),m);
const sides = [-1,1];

export function addTires(h,m,detail) {
  for(const rear of [false,true]) {
    const [x,y]=rear?a.rearAxle:a.frontAxle;
    const width=(rear?d.rearTireWidth:d.frontTireWidth)/2;
    const height=y-d.rimDiameter/2;
    const half=rear?[[1,0],[.977,.27],[.901,.53],[.761,.79],[.52,1],[.21,.95],[.015,.77]]
      :[[1,0],[.962,.31],[.85,.62],[.69,.84],[.43,1],[.20,.94],[.015,.73]];
    const profile=sectionCurve([...half.slice(1).reverse().map(([r,z])=>[r,-z]),...half]);
    add(h,new SurfaceGeometry(detail*2,36,(u,v)=>{
      const [r,z]=profile(v);
      const a=u*turn;
      const tread=Math.cos(turn*(u*(rear?24:20)+Math.sign(z)*(.18+.75*z*z)));
      const groove=Math.max(0,(tread-.78)/.22)*.0018*(1-z*z)*Math.min(1,9*Math.abs(z))*r**4;
      const radius=d.rimDiameter/2+height*r-groove;
      return [x+radius*Math.cos(a),y+radius*Math.sin(a),width*z];
    }),m.tire);
  }
}

export function addWheels(h,m,id,detail) {
  const spokes=id==='forged'?5:10;
  for(const rear of [false,true]) {
    const [x,y]=rear?a.rearAxle:a.frontAxle;
    const w=(rear?d.rearRimWidth:d.frontRimWidth)/2;
    const metal=rear?m.rearRim:m.frontRim;
    const edge=.225;
    add(h,revolve(x,y,[[.194,-w+.009],[.205,-w],[edge-.003,-w],[edge,-w+.003],[edge,-w+.009],
      [.216,-w+.013],[.212,-w+.017],[.212,w-.017],[.216,w-.013],[edge,w-.009],
      [edge,w-.003],[edge-.003,w],[.205,w],[.194,w-.009],[.194,-w+.009]],detail*2),metal);
    h.disc(x,y,0,rear?.069:.050,rear?.151:.116,metal);
    h.disc(x,y,0,.017,rear?.224:.227,m.machined);
    for(let i=0;i<spokes;i++){
      const base=i*turn/spokes;
      add(h,new SurfaceGeometry(12,12,(u,v)=>{
        const r=(rear?.059:.040)+.166*u;
        const angle=base+.14*u*u;
        const width=(id==='forged'?.026:.015)*(.50+.50*(1-u)**2);
        const offset=width*Math.cos(v*turn);
        const z=(rear?.043:.034)*Math.sin(v*turn)*(1-.49*u);
        return [x+r*Math.cos(angle)-offset*Math.sin(angle),y+r*Math.sin(angle)+offset*Math.cos(angle),z];
      },-1),metal);
    }
  }
}

export function addBrakes(h,m) {
  for(const [rear,side] of [[false,-1],[false,1],[true,1]]) {
    const [x,y]=rear?a.rearAxle:a.frontAxle;
    const outer=(rear?d.rearRotor:d.frontRotor)/2;
    const inner=outer-(rear?.029:.038), z=side*(rear?.093:.065);
    const polar=(r,t,z)=>[x+r*Math.cos(t),y+r*Math.sin(t),z];
    addBrakeRotor(h.mesh,m.brakeSteel,polar,inner,outer,z,rear);
    const carrier=rear?.060:.070;
    h.disc(x,y,z,carrier,.004,m.cast);
    for(let i=0;i<6;i++){
      const t=i*turn/6;
      h.bar(polar(carrier-.010,t,z),polar(inner+.004,t+.12,z),.008,m.cast,.012);
      const [ax,ay]=polar(inner+.003,t+.12,z);
      h.disc(ax,ay,z,.006,.009,m.machined);
    }
    const [px,py]=polar(outer-.008,rear?.61:2.72,z);
    panel(h,rear?m.rearCaliper:m.frontCaliper,side,
      [[px-.031,py-.022,Math.abs(z)+.011],[px-.018,py+.035,Math.abs(z)+.017],
      [px+.019,py+.040,Math.abs(z)+.017],[px+.030,py+.018,Math.abs(z)+.020],
      [px+.021,py-.028,Math.abs(z)+.016],[px-.008,py-.036,Math.abs(z)+.010]],
      [px,py,Math.abs(z)+.017],.009,.036);
    for (const dy of [-.019,.019]) {
      h.disc(px-.004,py+dy,z+side*.024,.008,.010,m.cast);
      h.fixing('socket',[px-.004,py+dy,z+side*.030],[0,0,side],.004,m.machined);
    }
    const hub=rear?[x+.068,y+.039,.110]:a.forkAt(.378,side);
    h.bar([px+.017,py+.006,z],[hub[0],hub[1],hub[2]],.013,m.cast,.016);
    h.bar([px-.019,py-.008,z-side*.006],[px+.014,py+.018,z-side*.006],.006,m.gasket);
    if(side>0) {
      h.ring(x,y,z-side*.008,outer*.71,.004,m.cast);
      for(let tooth=0;tooth<36;tooth++){
        const t=tooth*turn/36;
        h.bar(polar(outer*.688,t,z-side*.008),polar(outer*.748,t,z-side*.008),.0021,m.machined);
      }
    }
  }
}

export function addSuspension(h,m) {
  for(const side of sides) {
    const p=y=>a.forkAt(y,side);
    h.bar(p(.308),p(.390),.029,m.cast,.027);
    h.bar(p(.370),p(.666),d.forkStanchion/2,m.machined);
    h.bar(p(.632),p(.650),.029,m.gasket);
    h.bar(p(.650),p(.951),.028,m.forkFinish,.026);
    h.bar(p(.947),p(.958),.027,m.machined,.023);
    h.curve([[p(.37)[0]-.019,.37,side*.089],[p(.58)[0]-.032,.58,side*.103],
      [p(.78)[0]+.031,.78,side*.104],[p(.91)[0]-.021,.91,side*.139]],.0035,m.gasket);
  }
  h.disc(...a.frontAxle,.017,.214,m.machined);
  for(const [,y] of [a.upperTripleClamp,a.lowerTripleClamp]) {
    h.bar(a.forkAt(y,-1),a.forkAt(y,1),.024,m.cast);
    for(const side of sides) {
      const end=a.forkAt(y,side);
      h.fixing('socket',[end[0]+.023,y,side*.089],[1,0,0],.006,m.machined);
    }
  }
  h.bar([.382,.902,-.077],[.441,.904,.068],.011,m.cast);
  h.bar([.441,.904,.068],[.458,.905,.105],.0055,m.machined);
  h.bar(a.lowerTripleClamp,a.upperTripleClamp,.023,m.machined);
  const lower=a.shockMountLower, upper=a.shockMountUpper;
  const axis=unit(sub(upper,lower));
  const lateral=unit(cross(axis,[0,0,1])), binormal=cross(axis,lateral);
  const line=t=>interpolate(lower,upper,t);
  const coil=u=>{
    const angle=u*turn*7.5;
    return line(.13+.73*u).map((p,i)=>p+.029*(lateral[i]*Math.cos(angle)+binormal[i]*Math.sin(angle)));
  };
  add(h,new SurfaceGeometry(108,10,(u,v)=>{
    const center=coil(u);
    const tangent=unit(sub(coil(Math.min(1,u+.0001)),coil(Math.max(0,u-.0001))));
    const radial=unit(sub(center,line(.13+.73*u)));
    const along=cross(radial,tangent);
    return center.map((p,i)=>p+.0047*(radial[i]*Math.cos(v*turn)+along[i]*Math.sin(v*turn)));
  }),m.shockSpring);
  h.bar(lower,line(.64),.009,m.machined);
  h.bar(line(.44),upper,.016,m.shockBody);
  for(const t of [.12,.87]) h.bar(line(t-.015),line(t+.015),.033,m.machined);
  for(const [x,y,z] of [lower,upper]) h.disc(x,y,z,.017,.027,m.cast);
  for(const [point,end] of [[lower,[-.462,.427,-.118]],[upper,[-.246,.648,-.077]]])
    h.bar(point,end,.014,m.cast,.017);
  const offset=(t,z)=>line(t).map((p,i)=>p-(i===2?z:0));
  h.bar(offset(.55,.034),offset(.91,.034),.019,m.forkFinish);
  h.bar(offset(.82,.034),line(.82),.012,m.shockBody);
}

export function addSwingarm(h,m) {
  const [x,y]=a.swingarmPivot, [ax,ay]=a.rearAxle;
  for (const s of sides) {
    const offset=s<0?.016:0;
    panel(h,m.swingarmFinish,s,[[ax-.037,ay+.025,.091+offset],[ax+.073,ay+.072,.118+offset],
      [x-.128,y+.008,.128],[x-.046,y+.051,.127],[x+.021,y+.037,.111],[x+.032,y-.044,.112],
      [x-.159,y-.070,.119],[ax+.056,ay-.024,.103+offset],[ax-.037,ay-.031,.092+offset]],
      [-.475,.405,.118+offset],.017,.046);
    h.disc(ax,ay,s*(.104+offset),.029,.013,m.machined);
    h.disc(x,y,s*.133,.031,.018,m.cast);
  }
  h.bar([x-.046,y-.012,-.112],[x-.046,y-.012,.112],.031,m.swingarmFinish);
}

// Parameterized by distance along the external tangents and pitch circles.
export function chainPath(rear,front,rearRadius,frontRadius) {
  const [dx,dy]=sub(front,rear);
  const distance=Math.hypot(dx,dy);
  const axis=Math.atan2(dy,dx), skew=Math.acos((rearRadius-frontRadius)/distance);
  const top=axis+skew, bottom=axis-skew;
  const tangent=Math.sqrt(distance**2-(rearRadius-frontRadius)**2);
  const rearArc=(turn-2*skew)*rearRadius, frontArc=2*skew*frontRadius;
  const length=rearArc+frontArc+2*tangent;
  const point=(p,r,t)=>[p[0]+r*Math.cos(t),p[1]+r*Math.sin(t),p[2]];
  const rearTop=point(rear,rearRadius,top), rearBottom=point(rear,rearRadius,bottom);
  const frontTop=point(front,frontRadius,top), frontBottom=point(front,frontRadius,bottom);
  return {length,segments:[rearArc,tangent,frontArc,tangent],at(fraction) {
    let s=((fraction%1+1)%1)*length;
    if(s<rearArc) return point(rear,rearRadius,top+s/rearRadius);
    s-=rearArc;
    if(s<tangent) return interpolate(rearBottom,frontBottom,s/tangent);
    s-=tangent;
    if(s<frontArc) return point(front,frontRadius,bottom+s/frontRadius);
    return interpolate(frontTop,rearTop,(s-frontArc)/tangent);
  }};
}

export function addChain(h,m) {
  const [ax,ay]=a.rearAxle, z=-.122;
  const front=[-.212,.451,z], rear=[ax,ay,z];
  const pitch=.015875;
  const radius=teeth=>pitch/(2*Math.sin(Math.PI/teeth));
  const rearRadius=radius(d.rearSprocketTeeth), frontRadius=radius(d.countershaftTeeth);
  const path=chainPath(rear,front,rearRadius,frontRadius);
  for(const [center,r,teeth] of [[rear,rearRadius,d.rearSprocketTeeth],[front,frontRadius,d.countershaftTeeth]]) {
    const [x,y]=center;
    h.disc(...center,r-.008,.008,m.cast);
    for(let i=0;i<teeth;i++){
      const t=i*turn/teeth;
      const polar=r=>[x+r*Math.cos(t),y+r*Math.sin(t),z];
      h.bar(polar(r-.010),polar(r+.001),.0048,m.machined,.0027);
    }
  }
  const links=2*Math.round(path.length/pitch/2);
  for(let i=0;i<links;i++){
    const p=path.at(i/links), q=path.at((i+1)/links);
    const width=i%2?.0046:.0072;
    for(const side of sides) h.bar([p[0],p[1],z+side*width],[q[0],q[1],z+side*width],.0040,m.chainFinish,.0035);
    h.disc(p[0],p[1],z,.0036,.016,m.machined);
  }
  h.curve([path.at(.87),[-.449,.508,-.122],[-.611,.457,-.122],[-.675,.450,-.122]],.010,m.ink,26,8);
}
