import { BandedGeometry, interpolate } from '../../renderer/geometry.js';
import { addRearShock, addForkLeg } from '../mechanical/suspension.js';

export function addFrame(context) {
  const { helpers, materials, anchors } = context;
  const { mesh, bar, curve, fixing, sideNormal, disc } = helpers;
  const { enamel, alloy, machined } = materials;
  const { rearAxle, steering, forkSpacing, swingarmPivot } = anchors;
  for (const z of [-forkSpacing,forkSpacing]) {
    curve([[.395,.87,z],[.355,.710,z],[.288,.465,z],[.236,.355,z],
      [.134,.258,z],[-.065,.252,z],[-.194,.333,z],[-.273,.517,z],
      [-.365,.647,z],[-.454,.742,z]],.021,enamel);
    const [shockX,shockY]=anchors.rearShock.upper;
    curve([[-.171,.727,z*.70],[-.338,.709,z*.88],[shockX,shockY-.021,z],
      [-.602,.744,z],[-.720,.751,z*.88],[-.774,.775,z*.55]],.013,enamel);
    // Pressed and welded swingarm tapers into the axle adjuster.
    const arm=[
      [rearAxle[0]-.028,rearAxle[1]-.004,.015,.012],
      [rearAxle[0]-.018,rearAxle[1]-.001,.022,.016],
      [rearAxle[0]+.053,rearAxle[1]+.019,.024,.019],
      [-.390,.378,.028,.021],[swingarmPivot[0]-.023,swingarmPivot[1]-.005,.030,.024],
      [...swingarmPivot,0,0]
    ];
    mesh(new BandedGeometry(arm.length-1,16,(band,u,v)=>{
      const [x,y,halfHeight,halfWidth]=interpolate(arm[band],arm[band+1],u);
      const a=v*2*Math.PI;
      const round=n=>Math.sign(n)*Math.abs(n)**.42;
      return [x,y+halfHeight*round(Math.cos(a)),z*.90+halfWidth*round(Math.sin(a))];
    },-1),enamel,0,0,0);
    fixing('flange',[rearAxle[0],rearAxle[1],z],sideNormal(Math.sign(z)),.013,alloy);
    bar([-.717,.314,z*.94],[-.679,.321,z*.94],.004,machined);
    disc(...swingarmPivot,z*1.05,.021,.012,alloy);
    disc(...swingarmPivot,z*1.13,.011,.009,machined);
    addRearShock(context, z);
    addForkLeg(context, z);
  }

  bar(steering[0],steering[1],.035,enamel);
  for (const z of [-forkSpacing,forkSpacing]) {
    curve([[.391,.864,z],[.416,.877,z*.82],[.427,.884,z*.52]],.0036,enamel,8,6);
    curve([[-.458,.747,z],[-.430,.747,z],[-.402,.741,z*.94]],.0035,enamel,8,6);
  }
  bar([.484,.772,-forkSpacing],[.484,.772,forkSpacing],.025,enamel);
  bar([.421,.916,-forkSpacing],[.421,.916,forkSpacing],.024,enamel);
  bar([.425,.917,0],[.427,.938,0],.017,machined);
  curve([[.421,.897,0],[.253,.781,0],[-.18,.727,0],[-.39,.710,0]],.029,enamel);
  for (const z of [-forkSpacing,forkSpacing]) {
    bar([.415,.917,z*.76],[.437,.945,z*.76],.017,enamel);
    bar([.422,.941,z*.76],[.439,.942,z*.76],.017,enamel);
  }
}
