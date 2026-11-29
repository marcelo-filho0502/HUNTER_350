import { SurfaceGeometry, cross, interpolate, sub, unit } from '../../../renderer/geometry.js';
import { anchors as a } from './anchors.js';
import { contourPanel, loft, shell, turn } from './surfaces.js';

const panel = (h,mat,side,edge,center,crown,thickness) =>
  h.mesh(contourPanel(edge,center,crown,side,thickness),mat,0,0,0);

export function addPowertrain(h,m) {
  const [cx,cy]=a.engineCenter;
  const caseOutline=[[-.194,.487,.122],[-.152,.575,.134],[-.012,.593,.133],[.120,.541,.130],
    [.162,.424,.120],[.107,.303,.111],[-.100,.305,.121],[-.202,.367,.114]];
  for(const s of [-1,1]) {
    panel(h,m.cast,s,caseOutline,[cx,cy,.129],.045,.134);
    const cr=s>0?.113:.085, x=cx+(s>0?-.035:.028), y=cy+(s>0?-.017:.012);
    const cover=Array.from({length:12},(_,i)=>{
      const t=i*turn/12;
      const wobble=1+.040*Math.cos(3*t)+.027*Math.sin(5*t);
      return [x+cr*wobble*Math.cos(t),y+cr*wobble*Math.sin(t),.188];
    });
    panel(h,m.gasket,s,cover.map(([a,b])=>[a,b,.174]),[x,y,.174],.003,.012);
    panel(h,m.engineCover,s,cover,[x,y,.198],.006,.020);
    for(let i=0;i<9;i++){
      const t=i*turn/9;
      const point=[x+(cr-.005)*Math.cos(t),y+(cr-.005)*Math.sin(t),s*.192];
      h.disc(...point,.008,.010,m.cast);
      h.fixing('flange',[point[0],point[1],s*.196],[0,0,s],.0045,m.machined);
      h.bar([x+.80*cr*Math.cos(t),y+.80*cr*Math.sin(t),s*.197],point,.004,m.engineCover);
    }
    h.disc(x+.104,y+.034,s*.137,.034,.035,m.cast);
    h.disc(x+.104,y+.034,s*.153,.022,.015,m.machined);
    h.bar([x+.062,y-.086,s*.126],[x+.127,y-.091,s*.129],.018,m.cast);
    const [hx,hy]=a.steeringHead;
    panel(h,m.cast,s,[[hx+.048,hy+.025,.054],[hx-.012,hy+.100,.064],[.245,.928,.079],
      [.091,.862,.113],[-.051,.780,.136],[-.194,.759,.142],[-.194,.702,.132],
      [.025,.681,.116],[.255,.745,.095]],[.182,.805,.098],.020,.071);
    h.bar([-.169,.715,s*.102],[-.716,.914,s*.084],.029,m.swingarmFinish,.019);
    h.bar([-.265,.591,s*.113],[-.716,.914,s*.084],.020,m.ink,.015);
    const [px,py,pz]=a.footpegMounts[s>0?1:0];
    panel(h,m.rearsetsFinish,s,[[px+.076,py+.056,.165],[px-.015,py+.013,.204],
      [px-.065,py-.036,.204],[px-.093,py-.022,.179],[px-.038,py+.095,.147]],
      [px-.025,py+.040,.187],.009,.022);
    h.bar([px,py,s*.170],[px,py,s*(pz+.065)],.013,m.rearsetsFinish,.010);
    for(let i=0;i<6;i++) h.bar([px,py,s*(pz+.012+i*.008)],[px,py,s*(pz+.015+i*.008)],.013,m.machined);
    h.bar([-.550,.760,s*.086],[-.469,.621,s*.183],.014,m.rearsetsFinish);
    h.bar([-.642,.782,s*.093],[-.469,.621,s*.183],.011,m.rearsetsFinish);
    h.bar([-.468,.619,s*.171],[-.468,.619,s*.224],.008,m.machined);
  }
  const direction=[.966,.259,0];
  const upright=[-direction[1],direction[0],0];
  for(const [origin,axis] of [[[.018,.458,0],direction],[[-.073,.496,0],upright]]) {
    const across=[-axis[1],axis[0],0];
    const position=(depth,height,width)=>origin.map((p,i)=>p+depth*axis[i]+height*across[i]+(i===2?width:0));
    const casting=(rows,mat)=>h.mesh(loft(rows,([x,w,height],v)=>{
      const angle=v*turn, round=n=>Math.sign(n)*Math.abs(n)**.45;
      return position(x,height*round(Math.cos(angle)),w*round(Math.sin(angle)));
    },18,30,axis),mat,0,0,0);
    casting([[-.035,.090,.061],[.012,.101,.068],[.092,.095,.064],[.119,.083,.058]],m.cast);
    casting([[.111,.084,.057],[.121,.104,.074],[.155,.108,.072],[.173,.095,.062]],m.cast);
    casting([[.167,.098,.060],[.179,.099,.061],[.196,.086,.052]],m.ink);
    for(const side of [-1,1]) {
      for(const height of [-.046,.045]) {
        const mount=position(.180,height,side*.090);
        h.disc(...mount,.008,.016,m.cast);
        h.fixing('flange',mount,[0,0,side],.005,m.machined);
      }
      for(const height of [-.042,-.013,.018,.045])
        h.bar(position(.016,height,side*.097),position(.113,height*.85,side*.093),.0046,m.cast);
    }
  }
  h.bar([-.138,.409,-.079],[.004,.415,-.113],.022,m.cast);
  h.bar([-.109,.345,0],[.095,.346,0],.048,m.engineCover);
  // The rear-facing header flanges, radiator stays and subframe tabs share
  // their endpoints with the castings visible in mechanical inspection.
  h.bar([.173,.481,.015],a.exhaustPorts[0],.032,m.cast);
  h.bar([-.136,.696,.042],a.exhaustPorts[1],.030,m.cast);
  for(const side of [-1,1]){
    h.bar([.367,.666,side*.141],[.319,.775,side*.085],.012,m.cast);
    h.bar([.363,.422,side*.140],[.142,.496,side*.109],.010,m.cast);
    h.bar([.364,.255,side*.116],[.221,.332,side*.119],.009,m.cast);
    const mount=a.footpegMounts[side>0?1:0];
    const toe=[mount[0]+.125,mount[1]-.049,side*.222];
    h.curve([[mount[0]+.018,mount[1]+.006,side*.204],[mount[0]+.064,mount[1]-.046,side*.211],toe],.008,m.rearsetsFinish,18,8);
    h.bar(toe,[toe[0],toe[1],side*.252],.009,m.grips);
    h.bar([mount[0]+.039,mount[1]-.025,side*.198],[mount[0]+.116,mount[1]+.071,side*.159],.004,m.machined);
  }
  const stand=[-.173,.335,-.136], tip=[-.449,.291,-.146];
  h.curve([stand,[-.224,.265,-.153],[-.335,.284,-.152],tip],.011,m.ink,22,9);
  h.disc(...stand,.017,.024,m.cast);
  h.bar(tip,[-.469,.290,-.150],.013,m.ink,.019);
  h.bar([-.182,.314,-.143],[-.222,.281,-.156],.005,m.machined);
  h.box(.237,.800,0,.164,.116,.174,m.ink);
  h.box(.203,.853,0,.133,.021,.167,m.gasket);
  for(const side of [-1,1]) {
    h.curve([[.532,.857,side*.122],[.424,.857,side*.098],[.276,.848,side*.065]],.023,m.ink,30,10);
    h.bar([.188,.777,side*.055],[.112,.696,side*.053],.026,m.cast);
  }
  h.box(-.394,.792,0,.158,.042,.112,m.ink);
  h.box(-.393,.816,-.005,.101,.025,.080,m.cast);
  h.cable([[-.394,.814,-.042],[-.264,.791,-.083],[-.126,.721,-.113],[-.082,.600,-.109]],.004,m.cast);
  h.cable([[-.381,.807,.040],[-.225,.795,.101],[.027,.817,.102],[.373,.876,.086]],.0045,m.cast);
  addRadiator(h,m);
}

