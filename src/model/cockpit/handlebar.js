import * as T from '../../renderer/geometry.js';

export function addHandlebar(context) {
  const { helpers, materials, anchors, bike, brakeFittings } = context;
  const { mesh, box, bar, curve, cable, fixing } = helpers;
  const { rubber, enamel, steel, alloy, panelInset, machined, red, gripRubber } = materials;
  const { tailMount, frontIndicatorMount, rearIndicatorOffset } = anchors;
  const mirrorAnchors = [];
  // The grip axes sweep toward the rider from the fixed center clamps.
  const gripSetback=.084;
  const bend=[
    [.444,.935,.091],[.392,.964,.174],
    [.410-gripSetback,1.003,.265],[.386-gripSetback,1.014,.372]
  ];
  const left=bend.toReversed().map(([x,y,z])=>[x,y,-z]);
  curve([...left,...bend],.012,enamel);
  for(const s of [-1,1]){
    const onBar=([x,y,z])=>[x-gripSetback,y+.019,z+s*.050];
    const cockpitStart=bike.children.length;
    bar([.41,.984,s*.215],[.386,.995,s*.322],.020,gripRubber,.0205);
    bar([.411,.983,s*.214],[.409,.985,s*.225],.0225,rubber);
    bar([.389,.995,s*.312],[.386,.995,s*.320],.022,rubber);
    mirrorAnchors.push({
      stem:onBar([.408,.983,s*.208]),
      end:onBar([.385,.996,s*.327])
    });
    const leverPivot=[.431,.994,s*(s>0?.206:.209)];
    // Plan-view stations specify both edges of a forged blade independently.
    const blade = s>0 ? [
      [.202,.420,.443,.0066],[.218,.425,.446,.0062],[.239,.441,.454,.0052],
      [.268,.444,.455,.0046],[.301,.438,.449,.0042],[.324,.431,.444,.0041],
      [.336,.427,.445,.0046],[.343,.435,.435,0]
    ] : [
      [.205,.421,.443,.0067],[.220,.424,.444,.0062],[.244,.437,.450,.0052],
      [.271,.440,.451,.0046],[.303,.435,.447,.0042],[.324,.428,.443,.0041],
      [.335,.422,.442,.0046],[.342,.431,.431,0]
    ];
    const profile=new T.CatmullRomCurve3(blade.map(([z,left,right])=>new T.Vector3(z,left,right)));
    const leverSurface=(u,v)=>{
      const [z,left,right]=profile.at(u);
      const scaled=u*(blade.length-1);
      const i=Math.min(blade.length-2,Math.floor(scaled));
      const t=scaled-i;
      const height=blade[i][3]+(blade[i+1][3]-blade[i][3])*t;
      const angle=v*Math.PI*2;
      const section=n=>Math.sign(n)*Math.abs(n)**.53;
      return [(left+right)*.5+Math.max(0,(right-left)*.5)*section(Math.cos(angle)),
        .995-.005*u+height*section(Math.sin(angle)),s*z];
    };
    const perch=[.419,.989,s*.209];
    bar(perch,leverPivot,.012,enamel,.010);
    bar([leverPivot[0],.981,leverPivot[2]],[leverPivot[0],1.003,leverPivot[2]],.008,enamel);
    bar([leverPivot[0],1.002,leverPivot[2]],[leverPivot[0],1.005,leverPivot[2]],.005,steel);
    mesh(new T.SurfaceGeometry(22,12,leverSurface,s),machined,0,0,0);
    bar([.387,.995,s*.318],[.385,.996,s*.344],.017,enamel,.014);
    fixing('socket',[.385,.996,s*.345],[0,0,s],.0035,machined);
    const switchCenter=[.410,1.010,s*.197];
    bar([switchCenter[0],1.005,switchCenter[2]],[switchCenter[0],1.016,switchCenter[2]],.010,s>0?red:enamel);
    box(.413,1.018,s*.197,.011,.004,.006,enamel);
    const hoseOrigin=[.458,1.010,.193];
    const clutchOrigin=[.440,.994,-.190];
    const loomOrigin=[.393,.975,s*.189];
    if(s>0){
      box(.441,1.017,.184,.044,.028,.040,enamel);
      box(.441,1.030,.184,.047,.006,.043,panelInset);
      for(const z of [.169,.199]) bar([.447,1.033,z],[.447,1.036,z],.003,machined);
    }else{
      const charger=box(.406,.965,-.205,.027,.020,.030,enamel);
      charger.rotation.z=-.18;
      box(.391,.967,-.205,.004,.009,.018,machined).rotation.z=-.18;
      box(.389,.967,-.205,.002,.003,.011,enamel).rotation.z=-.18;
      box(.384,.988,-.196,.004,.010,.018,panelInset);
      bar(leverPivot,clutchOrigin,.006,machined,.004);
    }
    box(.409,.989,s*.207,.038,.039,.056,enamel);
    box(.409,1.011,s*.196,.015,.008,.014,s>0?red:alloy);
    const screw=[.400,1.009,s*.224];
    fixing('screw',screw,[0,1,0],.003,enamel);
    box(.393,.988,s*.187,.006,.010,.011,s>0?enamel:panelInset);
    for (const part of bike.children.slice(cockpitStart)) {
      part.position.set(...onBar([part.position.x,part.position.y,part.position.z]));
    }
    if(s>0){
      const origin=onBar(hoseOrigin);
      const guide=[.544,.575,.142];
      bar(onBar([.448,1.010,.192]),origin,.006,machined);
      cable([origin,[.413,.994,.219],[.507,.890,.163],[.522,.753,.140],
        guide,[.570,.458,.151],brakeFittings.front],.0035,machined);
      bar([.549,.575,.100],guide,.004,enamel);
    }else{
      const actuatorBase=[-.046,.521,-.124];
      const actuator=[-.025,.542,-.142];
      const stop=[.023,.572,-.162];
      bar([-.046,.512,-.108],actuatorBase,.013,enamel);
      bar(actuatorBase,actuator,.006,alloy);
      bar([.025,.567,-.117],stop,.006,enamel);
      cable([onBar(clutchOrigin),[.405,.979,-.214],[.477,.880,-.143],
        [.410,.797,-.171],[.319,.687,-.176],[.135,.593,-.170],stop,actuator],.0035,machined);
    }
    const harnessMount=[.443,.847,s*.127];
    bar([.446,.847,s*.105],harnessMount,.006,enamel);
    cable([onBar(loomOrigin),[.362,.949,s*.206],[.427,.890,s*.151],harnessMount],.003);
    const frontMount=[.491,.873,s*.089];
    const frontCase=[frontIndicatorMount[0],frontIndicatorMount[1],s*frontIndicatorMount[2]];
    bar([.498,.861,s*.078],frontMount,.012,enamel);
    bar(frontMount,frontCase,.008,enamel);
    fixing('flange',[frontMount[0],frontMount[1],frontMount[2]+s*.007],[0,.1,s],.0047,alloy);
    bar([-.744,.788,s*.073],[tailMount[0],tailMount[1],s*.075],.012,enamel);
    bar([tailMount[0],tailMount[1],s*.067],
      [tailMount[0]+rearIndicatorOffset[0],tailMount[1],s*rearIndicatorOffset[2]],.008,enamel);
    fixing('socket',[.482,.824,s*.104],[.07,-.06,s],.007,alloy);
  }
  return mirrorAnchors;
}
