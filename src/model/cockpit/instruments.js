import * as T from '../../renderer/geometry.js';

export function addInstruments({ helpers, materials }) {
  const { mesh, box, bar, ring, decal } = helpers;
  const { enamel, alloy, machined, mirrorGlass } = materials;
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
    ink.strokeStyle='#d35847';ink.lineWidth=9;ink.beginPath();ink.moveTo(0,0);ink.lineTo(-w*.31,h*.20);ink.stroke();
  });
  bar([.434,.917,-.033],[.402,.971,-.033],.057,enamel,.060);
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
