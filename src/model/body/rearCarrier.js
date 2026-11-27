export function addRearCarrier({ helpers, materials, anchors }) {
  const { bar, fixing } = helpers;
  const { enamel } = materials;
  const { tailMount } = anchors;
  // A round rear lamp sits on the same carrier as the two indicators.
  bar([tailMount[0],tailMount[1],-.092],[tailMount[0],tailMount[1],.092],.014,enamel);
  bar([-.715,.775,0],tailMount,.018,enamel);
  for (const side of [-1,1])
    fixing('socket',[tailMount[0]+.002,tailMount[1]-.013,side*.066],[0,-1,0],.004,enamel);
}
