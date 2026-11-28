import * as T from '../../renderer/geometry.js';

export function addInstruments({ helpers, materials }) {
  const { mesh, box, bar, ring, decal } = helpers;
  const { enamel, alloy, machined, mirrorGlass, lensShell, red } = materials;
  const lampRim=(x,y,z,radius,thickness,mat)=>
    ring(x,y,z,radius,thickness,mat).rotation.y=Math.PI/2;
  bar([.464,.805,.07],[.502,.805,.07],.028,enamel);
  lampRim(.505,.805,.07,.019,.002,machined);
  bar([.466,.813,.066],[.475,.851,.078],.006,enamel);
  const gaugeFace=decal(.111,.111,(ink,w,h)=>{
    ink.translate(w/2,h/2);
    ink.fillStyle='#202326';
    ink.beginPath();ink.arc(0,0,w*.48,0,Math.PI*2);ink.fill();
    ink.strokeStyle='#d9dedf';ink.lineWidth=5;
    for(let i=0;i<=24;i++){
      const a=Math.PI*(.78+i*1.44/24);
      ink.beginPath();
      ink.moveTo(Math.cos(a)*w*.407,Math.sin(a)*w*.407);
      ink.lineTo(Math.cos(a)*w*(i%4===0?.35:.38),Math.sin(a)*w*(i%4===0?.35:.38));
      ink.stroke();
    }
    ink.fillStyle='#c1cabd';ink.fillRect(-w*.17,h*.08,w*.34,h*.16);
    ink.fillStyle='#323b34';ink.font='bold 54px monospace';ink.textAlign='center';ink.fillText('350',0,h*.207);
    ink.fillStyle='#d9dedf';
    ink.font='23px sans-serif';
    ink.textAlign='center';
    for(let i=0;i<=6;i++){
      const a=Math.PI*(.78+i*.24);
      ink.fillText(String(20*i),Math.cos(a)*w*.305,Math.sin(a)*w*.305+h*.015);
    }
    ink.font='18px sans-serif';
    ink.fillText('km/h',0,-h*.09);
  });
  const face = [.401,.974,-.033];
  const axis = [-Math.cos(1.04),Math.sin(1.04),0];
  const center = offset => face.map((v,i)=>v+axis[i]*offset);
  bar([.434,.917,-.033],center(-.009),.050,enamel,.058);
  bar(center(-.009),center(-.002),.059,enamel,.057);
  mesh(new T.BandedGeometry(3,40,(band,u,v)=>{
    const rings=[[.059,-.004],[.057,.008],[.0535,.008],[.053,.002]];
    const [r,lift]=T.interpolate(rings[band],rings[band+1],u);
    const a=v*Math.PI*2, up=r*Math.sin(a);
    return [face[0]+axis[0]*lift+axis[1]*up,face[1]+axis[1]*lift-axis[0]*up,
      face[2]+r*Math.cos(a)];
  },-1),machined,0,0,0);
  // The cover floats above the dial and pointer inside the raised bezel.
  mesh(new T.SurfaceGeometry(7,40,(u,v)=>{
    const a=v*2*Math.PI, radial=.053*u, lift=.010-.003*u*u;
    const up=radial*Math.sin(a);
    return [face[0]+axis[0]*lift+axis[1]*up,face[1]+axis[1]*lift-axis[0]*up,
      face[2]+radial*Math.cos(a)];
  }),lensShell,0,0,0);
  const pointer=center(.0035);
  const zero=[pointer[0]-.016,pointer[1]-.010,pointer[2]-.032];
  bar(pointer,zero,.0016,red,.0005);
  bar(center(.001),center(.0055),.004,enamel);
  bar([.414,.942,.066],[.39,.977,.066],.031,enamel);
  bar([.391,.976,.066],[.386,.984,.066],.027,mirrorGlass);
  const navigation=decal(.047,.047,(ink,w,h)=>{
    ink.fillStyle='#172528';
    ink.beginPath();ink.arc(w/2,h/2,w*.47,0,2*Math.PI);ink.fill();
    ink.fillStyle='#d8e6db';
    ink.beginPath();
    ink.moveTo(w*.5,h*.24);ink.lineTo(w*.69,h*.53);ink.lineTo(w*.56,h*.49);
    ink.lineTo(w*.56,h*.73);ink.lineTo(w*.44,h*.73);ink.lineTo(w*.44,h*.49);
    ink.lineTo(w*.31,h*.53);ink.closePath();ink.fill();
  });
  const navDisplay=mesh(new T.PlaneGeometry(.047,.047),navigation,.384,.986,.066);
  navDisplay.rotation.y=-Math.PI/2;
  navDisplay.rotation.z=-.98;
  bar([.423,.942,.027],[.418,.968,.027],.014,enamel);
  bar([.418,.968,.027],[.417,.972,.027],.010,alloy);
  box(.416,.974,.027,.007,.003,.002,enamel);
  const dial=mesh(new T.PlaneGeometry(.111,.111),gaugeFace,.401,.974,-.033);
  dial.rotation.y=-Math.PI/2;
  dial.rotation.z=-1.04;
}
