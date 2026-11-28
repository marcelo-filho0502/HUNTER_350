import * as T from '../../renderer/geometry.js';

export function addTransmission({ helpers, materials, anchors }) {
  const { mesh, bar, fixing, sideNormal, disc, sidePanel } = helpers;
  const { enamel, casting, alloy, machined } = materials;
  const { rearAxle } = anchors;
  const rear=[rearAxle[0],rearAxle[1],-.100], front=anchors.countershaft;
  const rearRadius=.101, frontRadius=.043;
  const turn=2*Math.PI;
  const pitchAngle=Math.atan2(front[1]-rear[1],front[0]-rear[0]);
  const tangentAngle=Math.acos((rearRadius-frontRadius)/T.length(T.sub(front,rear)));
  const upper=pitchAngle+tangentAngle, lower=pitchAngle-tangentAngle;
  const polar=(center,r,a)=>[center[0]+r*Math.cos(a),center[1]+r*Math.sin(a),center[2]];
  const line=(a,b)=>[T.length(T.sub(b,a)), t=>T.interpolate(a,b,t)];
  const arc=(p,r,from,to)=>[r*(from-to), t=>polar(p,r,from+(to-from)*t)];
  const runs=[
    line(polar(rear,rearRadius,upper),polar(front,frontRadius,upper)),
    arc(front,frontRadius,upper,lower),
    line(polar(front,frontRadius,lower),polar(rear,rearRadius,lower)),
    arc(rear,rearRadius,lower,upper-turn)
  ];
  const total=runs.reduce((sum,[length])=>sum+length,0);
  function chainPoint(distance) {
    let d=(distance+total)%total;
    for(const [length,at] of runs){
      if(d<=length) return at(d/length);
      d-=length;
    }
    return runs[0][1](0);
  }

  // Teeth meet the rollers halfway between consecutive pin centers.
  const links=Math.round(total/.015875/2)*2;
  const pitch=total/links;
  const teeth=Math.round(turn*rearRadius/pitch);
  const profile=[[.055,-.006],[.091,-.006],[.098,-.003],[.098,.003],[.091,.006],[.055,.006]];
  mesh(new T.BandedGeometry(profile.length-1,teeth*4,(band,u,v)=>{
    const [radius,depth]=T.interpolate(profile[band],profile[band+1],u);
    const phase=(v*teeth)%1;
    const tooth=Math.min(1,Math.max(0,(Math.abs(phase-.5)-.21)*12));
    return polar(rear,radius-.005*tooth*Math.max(0,(radius-.090)/.008),v*turn)
      .map((p,i)=>i===2?p+depth:p);
  },-1),alloy,0,0,0);
  disc(rear[0],rear[1],-.092,.056,.015,casting);
  disc(front[0],front[1],-.096,frontRadius-.003,.011,enamel);
  for(let i=0;i<6;i++){
    const [x,y]=polar(rear,.048,i*turn/6);
    fixing('flange',[x,y,-.101],sideNormal(-1),.0055,machined);
  }

  for(let i=0;i<links;i++){
    const from=chainPoint(i*pitch), to=chainPoint((i+1)*pitch);
    const zOffset=i%2===0?.0065:.0045;
    disc(...from,.0031,.016,machined);
    for(const side of [-1,1]){
      const offset=point=>[point[0],point[1],point[2]+side*zOffset];
      bar(offset(from),offset(to),.0029,i%2===0?alloy:casting);
    }
  }
  sidePanel([
    [-.276,.489,.087],[-.489,.458,.089],[-.676,.436,.099],[-.762,.418,.101],
    [-.781,.387,.100],[-.642,.402,.108],[-.43,.428,.105],[-.273,.457,.091]
  ],[-.499,.435,.110],-1,.008,enamel);
  for(const [x,y] of [[-.334,.467],[-.644,.420]]){
    fixing('hex',[x,y,-.108],sideNormal(-1),.005,alloy);
  }
}