function addRadiator(h,m) {
  const [x,y,z]=a.radiatorMounts[1];
  const face=(u,v)=>[x+.069*(1-u*u)+.076*v,y+.30*(v-.5),u*z];
  h.mesh(shell((u,v)=>face(u*2-1,v),.027,26,20,-1),m.radiator,0,0,0);
  for(let i=0;i<30;i++){
    const v=i/29;
    h.curve([face(-1,v),face(-.5,v),face(0,v),face(.5,v),face(1,v)],.0015,m.brakeSteel,14,5);
  }
  for(const s of [-1,1]) {
    const fan=[x+.006,y+.051,s*.077];
    const at=(r,t)=>[fan[0],fan[1]+r*Math.cos(t),fan[2]+r*Math.sin(t)];
    h.bar(fan,[fan[0]+.018,fan[1],fan[2]],.017,m.cast);
    h.curve(Array.from({length:33},(_,i)=>at(.059,i*turn/32)),.004,m.ink,34,6);
    for(let i=0;i<7;i++){
      h.mesh(new SurfaceGeometry(5,4,(u,v)=>at(.013+.043*u,(i/7+.10*u+.085*v)*turn)),m.ink,0,0,0);
    }
    h.bar(face(s,0),face(s,1),.015,m.cast);
    h.curve([face(s,.81),[x-.078,y+.074,s*.124],[.165,.586,s*.136],[.113,.533,s*.115]],.011,m.gasket);
  }
  h.box(.262,.477,-.117,.050,.075,.063,m.coolantTank);
  h.bar([.262,.513,-.117],[.262,.523,-.117],.017,m.ink);
  h.cable([[.262,.493,-.135],[.294,.522,-.148],[.359,.551,-.147]],.005,m.machined);
  const lowFace=(u,v)=>[.361+.028*(1-(2*u-1)**2),.218+.170*v,.116*(2*u-1)];
  h.mesh(shell(lowFace,.020,20,14,-1),m.radiator,0,0,0);
  for(let i=1;i<17;i++) h.curve([lowFace(0,i/17),lowFace(.5,i/17),lowFace(1,i/17)],.0013,m.cast,12,5);
  h.cable([lowFace(1,.86),[.304,.375,.114],[.225,.393,.136],[.167,.411,.135]],.009,m.machined);
}

