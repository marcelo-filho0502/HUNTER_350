import * as T from '../../renderer/geometry.js';

export function addTransmission({ helpers, materials, anchors }) {
  const { curve, fixing, sideNormal, disc, sidePanel } = helpers;
  const { enamel, alloy } = materials;
  const { rearAxle } = anchors;
  // Chain and sprocket sit opposite the silencer.
  disc(rearAxle[0],rearAxle[1],-.088,.101,.012,alloy);
  disc(-.219,.421,-.088,.050,.012,enamel);
  const chainPath=[
    [-.714,.410,-.100],[-.593,.410,-.100],[-.363,.449,-.100],[-.219,.470,-.100],
    [-.171,.421,-.100],[-.219,.371,-.100],[-.517,.252,-.100],
    [-.686,.211,-.100],[-.780,.266,-.100],[-.781,.348,-.100],[-.714,.410,-.100]
  ];
  curve(chainPath,.007,enamel,72);
  const links=new T.CatmullRomCurve3(chainPath.map(p=>new T.Vector3(...p)));
  for (let i=0;i<42;i++) {
    const [x,y,z]=links.at(i/42);
    disc(x,y,z,.004,.017,alloy);
  }
  sidePanel([
    [-.276,.489,.087],[-.489,.458,.089],[-.676,.436,.099],[-.762,.418,.101],
    [-.781,.387,.100],[-.642,.402,.108],[-.43,.428,.105],[-.273,.457,.091]
  ],[-.499,.435,.110],-1,.008,enamel);
  for(const [x,y] of [[-.334,.467],[-.644,.420]]){
    fixing('hex',[x,y,-.108],sideNormal(-1),.005,alloy);
  }
}
