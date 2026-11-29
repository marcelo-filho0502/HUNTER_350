import { dimensions } from './dimensions.js';
export { dimensions };

const d = dimensions;
const frontAxle = [d.wheelbase / 2, d.frontTireRadius, 0];
const rearAxle = [-d.wheelbase / 2, d.rearTireRadius, 0];
const rake = d.rake * Math.PI / 180;
const steerAt = y => frontAxle[0] + d.trail - y * Math.tan(rake);
const forkAt = (y, side) => [frontAxle[0] - (y - frontAxle[1]) * Math.tan(rake), y, side * .096];
const pair = (x,y,z) => [[x,y,-z],[x,y,z]];

export const anchors = Object.freeze({
  frontAxle, rearAxle, forkAt,
  steeringHead: [steerAt(.842),.842,0],
  upperTripleClamp: [steerAt(.938),.938,0],
  lowerTripleClamp: [steerAt(.755),.755,0],
  forkMounts: [-1,1].map(side=>forkAt(.95,side)),
  frontBrakeMounts: pair(.584,.364,.077),
  swingarmPivot: [-.208,.484,0],
  engineCenter: [-.07,.455,0],
  frontCylinder: [.164,.50,0],
  rearCylinder: [-.119,.675,0],
  radiatorMounts: pair(.369,.607,.148),
  shockMountUpper: [-.275,.655,-.112],
  shockMountLower: [-.461,.548,-.120],
  fuelTankMount: [0,.962,0],
  riderSeatMount: [-.355,d.seatHeight,0],
  passengerSeatMount: [-.765,.987,0],
  noseMount: [.805,.835,0],
  fairingMounts: pair(.154,.789,.205),
  windscreenMounts: pair(.687,.956,.11),
  headlightMounts: pair(.785,.840,.125),
  mirrorMounts: pair(.578,.998,.137),
  tailLightMounts: pair(-.864,.929,.078),
  indicatorMounts: pair(-.957,.854,.132),
  footpegMounts: pair(-.26,.491,.195),
  exhaustPorts: [[.215,.442,.015],[-.192,.696,.042]],
  exhaustMounts: [[-.51,.536,.223],[-.56,.625,.225]],
  plateMount: [frontAxle[0]+d.frontTireRadius-d.length,.614,0]
});
