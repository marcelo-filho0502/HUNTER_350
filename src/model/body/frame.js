import { addRearShock, addForkLeg } from '../mechanical/suspension.js';

export function addFrame(context) {
  const { helpers, materials, anchors } = context;
  const { box, bar, curve, fixing, sideNormal, disc } = helpers;
  const { enamel, alloy, machined } = materials;
  const { rearAxle, steering, forkSpacing } = anchors;
  for (const z of [-forkSpacing,forkSpacing]) {
    curve([[.395,.87,z],[.34,.70,z],[.27,.42,z],[.11,.34,z],[-.24,.37,z],[-.35,.59,z],[-.48,.78,z]],.024,enamel);
    const swingarm=box(-.442,.373,z*.88,.489,.056,.037,enamel);
    swingarm.rotation.z=.25;
    box(rearAxle[0]+.017,rearAxle[1]+.012,z*.95,.067,.038,.019,enamel).rotation.z=.25;
    fixing('flange',[rearAxle[0],rearAxle[1],z],sideNormal(Math.sign(z)),.013,alloy);
    bar([-.717,.314,z*.94],[-.679,.321,z*.94],.004,machined);
    disc(-.204,.436,z*1.05,.021,.012,alloy);
    addRearShock(context, z);
    addForkLeg(context, z);
  }

  bar(steering[0],steering[1],.035,enamel);
  bar([.484,.772,-forkSpacing],[.484,.772,forkSpacing],.025,enamel);
  bar([.421,.916,-forkSpacing],[.421,.916,forkSpacing],.024,enamel);
  bar([.425,.917,0],[.427,.938,0],.017,machined);
  curve([[.421,.897,0],[.253,.807,0],[-.18,.762,0],[-.39,.755,0]],.029,enamel);
  for (const z of [-forkSpacing,forkSpacing]) {
    bar([.415,.917,z*.76],[.437,.945,z*.76],.017,enamel);
    bar([.422,.941,z*.76],[.439,.942,z*.76],.017,enamel);
  }
}
