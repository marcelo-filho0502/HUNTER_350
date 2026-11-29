import { SurfaceGeometry, BandedGeometry, interpolate, cross, sub, unit } from '../../../renderer/geometry.js';
import { roundedContour } from '../../shared/panelGeometry.js';

export const turn = 2 * Math.PI;
export const smooth = t => {
  const u = Math.min(1,Math.max(0,t));
  return u*u*(3-2*u);
};

// Interpolate each section property independently, including its position.
export function sectionCurve(rows) {
  const slopes=rows.map((row,i)=>row.map((value,j)=>{
    // A zero derivative at an extremum prevents the cubic from overshooting a section.
    const before=i>0?value-rows[i-1][j]:rows[1][j]-value;
    const after=i<rows.length-1?rows[i+1][j]-value:value-rows[i-1][j];
    return before*after>0?2*before*after/(before+after):0;
  }));
  return t => {
    const step=Math.max(0,Math.min(1,t))*(rows.length-1);
    const i=Math.min(rows.length-2,Math.floor(step)), f=step-i;
    return rows[i].map((value,j)=>{
      const delta=rows[i+1][j]-value;
      return value+f*(slopes[i][j]+f*(3*delta-2*slopes[i][j]-slopes[i+1][j]+
        f*(slopes[i][j]+slopes[i+1][j]-2*delta)));
    });
  };
}

export function loft(rows, sample, columns=36, rings=40, axis=[1,0,0]) {
  const profile = sectionCurve(rows);
  const geometry=new SurfaceGeometry(columns,rings,(u,v)=>sample(profile(u),v,u),-1);
  for(const end of [0,1]) {
    const edge=v=>sample(profile(end),v,end);
    const center=interpolate(edge(0),edge(.5),.5);
    const normal=axis.map(n=>n*(end?1:-1));
    for(let k=0;k<rings;k++){
      const p=edge(k/rings),q=edge((k+1)/rings);
      const points=end?[center,p,q]:[center,q,p];
      for(const point of points) geometry.data.push(...point,...normal,end,k/rings);
    }
  }
  return geometry;
}

export function shell(point, thickness, columns, rows, sign=1) {
  const inside = (u,v) => {
    const h=.001;
    const normal=unit(cross(sub(point(Math.min(1,u+h),v),point(Math.max(0,u-h),v)),
      sub(point(u,Math.min(1,v+h)),point(u,Math.max(0,v-h)))));
    return point(u,v).map((x,i)=>x-normal[i]*thickness*sign);
  };
  const data = new SurfaceGeometry(columns,rows,point,sign).data;
  const append = geometry => { for (const value of geometry.data) data.push(value); };
  append(new SurfaceGeometry(columns,rows,inside,-sign));
  for (const edge of [0,1]) {
    append(new SurfaceGeometry(columns,1,(u,v)=>interpolate(point(u,edge),inside(u,edge),v),sign*(edge?1:-1)));
    append(new SurfaceGeometry(1,rows,(u,v)=>interpolate(point(edge,v),inside(edge,v),u),sign*(edge?1:-1)));
  }
  return {data};
}

// A drawable panel traced in three dimensions with a controlled crown and physical lip.
export function contourPanel(outline, center, crown, side=1, thickness=.004, steps=40) {
  const point = (u,v) => {
    const rim=roundedContour(outline,v,.16);
    const r=.001+.999*u;
    const p=interpolate(center,rim,r);
    p[2]+=crown*(1-r*r);
    return [p[0],p[1],side*p[2]];
  };
  const area=outline.reduce((sum,[x,y],i)=>{
    const [nextX,nextY]=outline[(i+1)%outline.length];
    return sum+x*nextY-y*nextX;
  },0);
  const sign=Math.sign(area)*side;
  const data = new SurfaceGeometry(8,steps,point,sign).data;
  const inner = new SurfaceGeometry(8,steps,(u,v)=>{
    const p=point(u,v);
    p[2]-=thickness*side;
    return p;
  },-sign);
  const edge = new SurfaceGeometry(1,steps,(u,v)=>{
    const p=point(1,v);
    p[2]-=u*thickness*side;
    return p;
  },sign);
  for (const geom of [inner,edge]) for (const value of geom.data) data.push(value);
  for(const face of [0,1]){
    const centerPoint=[center[0],center[1],side*(center[2]+crown-face*thickness)];
    const normal=[0,0,side*(face?-1:1)];
    for(let k=0;k<steps;k++){
      const a=point(0,k/steps),b=point(0,(k+1)/steps);
      a[2]-=side*face*thickness;
      b[2]-=side*face*thickness;
      for(const p of [centerPoint,a,b]) data.push(...p,...normal,0,k/steps);
    }
  }
  return {data};
}

// Transfinite interpolation of four matched boundary curves, with an optional crown.
export function coonsPatch(bottom,top,left,right,crown=0) {
  const corners=[bottom(0),bottom(1),top(0),top(1)];
  const adjacent=[left(0),right(0),left(1),right(1)];
  if(corners.some((point,i)=>Math.hypot(...sub(point,adjacent[i]))>1e-6))
    throw new RangeError('Coons patch boundaries must meet at the four corners');
  return (u,v)=>{
    const along=interpolate(bottom(u),top(u),v);
    const across=interpolate(left(v),right(v),u);
    const bilinear=interpolate(interpolate(corners[0],corners[1],u),interpolate(corners[2],corners[3],u),v);
    return along.map((p,i)=>p+across[i]-bilinear[i]+(i===2?crown*Math.sin(Math.PI*u)*Math.sin(Math.PI*v):0));
  };
}

export function revolve(cx,cy,profile,segments=88) {
  return new BandedGeometry(profile.length-1,segments,(band,u,v)=>{
    const [r,z]=interpolate(profile[band],profile[band+1],u);
    return [cx+r*Math.cos(v*turn),cy+r*Math.sin(v*turn),z];
  },-1);
}
