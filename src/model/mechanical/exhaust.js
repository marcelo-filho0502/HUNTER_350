import { BandedGeometry, SurfaceGeometry, interpolate, sub, cross, unit } from '../../renderer/geometry.js';

const line=(a,b)=>t=>interpolate(a,b,t);
const bezier=(a,b,c,d)=>t=>interpolate(
  interpolate(interpolate(a,b,t),interpolate(b,c,t),t),
  interpolate(interpolate(b,c,t),interpolate(c,d,t),t),t
);

function frame(path,t) {
  const tangent=unit(sub(path(Math.min(1,t+.0005)),path(Math.max(0,t-.0005))));
  const lateral=unit(cross([0,1,0],tangent));
  return [unit(cross(tangent,lateral)),lateral];
}

function ringPoint(center,up,side,radius,angle,width=1) {
  return center.map((p,i)=>p+radius*(Math.cos(angle)*up[i]+width*Math.sin(angle)*side[i]));
}

export function addExhaust({mesh,bar,fixing}, {pipe,exhaust,shield,gasket,alloy,machined}, port) {
  const bendStart=[.241,.591,.075], descent=[.295,.423,.146];
  const lowerFront=[.104,.174,.176], lowerRear=[-.134,.174,.176], inlet=[-.244,.215,.181];
  const path=[
    line(port,bendStart),
    bezier(bendStart,[.288,.586,.092],[.324,.500,.134],descent),
    bezier(descent,[.274,.348,.158],[.215,.174,.176],lowerFront),
    line(lowerFront,lowerRear),
    bezier(lowerRear,[-.184,.174,.176],[-.218,.204,.180],inlet)
  ];
  for(const [index,section] of path.entries()){
    const sample=(u,v)=>{
      const [up,side]=frame(section,u);
      return ringPoint(section(u),up,side,.023,v*2*Math.PI);
    };
    mesh(new SurfaceGeometry(index===0||index===3?1:16,24,sample),pipe,0,0,0);
  }
  bar(port,[.224,.593,.069],.030,pipe,.027);
  fixing('flange',[.212,.571,.066],[.88,.17,.44],.006,alloy);
  fixing('flange',[.211,.618,.066],[.88,.17,.44],.006,alloy);

  const end=[-.628,.353,.191];
  const axis=line(inlet,end);
  const [up,side]=frame(axis,.5);
  const rings=[[0,.024],[.075,.035],[.155,.047],[.78,.057],[.923,.056],[.97,.051],[1,.044]];
  const profile=(stations,mat,width=1)=>{
    const geom=new BandedGeometry(stations.length-1,40,(band,u,v)=>{
      const [t,r]=interpolate(stations[band],stations[band+1],u);
      return ringPoint(axis(t),up,side,r,v*2*Math.PI,width);
    });
    mesh(geom,mat,0,0,0);
  };
  profile(rings,exhaust, .90);
  // The outlet lip returns into the body. Its end is recessed along the same axis.
  profile([[.998,.044],[1.013,.041],[1.016,.035],[1.011,.031]],machined,.90);
  profile([[1.011,.031],[1.001,.027],[.92,.025]],pipe,.90);
  profile([[.141,.046],[.151,.048],[.156,.0483],[.165,.0478]],exhaust,.90);
  profile([[.92,.025],[.885,.024],[.885,0]],gasket,.90);
  const screen=(u,v)=>{
    const t=.12+.70*u, arc=.60+1.70*v;
    const taper=Math.sin(Math.PI*u)**.55;
    const a=Math.PI/2+(arc-Math.PI/2)*(.32+.68*taper);
    return ringPoint(axis(t),up,side,.050+.009*t+.005*taper,a,.98);
  };
  mesh(new SurfaceGeometry(20,18,screen),shield,0,0,0);
  for(const t of [.22,.73]){
    const outside=screen(t,.52);
    const inside=ringPoint(axis(.12+.70*t),up,side,.040,Math.PI/2,.90);
    bar(inside,outside,.006,gasket);
    fixing('socket',outside,side,.0044);
  }
  const tab=axis(.62), support=[-.388,.474,.136];
  bar(tab,support,.011,pipe,.013);
  fixing('flange',[support[0],support[1],support[2]+.010],[.08,.10,1],.007,alloy);
}
