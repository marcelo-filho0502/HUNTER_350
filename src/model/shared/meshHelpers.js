import * as T from '../../renderer/geometry.js';
import { attachFastener } from './fasteners.js';

export function createMeshHelpers(bike, { enamel, rubber, machined }) {
  const mesh = (geo, mat, x, y, z) => {
    const part = new T.Mesh(geo, mat);
    part.position.set(x,y,z);
    bike.add(part);
    return part;
  };
  const ball = (x,y,z,a,b,c,mat) => {
    const part = mesh(new T.SphereGeometry(1,32,24),mat,x,y,z);
    part.scale.set(a,b,c);
    return part;
  };
  const box = (x,y,z,a,b,c,mat) => mesh(new T.BoxGeometry(a,b,c),mat,x,y,z);
  const bar = (from,to,r,mat,endRadius=r) => {
    const a = new T.Vector3(...from), b = new T.Vector3(...to);
    const mid = a.clone().lerp(b,.5);
    const piece = mesh(new T.CylinderGeometry(endRadius,r,a.distanceTo(b),Math.min(24, Math.max(10, Math.ceil(r*340)))),mat,mid.x,mid.y,mid.z);
    piece.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize());
    return piece;
  };
  const curve = (points,r,mat,segments=32,sides=8) => {
    const path = new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    return mesh(new T.TubeGeometry(path,segments,r,sides),mat,0,0,0);
  };
  const cable=(points,radius,terminal=enamel)=>{
    curve(points,radius,rubber,44,8);
    const fitting=(end,next)=>{
      const a=new T.Vector3(...end);
      const b=new T.Vector3(...next);
      const t=Math.min(.5,.009/a.distanceTo(b));
      bar(end,a.lerp(b,t).array(),radius*1.65,terminal,radius*1.22);
    };
    fitting(points[0],points[1]);
    fitting(points.at(-1),points.at(-2));
  };
  const ring = (x,y,z,r,t,mat) => mesh(new T.TorusGeometry(r,t,14,72),mat,x,y,z);
  const fixing = (type, point, normal, radius, finish=machined) =>
    attachFastener(mesh,type,point,normal,radius,finish);
  const sideNormal = side => [0,0,side];
  const disc = (x,y,z,r,depth,mat) => bar([x,y,z-depth/2],[x,y,z+depth/2],r,mat);

  const decal = (width,height,paintTexture) => {
    const canvas = document.createElement('canvas');
    canvas.width=512;
    canvas.height=Math.round(512*height/width);
    paintTexture(canvas.getContext('2d'),canvas.width,canvas.height);
    return new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true});
  };
  const sidePanel=(outline,center,side,depth,mat)=>{
    const perimeter=new T.CatmullRomCurve3(
      [...outline,outline[0]].map(([x,y,z])=>new T.Vector3(x,y,z)));
    const surface=(u,v)=>{
      const edge=perimeter.at(v);
      const [x,y,z]=center.map((n,i)=>n+(edge[i]-n)*u);
      return [x,y,side*(z+depth*(1-u*u))];
    };
    mesh(new T.SurfaceGeometry(12,56,surface,-side),mat,0,0,0);
  };
  return { mesh, ball, box, bar, curve, cable, ring, fixing, sideNormal, disc, decal, sidePanel };
}
