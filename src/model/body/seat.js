import * as T from '../../renderer/geometry.js';
import { bikeAnchors, metroDimensions } from '../bikeAnchors.js';

export const seatForm = {
  riderSeatThickness: .090,
  passengerSeatThickness: .113,
  frontSeatThickness: .073,
  seatSidewallHeight: .62,
  seatCrownRadius: .040,
  seatBaseThickness: .010,
  passengerRise: .062,
  seatWidth: .274
};

function createSaddle(form) {
  const [noseX,noseY]=bikeAnchors.tankSeatJunction;
  const ride=metroDimensions.riderSeatHeight;
  const rise=form.passengerRise;
  const width=form.seatWidth/2;
  // X, unloaded crown height, foam thickness, and section half-width.
  const stations=[
    [-.803,.810,0,0],[-.790,.825,.054,width*.38],
    [-.754,ride+rise*.83,form.passengerSeatThickness*.70,width*.70],
    [-.681,ride+rise*.98,form.passengerSeatThickness*.92,width*.91],
    [-.594,ride+rise,form.passengerSeatThickness,width],
    [-.503,ride+rise*.73,form.passengerSeatThickness*.95,width],
    [-.427,ride+rise*.33,form.riderSeatThickness*1.06,width*.98],
    [-.351,ride+.004,form.riderSeatThickness,width*.91],
    [-.298,ride,form.riderSeatThickness*.96,width*.84],
    [-.233,ride+.003,form.frontSeatThickness*1.16,width*.70],
    [noseX-.016,.796,form.frontSeatThickness,width*.56],
    [noseX+.010,.792,form.frontSeatThickness*.67,width*.40],
    [noseX+.025,noseY,0,0]
  ];
  const profiles=Array.from({length:9},(_,i)=>new T.CatmullRomCurve3(stations.map(([x,top,depth,w])=>{
    const radius=Math.min(form.seatCrownRadius,w*.46,depth*.50);
    const section=[
      [top,0],[top-radius*.10,w*.46],[top-radius*.36,w-radius*.45],
      [top-radius*.84,w*.98],[top-depth*.55,w],
      [top-depth*(.58+.56*form.seatSidewallHeight),w*.90],
      [top-depth,w*.73],[top-depth,w*.47],[top-depth,0]
    ];
    return new T.Vector3(x,...section[i]);
  })));
  const profileEnd=profiles.length-1;
  return (u,v)=>{
    const side=v<=.5?1:-1;
    const t=(side>0?v:1-v)*2*profileEnd;
    const i=Math.min(profileEnd-1,Math.floor(t)), f=t-i;
    const b=profiles[i].at(u),c=profiles[i+1].at(u);
    const a=i===0?[...c.slice(0,2),-c[2]]:profiles[i-1].at(u);
    const d=i+1===profileEnd?[...b.slice(0,2),-b[2]]:profiles[i+2].at(u);
    const [x,y,z]=b.map((n,j)=>n+.5*f*(c[j]-a[j]+f*(2*a[j]-5*n+4*c[j]-d[j]
      +f*(3*(n-c[j])+d[j]-a[j]))));
    return [x,y,z*side];
  };
}

export const saddleSurface=createSaddle(seatForm);

export function addSeat({ helpers, materials }) {
  const { mesh, curve }=helpers;
  const { seat, enamel, stitching }=materials;
  mesh(new T.SurfaceGeometry(76,64,saddleSurface,-1),seat,0,0,0);

  // The molded pan closes beneath the upholstered return.
  const base=(u,v)=>{
    const [x,y,z]=saddleSurface(.025+.95*u,.30+.40*v);
    return [x,y-seatForm.seatBaseThickness*Math.sin(Math.PI*u)**.5*Math.sin(Math.PI*v),z*.95];
  };
  mesh(new T.SurfaceGeometry(48,20,base,-1),enamel,0,0,0);

  const perimeter=Array.from({length:73},(_,i)=>{
    const side=i<=36?1:-1;
    const t=(i<=36?i:72-i)/36;
    const [x,y,z]=saddleSurface(t,side>0?.300:.700);
    return [x,y,z+side*.00024*Math.sin(Math.PI*t)];
  });
  curve(perimeter,.00064,stitching,80,5);
  for (const section of [.57,.625,.68,.735,.79,.845]) {
    const points=Array.from({length:23},(_,i)=>{
      const [x,y,z]=saddleSurface(section,(.86+i*.28/22)%1);
      return [x,y+.00038,z];
    });
    curve(points,.00054,stitching,23,5);
  }
}
