import { SurfaceGeometry, interpolate } from '../../../renderer/geometry.js';
import { anchors as a } from './anchors.js';
import { cowlSideSeam, screenFoot } from './nose.js';
import { coonsPatch, contourPanel, loft, sectionCurve, shell, turn } from './surfaces.js';

export const bodyFinishes = ['tankPaint','nosePaint','leftFairingPaint','rightFairingPaint','bellyPanPaint','tailPaint','frontFenderPaint'];
const add = (h,geo,mat) => h.mesh(geo,mat,0,0,0);
const panel = (h,mat,side,edge,center,crown=.024,thickness=.004) =>
  add(h,contourPanel(edge,center,crown,side,thickness),mat);

export function addSideFairings(h,m,detail) {
  for (const s of [-1,1]) {
    const paint=s<0?m.leftFairingPaint:m.rightFairingPaint;
    const edge=sectionCurve([[-.116,.641,.159],[.026,.666,.196],[.178,.716,.225],
      [.345,.762,.226],[.502,.791,.208],cowlSideSeam(.48)]);
    const paintAt=(u,v)=>{
      const [x,y,z]=edge(u);
      const vent=Math.sin(Math.PI*u)**1.23;
      return [x+.015*v*vent,y+.035*v*vent,s*(z+.005*v*vent)];
    };
    const upper=sectionCurve([[-.151,.769,.155],[-.053,.828,.172],[.122,.861,.177],
      [.317,.860,.162],[.494,.864,.157],cowlSideSeam(1)]);
    const cap=coonsPatch(u=>paintAt(u,1).map((p,i)=>i===2?p*s:p),upper,
      sectionCurve([edge(0),[-.143,.706,.150],upper(0)]),v=>cowlSideSeam(.48+.52*v),.026);
    add(h,shell((u,v)=>{
      const [x,y,z]=cap(u,v);
      return [x,y,s*z];
    },.004,detail,14,s),paint);

    const base=sectionCurve([[-.076,.419,s>0?.168:.179],[.053,.390,.181],[.211,.367,.180],
      [.346,.350,.153],[.428,.343,.135],[.480,.336,.124]]);
    const face=coonsPatch(base,edge,
      sectionCurve([base(0),[-.081,.500,.178],[-.098,.584,.182],edge(0)]),
      sectionCurve([base(1),[.479,.440,.145],[.500,.559,.171],[.557,.680,.193],cowlSideSeam(0),edge(1)]),.035);
    add(h,shell((u,v)=>{
      const [x,y,z]=face(u,v);
      return [x,y,s*z];
    },.0045,detail,25,s),paint);
    for(const boundary of [0,1]) {
      add(h,new SurfaceGeometry(detail,5,(u,v)=>{
        const [x,y,z]=paintAt(u,boundary);
        return [x-.013*v,y-v*(boundary?.013:-.007),z-s*.037*v];
      },s*(boundary?1:-1)),m.gasket);
    }
    for(const [u,v] of [[.24,.91],[.35,.08],[.70,.10],[.94,.12]]) {
      const shape=v>.8?cap:face;
      const [x,y,z]=shape(u,v);
      h.fixing('screw',[x,y,s*(z+.0007)],[0,0,s],.004,m.ink);
    }
  }
}

export function addBelly(h,m,id) {
  const euro=id==='european';
  for(const s of [-1,1]) {
    const rear=euro&&s>0?-.336:-.395;
    const top=sectionCurve([[rear,.283,.126],[-.188,.374,.153],[-.073,.408,.169],
      [.132,.380,.182],[.335,.355,.157],[.479,.339,.124]]);
    const bottom=sectionCurve([[rear+.025,.209,.112],[-.197,.178,.118],[-.068,.160,.124],
      [.132,.154,.123],[.336,.155,.128],[.481,.155,.128]]);
    const surface=coonsPatch(bottom,top,
      sectionCurve([bottom(0),[rear-.013,.238,.128],top(0)]),
      sectionCurve([bottom(1),[.485,.246,.136],top(1)]),.025);
    const skin=(u,v)=>{
      const [x,y,z]=surface(u,v);
      return [x,y,s*z];
    };
    if(euro&&s>0) {
      const port=u=>.15*Math.sin(Math.PI*u)**.87+.025;
      for(const [from,to] of [[0,.26],[.78,1]]) add(h,shell((u,v)=>skin(from+(to-from)*u,v),.004,14,12,s),m.bellyPanPaint);
      for(const upper of [false,true]) add(h,shell((u,v)=>{
        const edge=.49+(upper?1:-1)*port(u);
        return skin(.26+.52*u,upper?edge+(1-edge)*v:edge*v);
      },.004,26,10,s),m.bellyPanPaint);
    } else add(h,shell(skin,.004,32,18,s),m.bellyPanPaint);
  }
  add(h,shell((u,v)=>[-.31+.79*u,.178-.024*Math.sin(Math.PI*u),(.112+.016*u)*(2*v-1)],.004,24,10),m.bellyPanPaint);
}

export function addWindscreen(h,m,id,detail) {
  const bubble=id==='bubble';
  const screen=(u,v)=>{
    const t=2*u-1, [x,y,z]=screenFoot(t);
    return [x-v*(.227-.043*t*t),y+v*(1.114-.101*t*t-y)
      +(bubble?.037*Math.sin(v*Math.PI*.64)*(1-t*t)**2:0),
      z*(1-.49*v+.08*Math.sin(Math.PI*v))];
  };
  add(h,new SurfaceGeometry(detail,18,screen,-1),id==='smoke'?m.smoke:m.screen);
  for(const edge of [0,1]) {
    h.curve(Array.from({length:8},(_,i)=>screen(edge,i/7)),.0018,m.gasket,16,6);
    const p=screen(edge?.94:.06,.06);
    h.fixing('screw',p,[.72,.69,0],.004,m.machined);
  }
}

