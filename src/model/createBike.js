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
import { addRims } from './mechanical/wheels.js';
import { addBrakes } from './mechanical/brakes.js';
import { addTires } from './mechanical/tires.js';
import { addPlateMount } from './accessories/plateMounts.js';
import { addFrame } from './body/frame.js';
import { addFender, rearFenderMounts } from './body/fenders.js';
import { addIndicators } from './accessories/indicators.js';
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

  addBrakes(context);
  addFrame(context);
  const logo = addTank(context);
  addSeat(context);
  addRearsets(context);
  addAirbox(context);
  addUpperEngine(context);
  addLowerEngine({mesh,bar,fixing,decal},{casting,caseCover,gasket,machined,optical,alloy},drawWordmark);
  addIgnitionAndStarter(context);
  addIntake(context);
  addEngineMounts(context);
  addExhaust({mesh,bar,fixing},{pipe:exhaustPipe,exhaust,shield:exhaustShield,gasket,alloy,machined},bikeAnchors.exhaustPort);
  addRearBrakeControl(context);
  addInstruments(context);
  const mirrorAnchors = addHandlebar(context);
  addRearCarrier(context);
  addTransmission(context);
  addFootControls(context);
  finishFork(context);

  const buildGroup = build => (id, preview = false, options = {}) => {
    const group = new Group();
    build({ ...context, bike:group, helpers: createMeshHelpers(group, materials) }, id, preview, options);
    return group;
  };
  const finishes = { paint, logo, trim, seat, rim, shocks, shockBody, exhaust };
  for (const [part, name] of editableParts) finishes[part].name = name;
  return {
    bike, finishes,
    buildModel: {
      wheels: buildGroup(addRims),
      tires: buildGroup(addTires),
      plate: buildGroup((mount,id,_preview,options) =>
        addPlateMount(mount,rearFenderMounts(bikeAnchors,options.rearFender),id)),
      frontFender: buildGroup((mount,id,_preview,options)=>addFender(mount,id,options,false)),
      rearFender: buildGroup((mount,id,_preview,options)=>addFender(mount,id,options,true)),
      frontIndicators: buildGroup((mount,id,preview,options)=>addIndicators(mount,id,options,false,preview)),
      rearIndicators: buildGroup((mount,id,preview,options)=>addIndicators(mount,id,options,true,preview)),
      tailLight: id => createTailLight(id,tailMount,optics),
      headlight: id => createHeadlight(id,headlamp,forkSpacing,{
        dark:enamel,chrome:machined,reflector:bright,lens:lensShell,optical,white:lensWhite
      }),
      mirrors: id => createMirrors(id,mirrorAnchors,{dark:enamel,chrome:machined,glass:mirrorGlass})
    }
  };
}
