import { Group, Mesh, CylinderGeometry, BoxGeometry, SurfaceGeometry } from '../../renderer/geometry.js';

export function setGeometry(build) {
  const group = new Group();
  function mesh(geometry,material,x=0,y=0,z=0) {
    const part = new Mesh(geometry,material);
    part.position.set(x,y,z);
    group.add(part);
    return part;
  }
  function box(x,y,z,w,h,d,material) {
    return mesh(new BoxGeometry(w,h,d),material,x,y,z);
  }
  function cylinder(x,y,z,radius,height,material,axis=[0,1,0],top=radius) {
    const piece=mesh(new CylinderGeometry(top,radius,height,18),material,x,y,z);
    piece.axis=axis;
    return piece;
  }
  function floor(material,d=18) {
    mesh(new SurfaceGeometry(1,1,(u,v)=>[(u-.5)*d,-.001,(v-.5)*d],-1),material);
  }
  build({box,mesh,cylinder,floor});
  return group.children;
}
