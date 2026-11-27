import { brick, plaster, concrete, iron, timber, zinc, pane, bulb } from './materials.js';

export function architecture({box,cylinder,floor}, {x:[left,right],z:[back,front]}, height) {
  const width=right-left, depth=front-back, center=(right+left)/2, dado=.53, thickness=.28;
  floor(concrete,12);

  function span(x0,x1,y0,y1,z,material) {
    box((x0+x1)/2,(y0+y1)/2,z,x1-x0,y1-y0,thickness,material);
  }

  const sill=1.59, lintel=3.27;
  const windows=[[-3.39,-1.52],[-.99,1.18],[1.69,2.92]];
  span(left-thickness,right+thickness,0,dado,back-thickness/2,plaster);
  span(left-thickness,right+thickness,dado,sill,back-thickness/2,brick);
  span(left-thickness,right+thickness,lintel,height,back-thickness/2,brick);
  let start=left-thickness;
  for(const [x0,x1] of windows) {
    span(start,x0,sill,lintel,back-thickness/2,brick);
    start=x1;
    const w=x1-x0, x=(x0+x1)/2, y=(sill+lintel)/2, z=back-.15;
    box(x,y,z,w,lintel-sill,.05,pane);
    for(let i=0;i<=4;i++) box(x0+w*i/4,y,z+.035,.039,lintel-sill,.077,iron);
    for(let i=0;i<=3;i++) box(x,sill+(lintel-sill)*i/3,z+.04,w+.02,.039,.075,iron);
    box(x,sill-.025,back-.045,w+.19,.07,.40,plaster);
  }
  span(start,right+thickness,sill,lintel,back-thickness/2,brick);

  const doorLeft=-2.45, doorRight=.72, doorTop=2.54, doorX=(doorLeft+doorRight)/2;
  for(const [x0,x1] of [[left-thickness,doorLeft],[doorRight,right+thickness]]) {
    span(x0,x1,0,dado,front+thickness/2,plaster);
    span(x0,x1,dado,height,front+thickness/2,brick);
  }
  span(doorLeft,doorRight,doorTop,height,front+thickness/2,brick);
  box(doorX,doorTop/2,front+.15,doorRight-doorLeft,doorTop,.12,iron);
  const panel=(doorRight-doorLeft-.10)/13;
  for(let i=0;i<13;i++)
    box(doorLeft+.05+(i+.5)*panel,doorTop/2,front+.067,panel-.016,doorTop-.08,.08,timber);
  for(const x of [doorLeft,doorRight]) box(x,doorTop/2,front,.14,doorTop,.22,iron);
  box(doorX,doorTop,front,doorRight-doorLeft+.14,.14,.24,iron);
  for(const y of [.40,1.20,2.13]) {
    box(doorX,y,front+.014,doorRight-doorLeft-.14,.060,.044,iron);
    for(const x of [doorX-1.37,doorX-.69,doorX+.69,doorX+1.37])
      cylinder(x,y,front-.019,.021,.016,zinc,[0,0,1]);
  }
  box(doorX,1.07,front-.015,.33,.14,.05,iron);
  box(doorX,1.07,front-.054,.19,.027,.042,zinc);

  for(const [x,side] of [[left,-1],[right,1]]) {
    box(x+side*thickness/2,(height+dado)/2,0,thickness,height-dado,depth,brick);
    box(x+side*thickness/2,dado/2,0,thickness,dado,depth,plaster);
    box(x-side*.008,dado,0,.055,.038,depth,plaster);
    for(const z of [-2.75,2.75]) {
      box(x-side*.085,height/2,z,.19,height,.19,iron);
      for(const y of [.07,3.61]) box(x-side*.102,y,z,.24,.14,.27,zinc);
    }
    cylinder(x-side*.21,3.44,0,.031,depth,iron,[0,0,1]);
    cylinder(x-side*.30,3.39,0,.019,depth,zinc,[0,0,1]);
  }
  box(center,height+.065,0,width+.56,.13,depth+.56,plaster);
  for(const z of [-2.75,-1.39,.71,2.75]) {
    box(center,3.63,z,width,.24,.22,timber);
    box(center,3.48,z,width,.096,.11,iron);
  }
  cylinder(-.32,3.42,0,.013,depth,iron,[0,0,1]);
  for(const [x,z] of [[-.32,.71],[-.32,-1.39],[-2.37,-2.75],[2.27,2.75]]) {
    cylinder(x,3.25,z,.014,.31,iron);
    cylinder(x,3.055,z,.28,.16,iron,[0,1,0],.112);
    cylinder(x,2.965,z,.22,.024,bulb);
    cylinder(x,2.945,z,.285,.021,zinc);
    cylinder(x,2.927,z,.16,.023,bulb);
  }
}
