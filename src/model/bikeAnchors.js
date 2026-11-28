// Metro de primeira geração. Medidas em metros, exceto as capacidades.
const rimRadius = 17 * .0254 / 2;
const tireWidth = { front: .110, rear: .140 };
const tireAspect = .70;

export const metroDimensions = {
  wheelbase: 1.370,
  length: 2.100,
  width: .800,
  height: 1.055,
  riderSeatHeight: .790,
  rimRadius,
  tireWidth,
  tireRadius: {
    front: rimRadius + tireAspect * tireWidth.front,
    rear: rimRadius + tireAspect * tireWidth.rear
  },
  brakeRadius: { front: .150, rear: .135 },
  forkDiameter: .041
};

const halfWheelbase = metroDimensions.wheelbase / 2;
const ground = 0;

export const bikeAnchors = {
  frontAxle: [halfWheelbase, ground + metroDimensions.tireRadius.front, 0],
  rearAxle: [-halfWheelbase, ground + metroDimensions.tireRadius.rear, 0],
  frontIndicatorMount: [.532,.870,.129],
  rearIndicatorOffset: [-.011,0,.119],
  tailMount: [-.808,.750,0],
  steering: [[.438,.921,0],[.490,.807,0]],
  forkSpacing: .101,
  forkSeal: [.565,.580],
  forkTop: [.418,.925],
  rearShock: { lower: [-.641,.356], upper: [-.444,.773] },
  swingarmPivot: [-.204,.436],
  tankSeatJunction: [-.183,.786],
  exhaustPort: [.203,.594,.061],
  intakePort: [-.020,.616,-.006],
  ignitionSeat: [.061,.657,.100],
  engineFrontMount: [.224,.381,.122],
  countershaft: [-.216,.415,-.100],
  cockpit: [.403,1.010,0],
  motor: [.026,.439,0],
  fuelTank: [.086,.809,0],
  muffler: [-.392,.279,.155],
  headlamp: [.598,.899,0],
};
