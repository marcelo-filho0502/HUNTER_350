import * as T from '../../renderer/geometry.js';
import { factoryFinishes } from '../../data/palette.js';
import { opticalMaterials } from './opticalMaterials.js';

export function createBikeMaterials() {
  const material = (color, metalness = 0.2, roughness = 0.45) =>
    new T.MeshStandardMaterial({ color, metalness, roughness });
  const paint = new T.MeshPhysicalMaterial({color: Number.parseInt(factoryFinishes.paint.slice(1), 16), metalness: .24, roughness: .29, clearcoat: .88});
  const trim = material(Number.parseInt(factoryFinishes.trim.slice(1), 16));
  const seat = material(Number.parseInt(factoryFinishes.seat.slice(1), 16), 0, .85);
  const rim = material(Number.parseInt(factoryFinishes.rim.slice(1), 16), .47, .34);
  const shocks = material(0x777f87, .88, .24);
  const shockBody = material(0x262a2d,.76,.30);
  const exhaust = material(Number.parseInt(factoryFinishes.exhaust.slice(1), 16), .37, .43);
  const exhaustPipe = material(0x252629,.56,.44);
  const exhaustShield = material(exhaust.color.value,.44,.51);
  exhaust.linkedFinish=exhaustShield;
  const rubber = material(0x151719, 0, .88);
  const enamel = material(0x25282a, .09,.56);
  const casting = material(0x282a2c,.27,.64);
  casting.contact=.92;
  const caseCover = material(0x313438,.34,.43);
  caseCover.contact=.54;
  const airboxPlastic = material(0x25272a, 0, .73);
  const gasket = material(0x15171a,0,.87);
  const steel = material(0xadb6bc, .94, .22);
  const alloy = material(0x51565c, .78, .36);
  const glass = material(0xe2e8ea, .36, .17);
  const reflector = material(0xbb641f, .32, .31);
  const bright = material(0xd5dadd, .67, .24);
  const panelInset = material(0x3d4144, .32, .39);
  const machined = material(0x81898f,.89,.28);
  const red = material(0x9c241c);
  const mirrorGlass = new T.MeshPhysicalMaterial({color:0xadb4bd, metalness:1, roughness:.07, mirror:.72});
  const lensShell = new T.MeshPhysicalMaterial({color:0xe5edf4, roughness:.13, opacity:.13});
  const optical = material(0x607389,.65,.17);
  const lensWhite = new T.MeshPhysicalMaterial({color:0xe9eff5, metalness:.1, roughness:.21, emissive:.31});
  const stitching = material(0x575153, 0, .93);
  const optics = opticalMaterials(enamel,gasket);
  const tireRubber = material(0x17191a, 0, .96);
  const gripRubber = material(0x17191a, 0, .91);
  const rotorSteel = material(0x959da5, .88, .44);
  for (const [mat, pattern, scale, amount, bump] of [
    [paint,1,142,.021,.000011], [trim,1,120,.045,.000037],
    [seat,5,165,.10,.000085], [rim,6,95,.055,.000050],
    [airboxPlastic,1,135,.07,.000047], [enamel,1,130,.055,.000052], [panelInset,6,120,.075,.000070],
    [casting,6,88,.13,.000105], [caseCover,6,112,.072,.000061],
    [exhaust,8,105,.04,.000028], [exhaustPipe,8,99,.045,.000027],
    [exhaustShield,1,112,.059,.000038], [shockBody,1,90,.045,.000045],
    [tireRubber,7,124,.071,.000040], [gripRubber,3,19,.19,.00015],
    [rotorSteel,4,110,.08,.000025], [machined,8,112,.064,.000035]
  ]) mat.surface = {pattern, scale, amount, bump};
  return { paint, trim, seat, rim, shocks, shockBody, exhaust, exhaustPipe, exhaustShield, rubber, enamel, casting, caseCover, airboxPlastic, gasket, steel, alloy, glass, reflector, bright, panelInset, machined, red, mirrorGlass, lensShell, optical, lensWhite, stitching, optics, tireRubber, gripRubber, rotorSteel };
}
