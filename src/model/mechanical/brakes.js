import { metroDimensions } from '../bikeAnchors.js';
import { panelLoft } from '../shared/panelGeometry.js';
import { addBrakeRotor } from './brakeRotor.js';

export function addBrakes({ helpers, materials, anchors, brakeFittings }) {
  const { mesh, box, bar, cable, ring, fixing, sideNormal, disc } = helpers;
  const { enamel, alloy, panelInset, machined, rotorSteel, casting } = materials;
  const { frontAxle, rearAxle } = anchors;
  for (const [x,height] of [rearAxle,frontAxle]) {
    const rear = x < 0;
    const polar = (radius,angle,z) => [x+radius*Math.cos(angle),height+radius*Math.sin(angle),z];

    const brakeZ=rear?.078:.071;
    const rotorRadius=metroDimensions.brakeRadius[rear ? 'rear' : 'front'];
    const carrierRadius=rear?.096:.109;
    addBrakeRotor(mesh,rotorSteel,polar,carrierRadius,rotorRadius,brakeZ,rear);
    disc(x,height,brakeZ,.049,.010,enamel);
    for(let i=0;i<6;i++){
      const angle=i*Math.PI/3;
      const strut=box(...polar((.046+carrierRadius)/2,angle,brakeZ),
        carrierRadius-.040,.025,.006,enamel);
      strut.rotation.z=angle;
      fixing('socket',polar(carrierRadius-.010,angle,brakeZ+.0035),sideNormal(1),.005,alloy);
    }
    ring(x,height,brakeZ,carrierRadius-.001,.0034,enamel);
    // Open slots in the ABS tone ring remain visible inside the rotor.
    const absZ=brakeZ+.009, absRingRadius=carrierRadius-.013;
    ring(x,height,absZ,absRingRadius-.005,.0018,machined);
    ring(x,height,absZ,absRingRadius+.005,.0018,machined);
    for(let i=0;i<36;i++){
      const a=i*Math.PI/18;
      const tooth=box(x+absRingRadius*Math.cos(a),height+absRingRadius*Math.sin(a),absZ,
        .013,.0028,.003,machined);
      tooth.rotation.z=a;
    }
    const caliper=[x-(rear?.087:.127),height+(rear?.087:.062),.108];
    brakeFittings[rear ? 'rear' : 'front'] = [caliper[0]-.016,caliper[1]+.022,.117];
    bar([x-.053,height+.044,brakeZ],caliper,.012,enamel,.019);
    const [cx,cy,cz]=caliper;
    const outline=[[-.024,-.010],[-.020,-.025],[.010,-.031],[.024,-.013],
      [.021,.018],[.008,.027],[-.010,.026],[-.026,.014]];
    mesh(panelLoft(outline.map(([dx,dy])=>[cx+dx,cy+dy]).reverse(), [cx,cy],
      [[.78,cz-.017],[1,cz-.009],[1,cz+.006],[.87,cz+.015],[0,cz+.016]],1,32),
      casting,0,0,0);
    box(caliper[0]+.004,caliper[1]-.007,.117,.037,.042,.013,enamel).rotation.z=-.39;
    fixing('socket',[caliper[0]+.013,caliper[1]-.019,.124],sideNormal(1),.0036,machined);
    for(const [dx,dy] of rear ? [[0,0]] : [[-.009,-.012],[.011,.012]]){
      disc(caliper[0]+dx,caliper[1]+dy,.113,.008,.009,panelInset);
    }
    box(caliper[0]-.017,caliper[1]+.008,.118,.009,.014,.006,alloy).rotation.z=-.39;
    // The pickup is attached to the axle bracket beside the ABS ring.
    const pickup=[x+.018,height+Math.sqrt(absRingRadius**2-.018**2),absZ+.004];
    const stay=rear?[x+.072,height+.023,.101]:[x-.035,height+.097,.084];
    bar(stay,pickup,.007,enamel);
    box(...pickup,.016,.014,.015,enamel);
    if(rear){
      cable([pickup,[x+.049,height+.080,.116],[x+.094,height+.067,.128],
        [x+.22,height+.096,.133],[x+.382,height+.136,.134]],.0024);
    }else{
      cable([pickup,[x+.043,height+.091,.128],[x+.028,height+.160,.133],
        [x-.053,height+.221,.130],[x-.094,height+.249,.115]],.0024);
    }
    for (const side of [-1,1]) fixing('flange',[x,height,side*.078],sideNormal(side),.014,alloy);
  }
}