const riderSections=[[-.574,.868,.814,.043],[-.518,.846,.802,.109],
  [-.445,.834,.786,.121],[-.355,.830,.788,.094],[-.326,.842,.806,.071],[-.299,.851,.821,.049]];
const seatSection=([x,y,base,w],v)=>{
  const angle=v*turn;
  return [x,base+(y-base)*(1+Math.cos(angle))/2,w*Math.sign(Math.sin(angle))*Math.abs(Math.sin(angle))**.58];
};
const seat=(h,rows,mat,detail)=>add(h,loft(rows,seatSection,detail,32),mat);

export function addRiderSeat(h,m,detail) {
  seat(h,riderSections,m.riderSeat,detail);
  seat(h,riderSections.map(([x,y,base,w])=>[x,base+.008,base-.011,w*.90]),m.ink,22);
  const sections=sectionCurve(riderSections);
  for(const side of [-1,1]) {
    const seam=u=>{
      const p=seatSection(sections(u),side>0?.205:.795);
      p[2]+=side*.0007;
      return p;
    };
    for(let i=0;i<40;i++)
      h.bar(seam((i+.15)/40),seam((i+.68)/40),.00065,m.stitching);
    h.bar([-.520,.797,side*.063],[-.481,.826,side*.082],.008,m.cast);
  }
}

export function addPassengerSeat(h,m,id,detail) {
  if(id==='cowl' || id==='carbon'){
    seat(h,[[-.949,1.008,.988,.030],[-.897,1.019,.985,.064],[-.806,1.013,.957,.102],
      [-.712,.987,.927,.110],[-.675,.945,.924,.079]],id==='cowl'?m.tailPaint:m.carbon,detail);
    return;
  }
  const comfort=id==='comfort'?.012:0;
  const rows=[[-.949,1.009,.986,.035],[-.897,1.016,.983,.068],[-.806,1.004,.964,.091],
    [-.716,.983,.946,.101],[-.677,.965,.936,.079]];
  seat(h,rows.map(([x,y,base,w])=>[x,y+comfort,base,w]),m.passengerSeat,detail);
}

// X, upper deck, undertray, half-width, widest part of section.
const tailSections=[[-.955,1.002,.963,.037,.77],[-.905,1.003,.934,.071,.64],
  [-.837,.993,.898,.094,.61],[-.744,.979,.857,.118,.60],[-.667,.934,.828,.118,.58],
  [-.575,.868,.795,.105,.63],[-.504,.838,.797,.086,.62]];
const tailCurve=sectionCurve(tailSections);
export const tailSide=(u,v,side)=>{
  const [x,y,bottom,w,ridge]=tailCurve(u);
  return [x,bottom+(y-bottom)*v,side*w*(.73+.27*Math.sin(Math.PI*Math.pow(v,ridge)))];
};
export const tailLampSurface=(u,v,side)=>{
  const p=tailSide(.035+.45*u,.12+.24*v,side);
  return [p[0]-.005,p[1]-.003,p[2]+side*.003];
};

export function addTail(h,m) {
  for(const s of [-1,1]) {
    const skin=(u,v)=>tailSide(u,v,s);
    add(h,shell((u,v)=>skin(u,.37+.63*v),.004,34,12,s),m.tailPaint);
    add(h,shell((u,v)=>skin(.49+.51*u,.37*v),.004,22,8,s),m.tailPaint);
    add(h,shell((u,v)=>skin(.49*u,.105*v),.004,22,5,s),m.tailPaint);
    h.bar([-.818,.922,s*.059],[-.539,.810,s*.071],.010,m.cast,.013);
  }
  for(const edge of [0,1]) add(h,shell((u,v)=>{
    const [x,y,z]=tailSide(u,edge,1);
    const t=2*v-1;
    return [x,y+(edge?.003:-.011)*(1-t*t),z*t];
  },.004,34,10,edge?-1:1),m.ink);
  const [tip,top,z]=tailSide(0,1,1);
  add(h,shell((u,v)=>[tip+.006*(2*u-1)**2,top-.040+.038*v,z*(2*u-1)],.005,14,7),m.ink);
  h.box(-.751,.918,0,.057,.029,.112,m.ink);
}

export function addFender(h,m,rear,id,detail) {
  const [cx,cy]=rear?a.rearAxle:a.frontAxle;
  const radius=rear?.339:.317;
  const width=rear?.085:.068;
  const limit=id==='sport'?.73:1;
  add(h,shell((u,v)=>{
    const angle=(rear?.27:-1.14)+u*(rear?1.65:2.28)*limit;
    const w=2*v-1;
    const r=radius-.018*w*w;
    return [cx+r*Math.sin(angle),cy+r*Math.cos(angle),w*width*(.77+.23*Math.sin(Math.PI*u))];
  },.004,detail,18,-1),id==='carbon'?m.carbon:rear?m.ink:m.frontFenderPaint);
  for(const side of [-1,1]){
    const axle=rear?[cx+.161,cy+.063,side*.107]:a.forkAt(.506,side);
    const angle=rear?1.06:-.66;
    const tip=[cx+(radius-.013)*Math.sin(angle),cy+(radius-.013)*Math.cos(angle),side*width*.85];
    h.curve([axle,[tip[0]-.031,tip[1]-.043,side*(width+.009)],tip],.008,rear?m.ink:m.forkFinish,22,8);
    h.fixing('screw',tip,[0,0,side],.004,m.machined);
  }
}
