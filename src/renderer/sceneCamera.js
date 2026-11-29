import { cross, dot, sub, unit } from './geometry.js';
import { bikeAnchors } from '../model/bikeAnchors.js';

const wallClearance = .17;
const framePoints = [
  ...[bikeAnchors.frontAxle,bikeAnchors.rearAxle].map(([x])=>[x,0,0]),
  // Upper envelope of the tallest supported mirrors.
  [.46,1.26,-.40], [.46,1.26,.40]
];

export function sceneCamera(camera, aspect, current, previous, mix=1, bikeBounds) {
  const fit = Math.max(2.20, camera.frameWidth/aspect);
  const requested = (fit*(1-camera.cockpit)+.74*camera.cockpit)/camera.zoom;
  const radius = Math.min(current.radius ?? 18,previous?.radius ?? 18);
  const horizontal = Math.cos(camera.elevation);
  const sinAzimuth = Math.sin(camera.azimuth);
  const orbitX = sinAzimuth*horizontal, orbitZ = Math.cos(camera.azimuth)*horizontal;
  const aim = [camera.x,camera.height,camera.z];
  let distance = Math.min(requested,radius-Math.hypot(camera.x,camera.z)*.42);
  for (const bounds of [current.cameraBounds ?? current.bounds,previous?.cameraBounds ?? previous?.bounds]) {
    if (!bounds) continue;
    for (const [axis,origin,direction] of [['x',aim[0],orbitX],['z',aim[2],orbitZ]]) {
      if (Math.abs(direction)<.0001) continue;
      const edge = direction>0 ? bounds[axis][1]-wallClearance : bounds[axis][0]+wallClearance;
      distance = Math.min(distance,(edge-origin)/direction);
    }
  }
  const floor = Math.max(camera.eyeFloor,current.cameraFloor ?? -10,previous?.cameraFloor ?? -10);
  const ceiling = Math.min(current.ceiling ?? 20,previous?.ceiling ?? 20);
  const eye = [
    aim[0]+orbitX*distance,
    Math.min(ceiling,Math.max(floor,aim[1]+Math.sin(camera.elevation)*distance)),
    aim[2]+orbitZ*distance
  ];
  const forward = unit(sub(aim,eye)), right = unit(cross(forward,[0,1,0]));
  const up = cross(right,forward);

  function sceneLens(profile) {
    const scale = profile?.lensScale ?? 1;
    const endScale = profile?.endLensScale ?? scale;
    return scale+(endScale-scale)*sinAzimuth**4;
  }
  const lensScale = sceneLens(previous)*(1-mix)+sceneLens(current)*mix;
  let focal = Math.max(.4,distance/requested)*lensScale/Math.tan(camera.fov*Math.PI/360);

  // Keep tyres and mirrors within the frame in centered general views.
  // Detail views and the headlight test retain their own framing and zoom.
  const garageFraming = (current.bounds ? mix : 0)+(previous?.bounds ? 1-mix : 0);
  if (garageFraming && camera.zoom<=1.10 && !camera.cockpit && Math.hypot(camera.x,camera.z)<.01) {
    let limit = focal;
    const points=bikeBounds
      ? [bikeBounds[0],bikeBounds[3]].flatMap(x=>[bikeBounds[1],bikeBounds[4]].flatMap(y=>
        [bikeBounds[2],bikeBounds[5]].map(z=>[x,y,z])))
      : framePoints;
    for (const point of points) {
      const delta = sub(point,eye);
      const vertical = Math.abs(dot(delta,up));
      const depth = dot(delta,forward);
      if (vertical>.001 && depth>.05) limit = Math.min(limit,.93*depth/vertical);
    }
    focal += (limit-focal)*garageFraming;
  }
  return {eye,forward,right,up,focal,distance};
}
