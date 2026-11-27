import { SphereGeometry, SurfaceGeometry, TorusGeometry } from '../../../renderer/geometry.js';
import { iron,zinc,timber,olive,oxblood,leather,rubber,parchment,enamel,bulb } from './materials.js';

function padded(mesh,x,y,z,size,radius) {
  const inner=size.map(value=>value/2-radius);
  for (let axis=0;axis<3;axis++) for (const side of [-1,1]) {
    const face=new SurfaceGeometry(8,8,(u,v)=>{
      const point=[0,0,0];
      point[axis]=size[axis]*side/2;
      point[(axis+1)%3]=(u-.5)*size[(axis+1)%3];
      point[(axis+2)%3]=(v-.5)*size[(axis+2)%3];
      const corner=point.map((value,i)=>Math.max(-inner[i],Math.min(value,inner[i])));
      const direction=point.map((value,i)=>value-corner[i]);
      const magnitude=Math.hypot(...direction);
      return corner.map((value,i)=>value+radius*direction[i]/magnitude);
    },side);
    mesh(face,leather,x,y,z);
  }
}

export function furnishings({box,cylinder,mesh}, {x:[left,right],z:[back,front]}) {
  const bench=-2.55, workZ=back+.40;
  box(bench,.91,workZ,2.28,.12,.70,timber);
  box(bench,.20,workZ,2.10,.059,.59,iron);
  for(const x of [bench-.99,bench+.99])
    for(const z of [back+.13,back+.68]) box(x,.47,z,.066,.87,.066,iron);
  box(bench-.57,.55,workZ,.71,.62,.61,iron);
  for(const y of [.33,.49,.66,.81]) {
    box(bench-.57,y,workZ+.309,.656,.126,.034,olive);
    box(bench-.57,y+.025,workZ+.343,.285,.025,.032,zinc);
  }
  box(bench+.44,.995,workZ+.067,.37,.047,.27,iron);
  box(bench+.44,1.065,workZ+.067,.21,.105,.19,zinc);
  for(const x of [bench+.31,bench+.57]) box(x,1.13,workZ+.067,.054,.074,.20,iron);
  box(bench,1.265,back+.052,1.89,.51,.087,timber);
  for(const [i,len] of [.23,.16,.25,.18,.22,.13].entries()) {
    const x=bench-.73+i*.28;
    box(x,1.32-len/2,back+.113,.021,len,.021,zinc).rotation.z=(i%3-1)*.12;
    cylinder(x,1.33,back+.117,.035,.032,zinc,[0,0,1]);
  }
  box(bench,1.536,back+.188,1.30,.051,.379,iron);
  box(bench,1.502,back+.248,.86,.021,.100,bulb);

  const lockerX=2.39, lockerZ=back+.302;
  box(lockerX,1.05,lockerZ,1.12,2.10,.56,iron);
  for(const x of [lockerX-.275,lockerX+.275]) {
    box(x,1.10,lockerZ+.296,.531,1.99,.044,olive);
    box(x+.155,1.07,lockerZ+.331,.032,.175,.041,zinc);
    box(x-.105,1.68,lockerZ+.327,.12,.056,.010,enamel);
    for(const y of [.29,.33,.37,1.84,1.88,1.92]) box(x,y,lockerZ+.32,.31,.015,.012,iron);
  }

  const shelfX=1.98, shelfZ=front-.36;
  for(const x of [shelfX-.92,shelfX+.92])
    for(const z of [front-.10,front-.61]) box(x,1.03,z,.051,2.06,.050,iron);
  for(const y of [.20,.83,1.44,2.04]) box(shelfX,y,shelfZ,1.91,.052,.54,timber);
  for(const [x,y,w,h,mat] of [[1.58,.365,.58,.28,olive],[2.32,.33,.48,.20,iron],[1.43,.994,.65,.275,oxblood]]) {
    box(x,y,shelfZ,w,h,.38,mat);
    box(x,y+h/2,shelfZ,w+.031,.026,.409,zinc);
    box(x,y+.015,shelfZ-.199,.17,.043,.022,zinc);
  }
  for(const [i,h] of [.22,.19,.28,.23].entries()) {
    const x=2.21+i*.061, y=.856+h/2;
    box(x,y,shelfZ,.054,h,.22,i%2 ? olive : oxblood);
    box(x,y,shelfZ-.113,.036,h*.65,.010,parchment);
  }
  for(const [x,mat] of [[1.48,olive],[2.25,oxblood]]) {
    const shell=mesh(new SphereGeometry(.15,20,12),mat,x,1.571,shelfZ);
    shell.scale.set(1,.76,1.10);
    box(x,1.505,shelfZ-.087,.22,.071,.175,rubber);
    box(x,1.555,shelfZ-.155,.22,.040,.038,zinc);
  }
  cylinder(2.64,1.57,shelfZ,.081,.21,zinc);
  cylinder(2.64,1.688,shelfZ,.046,.035,iron);

  for(const [x,z,r] of [[left+.45,-1.91,.29],[left+.51,-2.53,.265]]) {
    mesh(new TorusGeometry(r,.052,8,32),rubber,x,r+.052,z).rotation.y=Math.PI/2;
    mesh(new TorusGeometry(r-.046,.013,6,32),zinc,x+.017,r+.052,z).rotation.y=Math.PI/2;
    cylinder(x,r+.052,z,.065,.116,iron,[1,0,0]);
    for(let i=0;i<5;i++) {
      const a=i*Math.PI*2/5;
      cylinder(x,r+.052+Math.sin(a)*r*.52,z+Math.cos(a)*r*.52,.014,r,zinc,[0,Math.sin(a),Math.cos(a)]);
    }
  }

  for(const [x,z,r,h,mat] of [[left+.54,1.77,.28,.77,oxblood],[right-.33,-.49,.245,.65,olive]]) {
    cylinder(x,h/2,z,r,h,mat);
    for(const y of [.045,h*.34,h*.68,h-.025]) cylinder(x,y,z,r+.015,.027,zinc);
    cylinder(x,h-.009,z,r*.92,.031,mat);
    cylinder(x+.11,h+.015,z,.045,.019,iron);
  }

  const chairX=left+.56, chairZ=3.10;
  padded(mesh,chairX,.27,chairZ,[.72,.26,.90],.075);
  padded(mesh,chairX-.31,.63,chairZ,[.23,.70,.94],.093);
  for(const z of [chairZ-.39,chairZ+.39]) {
    padded(mesh,chairX+.03,.53,z,[.71,.22,.19],.081);
    for(const x of [chairX-.27,chairX+.28]) box(x,.075,z,.056,.15,.062,iron);
  }
  padded(mesh,chairX+.09,.423,chairZ,[.57,.114,.59],.049);
  cylinder(chairX+.07,.018,chairZ+.81,.22,.035,iron);
  cylinder(chairX+.07,.25,chairZ+.81,.032,.46,iron);
  cylinder(chairX+.07,.49,chairZ+.81,.245,.056,timber);
  cylinder(left+.35,.021,chairZ+.66,.16,.041,iron);
  cylinder(left+.35,.68,chairZ+.66,.013,1.32,iron);
  cylinder(left+.35,1.38,chairZ+.66,.116,.137,iron,[0,1,0],.063);
  cylinder(left+.35,1.307,chairZ+.66,.098,.018,bulb);

  const clockX=-.84, clockZ=front-.10, clockY=2.94;
  cylinder(clockX,clockY,clockZ,.29,.107,iron,[0,0,1]);
  cylinder(clockX,clockY,clockZ-.063,.251,.024,parchment,[0,0,1]);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    box(clockX+.208*Math.sin(a),clockY+.208*Math.cos(a),clockZ-.080,.018,.043,.012,iron).rotation.z=-a;
  }
  box(clockX+.05,clockY+.021,clockZ-.088,.13,.018,.014,iron).rotation.z=.37;
  box(clockX-.033,clockY+.053,clockZ-.096,.019,.157,.014,iron).rotation.z=.56;
  cylinder(clockX,clockY,clockZ-.101,.025,.018,oxblood,[0,0,1]);

  for(const [x,y,w,h,mat] of [[-3.34,2.05,.81,.49,oxblood],[2.05,2.62,.73,.42,olive]]) {
    box(x,y,front-.035,w,h,.075,iron);
    box(x,y,front-.081,w-.055,h-.055,.022,mat);
    cylinder(x,y,front-.10,h*.27,.023,enamel,[0,0,1]);
    cylinder(x,y,front-.117,h*.18,.019,mat,[0,0,1]);
    for(const offset of [-.24,.24]) box(x+offset,y,front-.099,.16,.019,.018,enamel);
  }
}
