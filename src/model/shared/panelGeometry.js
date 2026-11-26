import { BandedGeometry, interpolate } from '../../renderer/geometry.js';

// Round only the corners of the traced polygon; long faces retain their planes.
export function roundedContour(points, t, rounding=.19) {
  const count=points.length;
  const i=Math.min(count-1,Math.floor(t*count)), f=t*count-i;
  const a=points[i], b=points[(i+1)%count], c=points[(i+2)%count];
  const end=interpolate(a,b,1-rounding), next=interpolate(b,c,rounding);
  if(f<.5) return interpolate(interpolate(a,b,rounding),end,f*2);
  const u=(f-.5)*2;
  return interpolate(interpolate(end,b,u),interpolate(b,next,u),u);
}

// Each ring specifies a scale around the contour center and an absolute depth.
export function panelLoft(outline, center, rings, side, steps = 48) {
  return new BandedGeometry(rings.length - 1, steps, (band, u, v) => {
    const [scale, depth] = interpolate(rings[band], rings[band + 1], u);
    const [x, y] = interpolate(center, roundedContour(outline, v), scale);
    return [x, y, side * depth];
  }, side);
}
