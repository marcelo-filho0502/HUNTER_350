const millimeters = (value, confidence = 'VERIFIED') => ({value, unit:'mm', confidence});
const verified = (value, unit) => ({value, unit, confidence:'VERIFIED'});

export const dimensionalManifest = {
  length:millimeters(2056), wheelbase:millimeters(1431), height:millimeters(1115),
  width:millimeters(746), seatHeight:millimeters(830),
  rimDiameter:millimeters(17*25.4,'DERIVED'),
  frontRimWidth:millimeters(3.5*25.4,'DERIVED'),
  rearRimWidth:millimeters(5.5*25.4,'DERIVED'),
  frontTireWidth:millimeters(120,'DERIVED'), rearTireWidth:millimeters(180,'DERIVED'),
  frontTireRadius:millimeters(17*25.4/2+120*.70,'DERIVED'),
  rearTireRadius:millimeters(17*25.4/2+180*.60,'DERIVED'),
  frontTire:verified('120/70 ZR17','designation'), rearTire:verified('180/60 ZR17','designation'),
  rake:verified(24,'deg'), trail:millimeters(96), frontRotor:millimeters(320),
  rearRotor:millimeters(245), forkStanchion:millimeters(43),
  tankVolume:verified(17,'L'), displacement:verified(955,'cm³'),
  countershaftTeeth:verified(15,'count'), rearSprocketTeeth:verified(43,'count'),
  frontPanelThickness:{...millimeters(3.6,'ESTIMATED'),source:'Estimativa de modelagem'},
  opticalDepth:{...millimeters(51,'ESTIMATED'),source:'Estimativa de modelagem'},
  bodyPanelFactoryThickness:{value:null,unit:'mm',confidence:'UNKNOWN',source:null}
};
for (const item of Object.values(dimensionalManifest)) {
  item.source ??= item.confidence==='UNKNOWN'?null:'Ducati Superbike MY2016, pp. 34–35';
  Object.freeze(item);
}
Object.freeze(dimensionalManifest);

// Lengths are expressed in meters at the mesh and rendering boundary.
export const dimensions = Object.freeze(Object.fromEntries(Object.entries(dimensionalManifest)
  .filter(([,item])=>item.confidence==='VERIFIED'||item.confidence==='DERIVED')
  .map(([key,item])=>[key,item.unit==='mm'?item.value/1000:item.value])));
