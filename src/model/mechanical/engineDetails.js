export function addIgnitionAndStarter({ helpers, materials }) {
  const { box, bar, cable, fixing, sideNormal, disc } = helpers;
  const { rubber, enamel, glass, panelInset, machined } = materials;
  // The starter feed returns behind its cover; the visible upper lead is the ignition lead.
  const starterTerminal=[-.172,.517,.143];
  bar([-.178,.489,.095],[-.169,.491,.147],.031,enamel,.030);
  disc(-.17,.491,.150,.027,.012,panelInset);
  for(const y of [.474,.506]) fixing('hex',[-.171,y,.157],sideNormal(1),.0035);
  bar([-.171,.510,.139],starterTerminal,.008,rubber);
  const harnessGrommet=[-.213,.564,.103];
  bar([-.213,.564,.091],harnessGrommet,.009,enamel);
  cable([starterTerminal,[-.187,.529,.140],[-.205,.546,.128],harnessGrommet],.003,machined);
  const plugSeat=[.065,.648,.081];
  const insulator=[.051,.654,.092];
  const bootTip=[.038,.674,.118];
  fixing('hex',plugSeat,[-.28,.14,1],.0075);
  bar(plugSeat,insulator,.0058,glass);
  bar(insulator,bootTip,.0074,rubber,.0054);
  const coil=[.213,.694,.086];
  const coilTerminal=[.198,.691,.105];
  box(...coil,.035,.025,.024,enamel);
  bar([.218,.694,.087],[.242,.716,.089],.005,enamel);
  bar(coil,coilTerminal,.006,rubber);
  const wireClip=[.136,.694,.115];
  bar([.137,.695,.104],wireClip,.0042,enamel);
  cable([bootTip,[.049,.691,.130],[.091,.696,.129],wireClip,[.169,.693,.109],coilTerminal],.0031,rubber);
}

export function addEngineMounts({ helpers, materials }) {
  const { fixing, sideNormal, sidePanel } = helpers;
  const { enamel, alloy } = materials;
  for(const side of [-1,1]) {
    const z=side*.114;
    sidePanel([[.187,.395,.101],[.222,.412,.114],[.229,.358,.112],[.196,.337,.110]],
      [.208,.378,.122],side,.007,enamel);
    fixing('flange',[.207,.378,z*1.11],sideNormal(side),.008,alloy);
  }
}
