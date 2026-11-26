import { Group } from '../renderer/geometry.js';
import { editableParts } from '../data/palette.js';
import { bikeAnchors } from './bikeAnchors.js';
import { createBikeMaterials } from './materials/bikeMaterials.js';
import { createMeshHelpers } from './shared/meshHelpers.js';
import { drawWordmark } from './shared/wordmark.js';
import { addUpperEngine, addLowerEngine } from './mechanical/engine.js';
import { addExhaust } from './mechanical/exhaust.js';
import { createTailLight } from './accessories/tailLights.js';
import { createHeadlight } from './accessories/headlights.js';
import { createMirrors } from './accessories/mirrors.js';
import { addWheels } from './mechanical/wheels.js';
import { addFrame } from './body/frame.js';
import { addFenders } from './body/fenders.js';
import { addTank } from './body/tank.js';
import { addSeat } from './body/seat.js';
import { addRearsets, addRearBrakeControl, addFootControls } from './mechanical/footControls.js';
import { addAirbox, addIntake } from './mechanical/intake.js';
import { addIgnitionAndStarter, addEngineMounts } from './mechanical/engineDetails.js';
import { addInstruments } from './cockpit/instruments.js';
import { addHandlebar } from './cockpit/handlebar.js';
import { addRearCarrier } from './body/rearCarrier.js';
import { addTransmission } from './mechanical/transmission.js';
import { finishFork } from './mechanical/suspension.js';

export function createBike() {
  const bike = new Group();
  const materials = createBikeMaterials();
  const helpers = createMeshHelpers(bike, materials);
  const context = { bike, materials, helpers, anchors: bikeAnchors, brakeFittings: {} };
  const { tailMount, headlamp, forkSpacing } = bikeAnchors;
  const { paint, trim, seat, rim, shocks, shockBody, exhaust, exhaustPipe, exhaustShield,
    casting, caseCover, gasket, machined, alloy, optical, optics, enamel, bright,
    lensShell, lensWhite, mirrorGlass } = materials;
  const { mesh, bar, fixing, decal } = helpers;

  addWheels(context);
  addFrame(context);
  const rearFender = addFenders(context);
  const logo = addTank(context);
  addSeat(context);
  addRearsets(context);
  addAirbox(context);
  addUpperEngine({mesh,bar,fixing},{casting,caseCover,gasket,machined,alloy});
  addLowerEngine({mesh,bar,fixing,decal},{casting,caseCover,gasket,machined,optical,alloy},drawWordmark);
  addIgnitionAndStarter(context);
  addIntake(context);
  addEngineMounts(context);
  addExhaust({mesh,bar,fixing},{pipe:exhaustPipe,exhaust,shield:exhaustShield,gasket,alloy});
  addRearBrakeControl(context);
  addInstruments(context);
  const mirrorAnchors = addHandlebar(context);
  addRearCarrier(context, rearFender);
  addTransmission(context);
  addFootControls(context);
  finishFork(context);

  const finishes = { paint, logo, trim, seat, rim, shocks, shockBody, exhaust };
  for (const [part, name] of editableParts) finishes[part].name = name;
  return {
    bike, finishes,
    buildModel: {
      tailLight: id => createTailLight(id,tailMount,optics),
      headlight: id => createHeadlight(id,headlamp,forkSpacing,{
        dark:enamel,chrome:machined,reflector:bright,lens:lensShell,optical,white:lensWhite
      }),
      mirrors: id => createMirrors(id,mirrorAnchors,{dark:enamel,chrome:machined,glass:mirrorGlass})
    }
  };
}
