import { metroDimensions } from '../bikeAnchors.js';
import { rimModels } from '../../data/runningGearModels.js';
import * as T from '../../renderer/geometry.js';

export function addRims({ helpers, materials, anchors }, id, preview) {
  const { mesh, bar, ring, disc } = helpers;
  const { paint, rim, enamel, alloy, machined } = materials;
  const model = rimModels[id];
  const { frontAxle, rearAxle } = anchors;
  for (const [x,height] of preview ? [frontAxle] : [rearAxle,frontAxle]) {
    const rear = x < 0;
    const polar = (radius,angle,z) => [x+radius*Math.cos(angle),height+radius*Math.sin(angle),z];
    const halfBarrel = rear ? .051 : .041;
    const inner = model.innerRadius;
    const bead = metroDimensions.rimRadius;
    const profile = [
      [.211,-halfBarrel+.003],[bead,-halfBarrel],[.226,-halfBarrel],
      [.230,-halfBarrel+.003],[.230,-halfBarrel+.007],[.222,-halfBarrel+.012],
      [inner,0],[.222,halfBarrel-.012],[.230,halfBarrel-.007],[.230,halfBarrel-.003],
      [.226,halfBarrel],[bead,halfBarrel],[.211,halfBarrel-.003],[inner-.009,0],[.211,-halfBarrel+.003]
    ];
    mesh(new T.BandedGeometry(profile.length-1,96,(band,u,v)=>{
      const [radius,z] = T.interpolate(profile[band],profile[band+1],u);
      return polar(radius, v*2*Math.PI, z);
    },-1),rim,0,0,0);
    for (const side of model.stripe ? [-1,1] : []) {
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

    for (let i = 0; i < model.count; i++) {
      for (const taper of model.spokes) {
        const angle = i * 2*Math.PI / model.count;
        const centerline = new T.CatmullRomCurve3(taper.map(([r,sweep,w]) =>
          new T.Vector3(r,sweep,w)));
        const depth = new T.CatmullRomCurve3(taper.map(([,,,d]) => new T.Vector3(d,0,0)));
        mesh(new T.SurfaceGeometry(8,12,(u,v)=>{
          const [radius,sweep,width] = centerline.at(u);
          const [thickness] = depth.at(u);
          const section = v*2*Math.PI;
          const rounded = value => Math.sign(value)*Math.abs(value)**model.roundness;
          return polar(radius,angle+sweep+rounded(Math.cos(section))*width/radius,
            rounded(Math.sin(section))*thickness);
        },-1),rim,0,0,0);
      }
    }
  }
}
