import { PlaneGeometry, length, sub, unit } from '../../renderer/geometry.js';
import { plateMountModels } from '../../data/modelParts.js';

export function addPlateMount({ helpers, materials }, rearFender, id) {
  const { mesh, box, fixing, decal } = helpers;
  const { enamel, glass, red, machined } = materials;
  const { x, y, z: plateZ = 0, angle, railSpacing, points } = plateMountModels[id];
  const platePoint = (height, depth = 0, z = 0) => [
    x-height*Math.sin(angle)+depth*Math.cos(angle),
    y+height*Math.cos(angle)+depth*Math.sin(angle),
    plateZ+z
  ];
  const holder = (height,depth,width,length,thickness,material) => {
    const part = box(...platePoint(height,depth),thickness,length,width,material);
    part.rotation.z = angle;
  };
  function arm(from,to) {
    const dx = to[0]-from[0], dy = to[1]-from[1];
    const part = box((from[0]+to[0])/2,(from[1]+to[1])/2,from[2],
      Math.hypot(dx,dy)+.008,.011,.022,enamel);
    part.rotation.z = Math.atan2(dy,dx);
  }
  const normal = [-Math.cos(angle),-Math.sin(angle),0];
  if (points) {
    const base=points[0], side=Math.sign(plateZ);
    box(...base,.058,.053,.016,enamel);
    for (const dx of [-.017,.013])
      fixing('socket',[base[0]+dx,base[1],base[2]+side*.010],[0,0,side],.005,machined);
    const route=[...points,platePoint(.025,.023,side*-.032)];
    for (let i=1; i<route.length; i++) {
      const from=route[i-1], to=route[i], axis=sub(to,from);
      const middle=from.map((coordinate,j)=>(coordinate+to[j])*.5);
      box(...middle,.016,length(axis)+.022,.039,enamel).axis=unit(axis);
    }
    holder(.022,.027,.118,.058,.025,enamel);
  } else {
    for (const z of [-railSpacing,railSpacing]) {
      const pointOnFender = (u, thickness) => {
        const width = rearFender(u,1)[2];
        return rearFender(u,.5+z/(2*width),thickness);
      };
      const base = pointOnFender(.83,.013);
      const bend = pointOnFender(1,.015);
      arm(base,bend);
      arm(bend,platePoint(.046,.020,z));
      fixing('socket',pointOnFender(.83,-.002),[-.63,.77,0],.005,machined);
    }
  }
  for (const side of [-1,1])
    fixing('socket',platePoint(.047,-.010,side*.071),normal,.0036,machined);
  holder(.035,.016,.135,.086,.020,enamel);
  holder(0,0,.207,.155,.016,enamel);
  holder(.086,-.004,.065,.019,.029,enamel);
  holder(.077,-.011,.048,.004,.018,glass);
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
  });
  const face = mesh(new PlaneGeometry(.2,.145),plate,...platePoint(0,-.009));
  face.rotation.y = -Math.PI/2;
  face.rotation.z = angle;
  holder(-.084,-.005,.089,.019,.014,red);
}
