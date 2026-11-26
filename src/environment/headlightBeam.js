import { unit } from '../renderer/geometry.js';

const direction = unit([1, -.61, 0]);

// Linear RGB approximations of warm halogen, neutral white and cool white.
const warm = [1, .68, .40];
const neutral = [1, .88, .76];
const cool = [.82, .90, 1];

// Tint, intensity, range in metres, horizontal and vertical spread.
const profiles = {
  original: [warm, 1.05, 3.5, .38, .22],
  modernLed: [cool, 1.20, 4.1, .44, .18],
  angelEyes: [neutral, 1.02, 3.8, .31, .18],
  dualProjector: [cool, 1.22, 4.1, .43, .19],
  scrambler: [warm, .86, 3.3, .38, .22],
  classicChrome: [warm, 1.09, 3.6, .40, .23],
  horizontalLed: [cool, 1.17, 4, .49, .15],
  bates: [warm, .77, 3, .30, .21],
  oval: [neutral, 1.10, 3.9, .50, .19]
};

export function headlightBeam(id, origin) {
  const [color, power, range, horizontal, vertical] = profiles[id];
  return { origin, direction, color, power, range, horizontal, vertical };
}
