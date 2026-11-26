import * as T from '../../renderer/geometry.js';

export function addRearCarrier({ helpers, materials, anchors }, rearFender) {
  const { mesh, box, bar, curve, fixing, decal } = helpers;
  const { enamel, glass, red } = materials;
  const { tailMount } = anchors;
  // A round rear lamp sits on the same carrier as the two indicators.
  bar([tailMount[0],tailMount[1],-.092],[tailMount[0],tailMount[1],.092],.014,enamel);
  bar([-.715,.775,0],tailMount,.018,enamel);
  for (const side of [-1,1])
    fixing('socket',[tailMount[0]+.002,tailMount[1]-.013,side*.066],[0,-1,0],.004,enamel);
  const plateAngle=-.30;
  const plateCenter=[-1.039,.485,0];
  const platePoint=(height,depth=0,z=0)=>[
    plateCenter[0]-height*Math.sin(plateAngle)+depth*Math.cos(plateAngle),
    plateCenter[1]+height*Math.cos(plateAngle)+depth*Math.sin(plateAngle),
    z
  ];
  const holder=(height,depth,width,length,thickness,mat)=>{
    const part=box(...platePoint(height,depth),thickness,length,width,mat);
    part.rotation.z=plateAngle;
  };
  for(const z of [-.043,.043]){
    const tip=rearFender(.97,.5+z/.16,.005);
    curve([[-.716,.742,z],[-.865,.657,z],tip,platePoint(.047,.014,z)],.008,enamel);
  }
  holder(.058,.014,.114,.074,.020,enamel);
  holder(0,0,.207,.155,.016,enamel);
  holder(.084,-.007,.054,.019,.025,enamel);
  holder(.074,-.015,.043,.004,.013,glass);
  const plate = decal(.2,.145,(ink,w,h)=>{
    ink.fillStyle='#f4f5f2';
    ink.fillRect(0,0,w,h);
    ink.fillStyle='#144687';
    ink.fillRect(0,0,w,h*.23);
    ink.fillStyle='#fff';
    ink.font='bold 42px Arial';
    ink.textAlign='center';
    ink.fillText('BRASIL',w/2,h*.163);
    ink.fillStyle='#171b20';
    ink.font='bold 106px monospace';
    ink.fillText('DEMO',w/2,h*.69);
    for (const x of [37,w-37]) {
      ink.beginPath();
      ink.arc(x,h*.32,7,0,2*Math.PI);
      ink.fill();
    }
  });
  const plateFace=mesh(new T.PlaneGeometry(.2,.145),plate,...platePoint(0,-.009));
  plateFace.rotation.y=-Math.PI/2;
  plateFace.rotation.z=plateAngle;
  holder(-.083,-.005,.089,.022,.012,red);
}
