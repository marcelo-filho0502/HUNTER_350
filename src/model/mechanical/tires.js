import { CatmullRomCurve3, SurfaceGeometry, Vector3 } from '../../renderer/geometry.js';

import { metroDimensions } from '../bikeAnchors.js';
import { tireModels } from '../../data/runningGearModels.js';

const turn = 2 * Math.PI;
const clamp = (value) => Math.min(1, Math.max(0, value));

export function addTires({ helpers, materials, anchors }, id, preview) {
  const { frontAxle, rearAxle } = anchors;
  for (const [x,height] of preview ? [frontAxle] : [rearAxle,frontAxle])
    addTire(helpers,materials.tireRubber,x,height,x<0,tireModels[id],preview);
}

function addTire({ mesh, curve, decal }, rubber, x, height, rear, model, preview) {
  const halfWidth = metroDimensions.tireWidth[rear ? 'rear' : 'front'] / 2;
  const bead = metroDimensions.rimRadius;
  // Radius and signed half-width, from bead to bead over the tread.
  const { pitch, shoulder, fullness, channels, depth } = model;
  const halfProfile = [
    [height,0],[height-.0025,.35],[height-.011+shoulder,.74],
    [height-.027+shoulder,.99],[height-.048,.96],[bead+.011,.76],[bead+.004,.52]
  ].map(([radius,width],i) => [radius, width*halfWidth*(i < 5 ? 1+fullness : 1)]);
  const profile = new CatmullRomCurve3([
    ...halfProfile.slice(1).reverse().map(([r,z])=>new Vector3(r,-z,0)),
    ...halfProfile.map(([r,z])=>new Vector3(r,z,0))
  ]);
  const repeats = pitch - (rear ? 2 : 0);
  const grooves = (u, v) => {
    const side = Math.abs(v - .5) * 2;
    const phase = u * repeats + (v < .5 ? .49 : 0);
    let relief = 0;
    for (const [start,end,offset,sweep,bend,width,strength] of channels) {
      const path = phase + offset + side*(sweep + side*bend);
      const cut = clamp((width-Math.abs(Math.sin(Math.PI*path)))*9);
      const envelope = clamp((side-start)*30) * clamp((end-side)*30) * clamp(side*30);
      relief = Math.max(relief,cut*envelope*strength);
    }
    return depth*relief;
  };
  function point(u, v, relief = 0, tread = true) {
    const [r,z] = profile.at(v);
    const radius = Math.min(height,r) + relief - (tread ? grooves(u,v) : 0);
    const angle = u * turn;
    return [x+radius*Math.cos(angle),height+radius*Math.sin(angle),z];
  }
  mesh(new SurfaceGeometry(repeats*(preview ? 6 : 12), preview ? 18 : 36, point), rubber, 0,0,0);
  if (preview) return;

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
