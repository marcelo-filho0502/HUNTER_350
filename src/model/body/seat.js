import * as T from '../../renderer/geometry.js';

export function addSeat({ helpers, materials }) {
  const { mesh, curve } = helpers;
  const { seat, enamel, stitching } = materials;
  // A rounded passenger pad rises above the deeper rider pocket.
  const seatSections=[
    [-.795,.803,.804,.004],[-.749,.789,.835,.070],[-.655,.775,.850,.110],
    [-.551,.761,.846,.128],[-.447,.747,.827,.130],[-.346,.727,.795,.123],
    [-.246,.738,.794,.103],[-.201,.749,.797,.079],[-.164,.788,.790,.004]
  ];
  const seatCrown=new T.CatmullRomCurve3(seatSections.map(([x,,top,width])=>new T.Vector3(x,top,width)));
  const seatBase=new T.CatmullRomCurve3(seatSections.map(([x,bottom])=>new T.Vector3(x,bottom,0)));
  const saddle=(u,v)=>{
    const [x,top,width]=seatCrown.at(u);
    const [,bottom]=seatBase.at(u);
    const angle=v*2*Math.PI, sine=Math.sin(angle), cosine=Math.cos(angle);
    const height=.5+.5*Math.sign(cosine)*Math.abs(cosine)**.65;
    const taper=1-.28*Math.max(0,-cosine)**1.4;
    return [x,bottom+(top-bottom)*height,width*taper*Math.sign(sine)*Math.abs(sine)**.72];
  };
  mesh(new T.SurfaceGeometry(56,48,saddle,-1),seat,0,0,0);
  mesh(new T.SurfaceGeometry(32,12,(u,v)=>{
    const [x,y,z]=saddle(u,.26+.48*v);
    return [x,y-.005,z*.97];
  },-1),enamel,0,0,0);
  for (const edge of [.205,.795]) {
    const seam=Array.from({length:27},(_,i)=>{
      const [x,y,z]=saddle(.018+i*.037,edge);
      return [x,y+.00055,z*1.003];
    });
    curve(seam,.00095,stitching,29,5);
  }
  for (const seam of [.51,.55,.60,.65,.70,.75,.80,.85]) {
    const points=Array.from({length:19},(_,i)=>{
      const [x,y,z]=saddle(seam,(-.17+i*.34/18+1)%1);
      return [x,y+.001,z];
    });
    curve(points,.0011,stitching,20,5);
  }
}
