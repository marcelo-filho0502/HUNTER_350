import * as T from '../../renderer/geometry.js';

export function addFenders({ helpers, materials, anchors }) {
  const { mesh, bar, curve, fixing } = helpers;
  const { trim, enamel, alloy } = materials;
  const { forkSpacing, frontAxle, rearAxle } = anchors;
  const frontFender=(u,v)=>{
    const a=Math.PI/2+(u-.5)*1.9;
    const side=2*v-1;
    const radius=.322-.015*side**4;
    return [frontAxle[0]+radius*Math.cos(a),frontAxle[1]+radius*Math.sin(a),
      side*.065*Math.sin(Math.PI*u)**.16];
  };
  mesh(new T.SurfaceGeometry(32,12,frontFender),trim,0,0,0);
  for(const edge of [0,1]){
    curve(Array.from({length:25},(_,i)=>frontFender(i/24,edge)),.0025,trim);
    const side=edge===0?-1:1;
    const anchor=frontFender(.58,edge);
    bar([.554,.605,side*forkSpacing],anchor,.006,enamel);
    fixing('socket',[.554,.605,side*(forkSpacing+.004)],[.10,.10,side],.0045,alloy);
  }

  // A broad shell below the taillight follows the rear tire and carries the plate holder.
  const rearFender=(u,v,thickness=0)=>{
    const a=.69+1.80*u;
    const side=2*v-1;
    const width=.069+.041*Math.sin(Math.PI*u);
    const radius=.354+.019*u-.020*side**4-thickness;
    return [rearAxle[0]+radius*Math.cos(a),rearAxle[1]+radius*Math.sin(a),side*width];
  };
  mesh(new T.SurfaceGeometry(40,18,rearFender),trim,0,0,0);
  mesh(new T.SurfaceGeometry(40,18,(u,v)=>rearFender(u,v,.008),-1),enamel,0,0,0);
  for(const edge of [0,1]){
    mesh(new T.SurfaceGeometry(32,2,(u,v)=>rearFender(u,edge,.008*v),edge===0?-1:1),trim,0,0,0);
  }
  for(const end of [0,1]){
    mesh(new T.SurfaceGeometry(18,2,(u,v)=>rearFender(end,u,.008*v),end===0?1:-1),trim,0,0,0);
  }
  return rearFender;
}
