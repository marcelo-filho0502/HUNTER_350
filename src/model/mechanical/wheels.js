import { addTire } from './tires.js';
import { addBrakeRotor } from './brakeRotor.js';
import * as T from '../../renderer/geometry.js';

export function addWheels({ helpers, materials, anchors, brakeFittings }) {
  const { mesh, box, bar, cable, ring, fixing, sideNormal, disc, decal } = helpers;
  const { paint, rim, enamel, alloy, panelInset, machined, tireRubber, rotorSteel } = materials;
  const { frontAxle, rearAxle } = anchors;
  for (const [x,height] of [rearAxle,frontAxle]) {
    const rear = x < 0;
    const polar = (radius,angle,z) => [x+radius*Math.cos(angle),height+radius*Math.sin(angle),z];
    addTire(helpers, tireRubber, x, height, rear);

    const halfBarrel = rear ? .051 : .041;
    const profile = [
      [.211,-halfBarrel+.003],[.216,-halfBarrel],[.226,-halfBarrel],
      [.230,-halfBarrel+.003],[.230,-halfBarrel+.007],[.222,-halfBarrel+.012],
      [.217,0],[.222,halfBarrel-.012],[.230,halfBarrel-.007],[.230,halfBarrel-.003],
      [.226,halfBarrel],[.216,halfBarrel],[.211,halfBarrel-.003],[.208,0],[.211,-halfBarrel+.003]
    ];
    mesh(new T.BandedGeometry(profile.length-1,96,(band,u,v)=>{
      const [radius,z] = T.interpolate(profile[band],profile[band+1],u);
      return polar(radius, v*2*Math.PI, z);
    },-1),rim,0,0,0);
    for (const side of [-1,1]) {
      const stripe = (u,v) => polar(.2195+.0046*v,-2.53+.53*u,side*(halfBarrel+.00035));
      mesh(new T.SurfaceGeometry(26,1,stripe,-side),paint,0,0,0);
    }

    bar([x+.218,height+.008,halfBarrel],[x+.210,height+.008,halfBarrel+.014],.004,enamel);
    bar([x+.210,height+.008,halfBarrel+.014],[x+.207,height+.008,halfBarrel+.019],.003,machined);
    disc(x,height,0,.056,.096,rim);
    for(const side of [-1,1]){
      bar([x,height,side*.038],[x,height,side*.058],.062,rim,.042);
      bar([x,height,side*.057],[x,height,side*.071],.032,alloy,.027);
      ring(x,height,side*.071,.024,.0014,machined);
    }

    for (let i=0;i<10;i++) {
      const angle=i*Math.PI/5;
      const taper = [[.044,.001,.013,.023],[.067,.003,.011,.022],
        [.136,.008,.0084,.016],[.195,.013,.0072,.014],[.217,.015,.010,.019]];
      mesh(new T.BandedGeometry(taper.length-1,12,(index,u,v)=>{
        const [radius,sweep,width,depth] = T.interpolate(taper[index],taper[index+1],u);
        const section = v*2*Math.PI;
        const rounded = value=>Math.sign(value)*Math.abs(value)**.46;
        return polar(radius,angle+sweep+rounded(Math.cos(section))*width/radius,
          rounded(Math.sin(section))*depth);
      },-1),rim,0,0,0);
    }

    const brakeZ=rear?.078:.071;
    const rotorRadius=rear?.135:.150;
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
    const caliper=[x-.087,height+(rear?.087:.110),.108];
    brakeFittings[rear ? 'rear' : 'front'] = [caliper[0]-.016,caliper[1]+.022,.117];
    bar([x-.053,height+.044,brakeZ],caliper,.012,enamel,.019);
    box(...caliper,.044,.052,.026,panelInset).rotation.z=-.39;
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
