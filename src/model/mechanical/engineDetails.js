export function addIgnitionAndStarter({ helpers, materials, anchors }) {
  const { box, bar, cable, fixing, sideNormal, disc } = helpers;
  const { rubber, enamel, glass, panelInset, machined } = materials;
  // The starter feed returns behind its cover; the visible upper lead is the ignition lead.
  const starterTerminal=[-.165,.499,.137];
  bar([-.169,.470,.086],[-.163,.471,.143],.031,enamel,.030);
  disc(-.163,.471,.145,.027,.012,panelInset);
  for(const y of [.454,.487]) fixing('hex',[-.163,y,.151],sideNormal(1),.0035);
  bar([-.164,.490,.135],starterTerminal,.008,rubber);
  const harnessGrommet=[-.213,.564,.103];
  bar([-.213,.564,.091],harnessGrommet,.009,enamel);
  cable([starterTerminal,[-.187,.529,.140],[-.205,.546,.128],harnessGrommet],.003,machined);
  const plugSeat=anchors.ignitionSeat;
  const insulator=[.050,.661,.112];
  const bootTip=[.036,.674,.131];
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

export function addEngineMounts({ helpers, materials, anchors }) {
  const { fixing, sideNormal, sidePanel } = helpers;
  const { enamel, alloy } = materials;
  for(const side of [-1,1]) {
    const [x,y,z]=anchors.engineFrontMount;
    sidePanel([[x-.025,y+.020,.102],[x+.022,y+.023,.120],
      [x+.026,y-.019,.140],[x-.018,y-.036,.148]],
      [x,y,.148],side,.007,enamel);
    fixing('flange',[x,y,side*(z+.034)],sideNormal(side),.008,alloy);
  }
}
