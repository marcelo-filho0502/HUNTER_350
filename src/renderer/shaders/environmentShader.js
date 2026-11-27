// Shared world-space material and illumination for the scenery pass.
export const environmentShader = `
float sceneNoise(vec2 q) {
  // Bounded arithmetic also works on GPUs with only mediump fragments.
  vec3 v=fract(vec3(q.xyx)*vec3(.1031,.11369,.13787));
  v+=dot(v,v.yzx+3.73);
  return fract((v.x+v.y)*v.z);
}
float surfaceNoise(vec2 q) {
  vec2 cell=floor(q), f=fract(q);
  f=f*f*(3.-2.*f);
  return mix(mix(sceneNoise(cell),sceneNoise(cell+vec2(1.,0.)),f.x),
             mix(sceneNoise(cell+vec2(0.,1.)),sceneNoise(cell+vec2(1.)),f.x),f.y);
}
float isSceneryFloor(vec3 normal) {
  return step(.88,normal.y)*(1.-step(.028,abs(p.y)));
}
vec3 shadeScenery(){
  vec3 N=normalize(n), V=normalize(eye-p);
  float isFloor=isSceneryFloor(N);
  if(isFloor>.5 && eye.y<-.015) discard;
  vec2 q=N.y>.7 || N.y<-.7?p.xz:abs(N.z)>.7?p.xy:p.zy;
  float grainScale=mix(24.,48.,qualityDetail);
  float grain=sceneNoise(floor(q*grainScale))-.5;
  float visibleGrain=1.-smoothstep(1.8,8.,length(eye-p));
  float appearance=1.;
  if(pattern>.5 && pattern<1.5)
    appearance+=.045*sin(q.x*5.2+sin(q.y*3.1))+.13*grain*visibleGrain*qualityDetail;
  if(pattern>2.5 && pattern<3.5) {
    float paint=surfaceNoise(q*2.8);
    float wear=smoothstep(.72,.92,surfaceNoise(q*47.));
    appearance=.79+.28*paint+.19*wear*visibleGrain;
  }
  if(pattern>3.5 && pattern<4.5){
    bool standing=abs(N.y)<.7 && p.z>sceneBounds.w-.45 && p.y<2.6;
    vec2 wood=standing?q.yx:q;
    float growth=surfaceNoise(wood*vec2(2.1,21.));
    float fiber=sin(wood.y*128.+4.*growth+sin(wood.x*3.5));
    appearance=.76+.28*growth+.068*fiber*visibleGrain;
  }
  if(pattern>8.5 && pattern<9.5){
    float dapple=surfaceNoise(q*5.8);
    appearance=.75+.37*dapple+.13*visibleGrain*castGrain(q*143.);
  }
  if(pattern>9.5) {
    appearance=.83+.10*surfaceNoise(q*4.)+.10*smoothstep(-.3,1.,sin(p.y*.86));
  }
  vec3 pigment=vec3(1.);
  float edgeShade=1.;
  if(pattern>4.5 && pattern<7.5){
    float mottling=surfaceNoise(q*1.3)*.63+surfaceNoise(q*5.7)*.37;
    float micro=castGrain(q*156.)*visibleGrain*qualityDetail;
    if(pattern<5.5){
      vec2 course=q/vec2(.238,.077);
      course.x+=mod(floor(course.y),2.)*.5;
      vec2 brickId=floor(course);
      vec2 cell=fract(course);
      float wear=(surfaceNoise(q*37.)-.5)*.045;
      vec2 edge=min(cell,1.-cell)+wear;
      float mortar=1.-smoothstep(.035,.086,min(edge.x*2.7,edge.y));
      float relief=smoothstep(.030,.074,min(cell.x*2.7,cell.y))
        *(1.-smoothstep(.083,.137,min(cell.x*2.7,cell.y)));
      // Offset the normal at the bevel so grazing light separates adjacent courses.
      float bevelY=relief*sign(.5-cell.y)*.32;
      vec3 horizontal=abs(N.z)>.7?vec3(1.,0.,0.):vec3(0.,0.,1.);
      N=normalize(N+vec3(0.,bevelY,0.)+horizontal*relief*sign(.5-cell.x)*.16);
      float firing=sceneNoise(brickId);
      vec3 clay=mix(vec3(.68,.62,.58),vec3(1.14,1.04,.99),firing);
      pigment=mix(clay,vec3(.78,1.08,1.35),mortar);
      appearance=.72+.38*mottling+.23*micro;
      edgeShade=1.-.24*mortar;
    } else {
      float patches=smoothstep(.26,.64,mottling);
      appearance=.77+.25*patches+.12*micro;
      if(pattern>6.5){
        float abrasion=surfaceNoise(vec2(q.x*6.,q.y*49.));
        float scratches=smoothstep(.81,.94,abrasion)*visibleGrain;
        float seam=smoothstep(.007,.021,abs(q.y-.010*(mottling-.5)));
        appearance+=.095*scratches-.20*(1.-seam);
        vec2 clearance=min(p.xz-sceneBounds.xz,sceneBounds.yw-p.xz);
        edgeShade=mix(.77,1.,smoothstep(.03,.48,min(clearance.x,clearance.y)));
      } else if(abs(N.y)<.5){
        edgeShade=mix(.64,1.,smoothstep(0.,.38,p.y));
      }
    }
  }
  if(architectureAmbient>=0. && isFloor<.5 && abs(N.y)<.7){
    vec2 roomEdge=min(p.xz-sceneBounds.xz,sceneBounds.yw-p.xz);
    float corner=smoothstep(.035,.46,max(roomEdge.x,roomEdge.y));
    edgeShade*=mix(.76,1.,corner)*mix(.80,1.,smoothstep(.01,.28,p.y));
  }
  float nearKey=1./(1.+.085*dot(p-lightSource,p-lightSource));
  float cosine=max(0.,dot(N,normalize(lightSource-p)));
  vec3 base=pow(color,vec3(2.2))*appearance*pigment*edgeShade;
  float ambient=architectureAmbient>=0. ? architectureAmbient : sceneAmbient;
  vec3 radiance=base*(ambient*1.58+sceneTint*sceneLight*nearKey*cosine*.68);
  if(architectureWindow.w>0.){
    vec3 delta=architectureWindow.xyz-p;
    float diffuse=max(0.,dot(N,normalize(delta+vec3(0.,0.,-.001))));
    float falloff=1./(1.+.33*dot(delta,delta));
    float wash=exp(-abs(delta.x)*1.22-abs(delta.y)*1.68-abs(delta.z)*2.8);
    radiance+=base*vec3(.73,.86,1.)*architectureWindow.w*(diffuse*falloff+wash*.52);
  }
  if(workLight.w>0.) {
    vec3 delta=workLight.xyz-p;
    float puddle=exp(-dot(delta.xz,delta.xz)*2.6);
    float down=smoothstep(0.,.25,delta.y);
    radiance+=base*vec3(1.,.78,.52)*workLight.w*puddle*down*.42;
  }
  float roughness=clamp(1.-(gloss-8.)/56.,.10,.99);
  if(pattern>6.5 && pattern<7.5) roughness+=.13*(surfaceNoise(q*3.8)-.5);
  if(roughness<.70){
    vec3 reflected=reflect(-V,N);
    float fresnel=.07+.63*pow(1.-clamp(dot(N,V),0.,1.),4.);
    float sheenVariation=.66+.34*sin(q.x*2.+sin(q.y*1.4));
    radiance+=environment(reflected)*(.70-roughness)*fresnel*sheenVariation*.54;
  }
  if(lampLevel>0. && p.x>lampPosition.x && p.x<lampPosition.x+lampShape.x+.2){
    vec3 L=normalize(lampPosition-p);
    float irradiance=lampField(p)*max(0.,dot(N,L))*mix(1.,lampMix.y,isFloor);
    float specular=pow(max(0.,dot(reflect(-L,N),V)),mix(52.,5.,roughness));
    radiance+=lampColor*irradiance*(vec3(.068)+base*1.9+specular*(1.-roughness)*.42);
  }
  if(isFloor>.5){
    vec2 contact=vec2((abs(p.x)-.685)/.163,p.z/.097);
    vec2 body=vec2(p.x/1.1,(p.z+.08)/.58);
    radiance*=1.-sceneShadow*min(1.22,.84*exp(-dot(contact,contact))+.76*exp(-dot(body,body)));
    if(architectureAmbient>=0.) {
      float shade=0.;
      for(int i=0;i<4;i++){
        vec4 region=sceneryContacts[i];
        vec2 q=(p.xz-region.xy)/max(region.zw,vec2(.01));
        shade=max(shade,exp(-dot(q,q)));
      }
      vec2 ray=p.xz-architectureWindow.xz;
      float wash=exp(-dot(ray*vec2(.68,.30),ray*vec2(.68,.30)));
      float mullions=mix(.52,1.,smoothstep(.06,.15,abs(fract((ray.x-ray.y*.38)*1.72)-.50)));
      radiance=(radiance+vec3(.012,.016,.021)*wash*mullions)*(1.-.48*shade);
    }
    if(sceneVolume>.2)
      radiance+=sceneTint*sceneVolume*.020*exp(-dot(p.xz,p.xz)*1.8);
  }
  radiance+=base*emissive;
  vec3 displayColor=pow(aces(radiance*sceneExposure),vec3(1./2.2));
  float fog=smoothstep(4.5,17.,length(eye-p))*sceneFog;
  displayColor=mix(displayColor,sceneSky,fog);
  return displayColor;
}
`;
