export const SRGBColorSpace = 'srgb';

export class Vector3 {
  constructor(x,y,z) { Object.assign(this,{x,y,z}); }
  clone() { return new Vector3(this.x,this.y,this.z); }
  lerp(b,t) { this.x+=(b.x-this.x)*t; this.y+=(b.y-this.y)*t; this.z+=(b.z-this.z)*t; return this; }
  sub(b) { this.x-=b.x; this.y-=b.y; this.z-=b.z; return this; }
  distanceTo(b) { return length(sub(this.array(),b.array())); }
  normalize() { return new Vector3(...unit(this.array())); }
  array() { return [this.x,this.y,this.z]; }
}
export const sub = (a,b) => a.map((x,i)=>x-b[i]);
export const dot = (a,b) => a.reduce((sum,x,i)=>sum+x*b[i],0);
export const cross = ([x,y,z],[a,b,c]) => [y*c-z*b,z*a-x*c,x*b-y*a];
export const length = a => Math.hypot(...a);
export const unit = a => a.map(x=>x/(length(a)||1));
const tau = Math.PI*2;
const grid = (columns,rows,sample) => {
  const data = [];
  const rowAt = j => Array.from({length: columns+1}, (_,i) => {
    const u = i/columns, v = j/rows;
    return [...sample(u,v),u,v];
  });
  // The output is non-indexed for batching. Reuse the samples shared by adjacent triangles.
  let previous = rowAt(0);
  for (let j = 1; j <= rows; j++) {
    const row = rowAt(j);
    for (let i = 0; i < columns; i++) {
      const a = previous[i], b = previous[i+1], c = row[i+1], d = row[i];
      data.push(...a,...b,...c,...a,...c,...d);
    }
    previous = row;
  }
  return data;
};
export class Group { children=[]; add(part){this.children.push(part);} }
export class Mesh {
  position={x:0,y:0,z:0,set(x,y,z){Object.assign(this,{x,y,z});}};
  scale={x:1,y:1,z:1,set(x,y,z){Object.assign(this,{x,y,z});}};
  rotation={y:0,z:0};
  quaternion={setFromUnitVectors:(_,direction)=>{this.axis=direction.array();}};
  constructor(geo,mat){Object.assign(this,{geo,mat});}
}
export class MeshStandardMaterial {
  constructor(props) {
    Object.assign(this,props);
    this.color={value:props.color??0xffffff,set(value){
      this.value=typeof value==='string'?Number.parseInt(value.slice(1),16):value;
    }};
  }
}
export class MeshPhysicalMaterial extends MeshStandardMaterial {}
export class MeshBasicMaterial extends MeshStandardMaterial {}
export class CanvasTexture { constructor(canvas){this.canvas=canvas;} }
export class SurfaceGeometry {
  constructor(columns, rows, point, outward = 1) {
    this.data = grid(columns, rows, (u,v) => {
      const du = sub(point(Math.min(1,u+.0001),v), point(Math.max(0,u-.0001),v));
      const dv = sub(point(u,Math.min(1,v+.0001)), point(u,Math.max(0,v-.0001)));
      return [...point(u,v), ...unit(cross(du,dv)).map(n => n*outward)];
    });
  }
}
export class SphereGeometry {
  constructor(radius,w,h){
    this.data=grid(w,h,(u,v)=>{
      const a=u*tau,b=v*Math.PI;
      const n=[Math.cos(a)*Math.sin(b),Math.cos(b),Math.sin(a)*Math.sin(b)];
      return [...n.map(x=>x*radius),...n];
    });
  }
}
export class CylinderGeometry {
  constructor(top,bottom,h,segments){
    const direction=u=>[Math.cos(u*tau),Math.sin(u*tau)];
    this.data=grid(segments,1,(u,v)=>{
      const [x,z]=direction(u), r=bottom+(top-bottom)*v;
      return [x*r,(v-.5)*h,z*r,...unit([x,(bottom-top)/h,z])];
    });
    for(const side of [-1,1]){
      const radius=side===1?top:bottom;
      this.data.push(...grid(segments,1,(u,v)=>{
        const [x,z]=direction(u);
        return [x*radius*v,side*h/2,z*radius*v,0,side,0];
      }));
    }
  }
}
export class TorusGeometry {
  constructor(radius,tube,rows,columns){
    this.data=grid(columns,rows,(u,v)=>{
      const a=u*tau,b=v*tau,r=radius+tube*Math.cos(b);
      return [r*Math.cos(a),r*Math.sin(a),tube*Math.sin(b),Math.cos(a)*Math.cos(b),Math.sin(a)*Math.cos(b),Math.sin(b)];
    });
  }
}
export class BoxGeometry {
  constructor(...size){
    this.data=[];
    for(let axis=0;axis<3;axis++) for(const sign of [-1,1]){
      const normal=[0,0,0]; normal[axis]=sign;
      this.data.push(...grid(1,1,(u,v)=>{
        const p=[0,0,0]; p[axis]=sign*size[axis]/2;
        p[(axis+1)%3]=(u-.5)*size[(axis+1)%3];
        p[(axis+2)%3]=(v-.5)*size[(axis+2)%3];
        return [...p,...normal];
      }));
    }
  }
}
export class PlaneGeometry {
  constructor(w,h){this.data=grid(1,1,(u,v)=>[(u-.5)*w,(v-.5)*h,0,0,0,1]);}
}
export class CatmullRomCurve3 {
  constructor(points){this.points=points.map(p=>p.array());}
  at(t){
    const last=this.points.length-1;
    const i=Math.min(last-1,Math.floor(t*last)), f=t*last-i;
    const [a,b,c,d]=[Math.max(0,i-1),i,i+1,Math.min(i+2,last)].map(k=>this.points[k]);
    return b.map((x,j)=>.5*((2*x)+(-a[j]+c[j])*f+(2*a[j]-5*x+4*c[j]-d[j])*f*f+(-a[j]+3*x-3*c[j]+d[j])*f*f*f));
  }
}
export class TubeGeometry {
  constructor(path,segments,radius,sides){
    this.data=grid(Math.max(segments,path.points.length),sides,(u,v)=>{
      const p=path.at(u);
      const tangent=unit(sub(path.at(Math.min(1,u+.0001)),path.at(Math.max(0,u-.0001))));
      const side=unit(cross(tangent,Math.abs(tangent[2])>.98?[0,1,0]:[0,0,1])), up=cross(side,tangent);
      const n=side.map((x,i)=>x*Math.cos(v*tau)+up[i]*Math.sin(v*tau));
      return [...p.map((x,i)=>x+n[i]*radius),...n];
    });
  }
}

// Each band owns its boundary normals. Neighboring bands can meet in a hard
// edge, or use a short intermediate band to catch light on a chamfer.
export class BandedGeometry {
  constructor(bands, sides, sample, outward=1, subdivisions=1) {
    this.data = [];
    for(let band=0;band<bands;band++){
      const surface = new SurfaceGeometry(subdivisions,sides,(u,v)=>sample(band,u,v),outward);
      for(let i=0;i<surface.data.length;i+=8)
        surface.data[i+6]=(band+surface.data[i+6])/bands;
      this.data.push(...surface.data);
    }
  }
}

export function interpolate(a,b,t) {
  return a.map((x,i)=>x+(b[i]-x)*t);
}