function muffler(h,m,from,to,radius,finish=m.exhaustFinish) {
  const axis=unit(sub(to,from)), side=unit(cross(axis,[0,0,1])), up=cross(side,axis);
  const profile=[[0,.58],[.065,.69],[.16,.96],[.24,1],[.76,1],[.91,.94],[.98,.86],[1,.79],[1,.68],[.80,.63]];
  const section=angle=>Math.sign(angle)*Math.abs(angle)**.84;
  for(let i=0;i<profile.length-1;i++){
    h.mesh(new SurfaceGeometry(1,34,(u,v)=>{
      const [t,r]=interpolate(profile[i],profile[i+1],u);
      return interpolate(from,to,t).map((x,j)=>x+r*radius*(side[j]*section(Math.cos(v*turn))*.86+up[j]*section(Math.sin(v*turn))));
    }),i===8?m.ink:i===7||i===6||i<2?m.machined:finish,0,0,0);
  }
  const cap=interpolate(from,to,.80);
  h.bar(cap,interpolate(from,to,.805),radius*.64,m.ink);
}

export function addExhaust(h,m,id) {
  const [front,rear]=a.exhaustPorts;
  h.curve([front,[.263,.365,.041],[.262,.263,.119],[.108,.220,.148],[-.16,.228,.156],[-.345,.268,.133]],.023,m.exhaustPipe);
  h.curve([rear,[-.312,.679,.041],[-.385,.591,.067],[-.352,.397,.100],[-.345,.268,.133]],.021,m.exhaustPipe);
  const p=[-.344,.270,.133];
  for(const port of [front,rear]) h.disc(...port,.031,.020,m.cast);
  h.bar([-.164,.222,.134],p,.038,m.exhaustPipe,.035);
  if(id==='european'||id==='titanium') {
    for(const [x,y,z] of a.exhaustMounts) {
      const start=[x+.112,y-.095,z-.012], end=[x-.222,y+.083,z+.015];
      h.curve([p,[-.387,y-.139,.175],start],.030,m.exhaustPipe);
      muffler(h,m,start,end,.071,id==='titanium'?m.titaniumExhaust:m.exhaustFinish);
      const joint=[x-.018,y+.023,z-.030];
      h.bar([-.565,.826,.084],joint,.009,m.cast);
      h.bar([-.455,.629,.185],joint,.008,m.cast);
      h.disc(...joint,.013,.010,m.ink);
      h.fixing('hex',joint,[0,0,1],.006,m.machined);
    }
  } else {
    h.bar([.127,.227,0],[-.337,.234,0],.062,m.exhaustFinish,.067);
    for(const s of [-1,1]) muffler(h,m,[-.195,.233,s*.047],[-.400,.245,s*.144],.047);
  }
}
