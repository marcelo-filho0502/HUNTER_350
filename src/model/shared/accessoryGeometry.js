import { Group, Mesh, SurfaceGeometry, CylinderGeometry, TubeGeometry, CatmullRomCurve3, Vector3, unit, sub } from '../../renderer/geometry.js';

export function accessoryGeometry() {
  const group = new Group();

  function add(geometry, material, position = [0,0,0]) {
    const mesh = new Mesh(geometry, material);
    mesh.position.set(...position);
    group.add(mesh);
    return mesh;
  }

  return {
    group,add,
    surface: (sample, material, rows = 8, sides = 40, orientation = 1) =>
      add(new SurfaceGeometry(rows, sides, sample, orientation), material),
    bar(from,to,radius,material,endRadius = radius) {
      const direction = sub(to,from);
      const mesh = add(new CylinderGeometry(endRadius,radius,Math.hypot(...direction),12),
        material,from.map((value,i)=>(value+to[i])*.5));
      mesh.axis = unit(direction);
      return mesh;
    },
    tube(points,radius,material) {
      const path = new CatmullRomCurve3(points.map(point=>new Vector3(...point)));
      return add(new TubeGeometry(path,16,radius,8),material);
    }
  };
}
