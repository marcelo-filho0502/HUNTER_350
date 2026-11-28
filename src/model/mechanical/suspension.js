import { metroDimensions } from '../bikeAnchors.js';
import * as T from '../../renderer/geometry.js';

export function finishFork({ helpers, materials, anchors }) {
  const { box, bar, fixing, sideNormal } = helpers;
  const { rubber, enamel, alloy, reflector } = materials;
  const { forkSpacing, forkSeal, forkTop } = anchors;
  for (const z of [-.098,.098]) {
    bar([.447,.844,z],[.507,.886,z*.91],.016,enamel);
    bar([.563,.578,z*.87],[.612,.587,z*.57],.008,enamel);
    fixing('socket',[.566,.577,z*1.02],sideNormal(Math.sign(z)),.006,alloy);
    fixing('flange',[.506,.884,z*.96],sideNormal(Math.sign(z)),.007,alloy);
    for (let i=0;i<9;i++) {
      const y=forkSeal[1]+i*.023;
      const x=T.interpolate(forkSeal,forkTop,(y-forkSeal[1])/(forkTop[1]-forkSeal[1]))[0];
      const width=.031-i*.00045;
      bar([x+.004,y-.009,Math.sign(z)*forkSpacing],[x-.004,y+.009,Math.sign(z)*forkSpacing],width,rubber,width*.83);
    }
    const forkReflector=box(.626,.469,z*.99,.018,.081,.009,enamel);
    forkReflector.rotation.z=.40;
    box(.626,.469,z*1.041,.011,.071,.005,reflector).rotation.z=.40;
  }
}

export function addRearShock({ helpers, materials, anchors }, z) {
  const { mesh, bar, curve, disc, fixing, sideNormal } = helpers;
  const { shockBody, shocks, steel, enamel, alloy } = materials;
  const springBottom=[...anchors.rearShock.lower,z];
  const springTop=[...anchors.rearShock.upper,z];
  const axis=new T.Vector3(...springTop).sub(new T.Vector3(...springBottom)).normalize().array();
  const lateral=[-axis[1],axis[0],0];
  const along=t=>springBottom.map((n,i)=>n+(springTop[i]-n)*t);
  bar(springBottom,along(.74),.021,shockBody);
  bar(along(.59),springTop,.012,steel);
  for (const t of [.13,.83]) bar(along(t-.015),along(t+.015),.038,shockBody);
  const collar = (u,v) => {
    const angle=v*2*Math.PI;
    const radius=.034+.0012*Math.cos(angle*30);
    return along(.070+u*.026).map((value,i)=>
      value+radius*(lateral[i]*Math.cos(angle)+(i===2?Math.sin(angle):0)));
  };
  mesh(new T.SurfaceGeometry(1,90,collar,-1),shockBody,0,0,0);
  const adjuster = (u,v) => {
    const angle = v*2*Math.PI;
    const step = Math.floor(v*6)%6;
    const center = along(.083+u*(.044+step*.003));
    return center.map((value,i)=>value+.034*(lateral[i]*Math.cos(angle)+(i===2?Math.sin(angle):0)));
  };
  mesh(new T.SurfaceGeometry(2,36,adjuster,-1),shockBody,0,0,0);
  const spring=Array.from({length:145},(_,i)=>{
    const t=i/144;
    const angle=t*Math.PI*18;
    return along(.13+.70*t).map((n,j)=>
      n+.035*(lateral[j]*Math.cos(angle)+(j===2?Math.sin(angle):0)));
  });
  curve(spring,.006,shocks,144,8);
  for (const [x,y] of [springTop,springBottom]) {
    disc(x,y,z,.028,.036,enamel);
    fixing('flange',[x,y,z+Math.sign(z)*.017],sideNormal(Math.sign(z)),.011,alloy);
  }
}

export function addForkLeg({ anchors, helpers, materials }, z) {
  const { frontAxle, forkSeal, forkTop } = anchors;
  const { bar } = helpers;
  const { shockBody, steel, enamel, gasket, machined } = materials;
  bar([frontAxle[0],frontAxle[1],z*.85],[...forkSeal,z],.030,shockBody);
  bar([...forkSeal,z],[...forkTop,z],metroDimensions.forkDiameter/2,steel);
  bar([.571,.565,z],[.562,.588,z],.030,enamel,.026);
  bar([.564,.582,z],[.559,.594,z],.025,gasket);
  bar([.622,.410,z*.97],[.606,.450,z*.98],.031,shockBody,.029);
  bar([.421,.918,z],[.417,.929,z],.024,machined);
  bar([.491,.755,z],[.478,.787,z],.029,enamel);
}
