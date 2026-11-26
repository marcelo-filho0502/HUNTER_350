import { CatmullRomCurve3, SurfaceGeometry, Vector3 } from '../../renderer/geometry.js';

const turn = 2 * Math.PI;
const clamp = (value) => Math.min(1, Math.max(0, value));

export function addTire({ mesh, curve, decal }, rubber, x, height, rear) {
  const halfWidth = rear ? .070 : .055;
  // Radius and signed half-width, from bead to bead over the tread.
  const profile = new CatmullRomCurve3([
    [.220,-.52], [.228,-.76], [height-.048,-.96],
    [height-.027,-.99], [height-.011,-.74], [height-.0025,-.35],
    [height,0], [height-.0025,.35], [height-.011,.74],
    [height-.027,.99], [height-.048,.96], [.228,.76], [.220,.52]
  ].map(([radius, width]) => new Vector3(radius, width * halfWidth, 0)));
  const pitch = rear ? 34 : 36;
  const grooves = (u, v) => {
    const side = Math.abs(v - .5) * 2;
    const phase = u * pitch + (v < .5 ? .49 : 0);
    const cut = (path, width) => clamp((width - Math.abs(Math.sin(Math.PI * path))) * 9);
    const main = cut(phase + side * (.42 + side * 1.8), .30)
      * clamp((side-.05)*22) * clamp((.55-side)*24);
    const branch = cut(phase + .43 + side * .85, .21)
      * clamp((side-.29)*30) * clamp((.56-side)*30);
    return .0026 * Math.max(main, .69 * branch);
  };
  function point(u, v, relief = 0, tread = true) {
    const [r,z] = profile.at(v);
    const radius = r + relief - (tread ? grooves(u,v) : 0);
    const angle = u * turn;
    return [x+radius*Math.cos(angle),height+radius*Math.sin(angle),z];
  }
  mesh(new SurfaceGeometry(pitch*12, 34, point), rubber, 0,0,0);

  const lettering = decal(.173,.021,(ink,w,h)=>{
    ink.fillStyle='#414346';
    ink.font=`600 ${Math.round(h*.56)}px sans-serif`;
    ink.textAlign='center';
    ink.textBaseline='middle';
    ink.fillText(rear?'140/70–17  ·  TUBELESS':'110/70–17  ·  TUBELESS',w/2,h*.54,w*.96);
  });
  for (const side of [-1,1]) {
    const arc = (u, v) => {
      const p = point(.647 + (u-.5)*.115*side, .5 + side*(.447-v*.075), 0, false);
      p[2] += side*.00045;
      return p;
    };
    mesh(new SurfaceGeometry(32, 4, arc), lettering, 0,0,0);

    // Fixed irregular spacing keeps the molded remnants stable during orbit.
    for (let i=0; i<11; i++) {
      const jitter = (Math.sin(i*81.9 + side*3.49 + x*9)*.5+.5);
      const u = (i+jitter*.78+.57+side*.19)/12;
      const v = .5 + side*(.245+jitter*.045);
      const root = point(u,v,-.00035);
      const p = point(u+.0011*(jitter-.27),v+side*.0025,.0011);
      const tip = point(u+.0021*(jitter-.27),v+side*.004,.0021+jitter*.0012);
      curve([root,p,tip],.00032,rubber,2,4);
    }
  }
}
