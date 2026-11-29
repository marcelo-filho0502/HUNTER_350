import { Group } from '../../../renderer/geometry.js';
import { createMeshHelpers } from '../../shared/meshHelpers.js';
import { addNose, addFrontCarrier } from './nose.js';
import { addFuelTank } from './fuelTank.js';
import { addSideFairings, addBelly, addWindscreen, addRiderSeat, addPassengerSeat, addTail, addFender } from './body.js';
import { addTires, addWheels, addBrakes, addSuspension, addSwingarm, addChain } from './runningGear.js';
import { addPowertrain, addExhaust } from './powertrain.js';
import { addHeadlights, addTailLights, addMirrors, addPlate, addCockpit } from './optics.js';
import { createPanigaleMaterials, paintSurface } from './materials.js';

import { addMountInspection, mountingPoint } from './assembly.js';
import { prepareGeometry } from './meshValidation.js';

const tessellation={low:22,balanced:44,high:60,ultra:76};

export function createPanigale959({quality='balanced'}={}) {
  const bike=new Group();
  const m=createPanigaleMaterials();
  const detail=tessellation[quality] ?? tessellation.balanced;
  const helpers=group=>createMeshHelpers({
    add(part) {
      part.geo=prepareGeometry(part.geo);
      group.add(part);
    }
  },{enamel:m.ink,rubber:m.gasket,machined:m.machined});
  const h=helpers(bike);
  const fairings=new Group();
  addNose(helpers(fairings),m,detail);
  addSideFairings(helpers(fairings),m,detail);
  addFuelTank(h,m,detail);
  addRiderSeat(h,m,detail);
  addTail(h,m);
  addPowertrain(h,m);
  addSuspension(h,m);
  addSwingarm(h,m);
  addChain(h,m);
  addBrakes(h,m);
  addTires(h,m,detail);
  addCockpit(h,m);
  addFrontCarrier(h,m,mountingPoint);

  function group(build) {
    return (id,preview=false)=>{
      const part=new Group();
      build(helpers(part),id,part,preview?tessellation.low:detail);
      return part;
    };
  }
  return {
    bike, fairings, finishes:m.finishes,
    buildMountInspection() {
      const markers=new Group();
      addMountInspection(helpers(markers),m.Material);
      return markers;
    },
    applyFinishStyle:id=>paintSurface(m.finishes,id),
    setDashboard(enabled) {m.lcdText.hidden=!enabled;m.lcd.emissive=enabled?.16:0;},
    setTailDemo(mode) {m.tailGlow.emissive={off:0,position:.24,brake:1.95}[mode]??0;},
    buildModel:{
      passenger:group((h,id,_part,n)=>addPassengerSeat(h,m,id,n)),
      exhaust:group((h,id)=>addExhaust(h,m,id)),
      bellyPan:group((h,id)=>addBelly(h,m,id)),
      windscreen:group((h,id,_part,n)=>addWindscreen(h,m,id,n)),
      frontFender:group((h,id,_part,n)=>addFender(h,m,false,id,n)),
      rearFender:group((h,id,_part,n)=>addFender(h,m,true,id,n)),
      wheels:group((h,id,_part,n)=>addWheels(h,m,id,n)),
      headlight:group((h,id,part,n)=>addHeadlights(h,m,part,id,n)),
      tailLight:group((h,id,part)=>addTailLights(h,m,part,id)),
      mirrors:group((h,id,part)=>addMirrors(h,m,part,id)),
      plate:group((h,id,part)=>addPlate(h,m,part,id))
    }
  };
}
