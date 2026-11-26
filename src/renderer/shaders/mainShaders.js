const precision = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
`;
const vertex = `
${precision}
attribute vec3 position, normal;
attribute vec2 uv;
uniform vec3 eye, right, up, forward;
uniform vec2 lens;
uniform vec3 lampPosition, lampDirection;
uniform float mode, clock, pixelRatio;
varying vec3 n, p;
varying vec2 tex;
void main(){
  vec3 point=position;
  if(mode>5.5){
    point=lampPosition+lampDirection*1.32
      +right*position.x*2.65+up*position.y*1.85+forward*position.z*2.25;
  } else if(mode>2.5 && mode<3.5){
    point=vec3(.21,1.19,0.)+right*position.x*1.45+up*position.y*1.45+forward*position.z;
  } else if(mode>3.5 && mode<4.5){
    vec3 phase=normal*6.283185;
    vec3 rate=vec3(.22,.15,.18)+tex.xyx*.18;
    point+=sin(phase+clock*rate)*vec3(.055,.034,.067);
  }
  vec3 delta=point-eye;
  float z=dot(delta, forward);
  gl_Position=vec4(dot(delta,right)*lens.x,dot(delta,up)*lens.y,1.002*z-.10,z);
  gl_PointSize=clamp(pixelRatio*(1.16+uv.x*.98)/max(.86,z*.53),1.,2.4*pixelRatio);
  n=normal; p=point; tex=uv;
}`;
const fragment = `
${precision}
uniform vec3 color, eye;
uniform float gloss, metal, mode, pattern, clearcoat, opacity, mirror, emissive;
uniform float opticalTint, opticalPrisms, cinematic, contactDepth;
uniform vec3 detail, lightSource;
uniform sampler2D painted, studio;
uniform vec3 lampPosition, lampDirection, lampColor, lampShape;
uniform float lampLevel, lampResponse;

// Elliptical spotlight shared by surfaces, floor, dust and scattering.
float lampField(vec3 point){
  vec3 ray=point-lampPosition;
  float axial=dot(ray,lampDirection);
  if(axial<=0. || axial>=lampShape.x) return 0.;
  vec3 vertical=vec3(-lampDirection.y,lampDirection.x,0.);
  vec2 width=vec2(.031)+axial*lampShape.yz;
  vec2 offset=vec2(ray.z,dot(ray,vertical))/width;
  float radius=dot(offset,offset);
  float edge=exp(-1.65*radius)*(1.-smoothstep(.70,1.18,radius));
  return edge*(1.-smoothstep(lampShape.x*.68,lampShape.x,axial))/(1.+.38*axial*axial);
}
vec3 environment(vec3 direction){
  vec2 uv=vec2(atan(direction.z,direction.x)/6.283185+.5,asin(clamp(direction.y,-1.,1.))/3.141593+.5);
  return texture2D(studio,uv).rgb*4.;
}
vec3 aces(vec3 linear){
  return clamp((linear*(2.51*linear+.03))/(linear*(2.43*linear+.59)+.14),0.,1.);
}
varying vec3 n,p;
varying vec2 tex;
float grain(vec2 q){
  return sin(q.x)*sin(q.y+sin(q.x*.63))*cos(q.y*.71);
}
float castGrain(vec2 q){
  return .56*grain(q) + .44*grain(vec2(q.y+q.x*.37,q.x-q.y*.61)*1.73);
}
float materialGrain(vec2 q){
  if(pattern<1.5) return grain(q)*.7+grain(q*1.38)*.3;
  if(pattern<5.5) {
    vec2 cell=sin(q*.58+sin(q.yx*.31));
    return .65*min(abs(cell.x),abs(cell.y))+.35*grain(q*1.31)-.4;
  }
  if(pattern<6.5) return castGrain(q);
  return .72*castGrain(q*.75)+.28*grain(q*1.55);
}
float finishPattern(vec3 normal){
  if(pattern>2.5 && pattern<3.5) {
    vec2 q=tex*vec2(detail.x,12.)*6.283185;
    return .5*(cos(q.x+q.y)+cos(q.x-q.y));
  }
  if(pattern>3.5 && pattern<4.5)
    return sin(6.283185*(tex.x*detail.x+.05*sin(tex.y*38.)));
  if(pattern>7.5)
    return sin(6.283185*detail.x*tex.y)*.75+sin(6.283185*tex.y*37.)*.25;
  vec3 weights=abs(normal);
  weights*=weights;
  vec3 q=p*detail.x*6.283185;
  return materialGrain(q.yz)*weights.x+materialGrain(q.xz)*weights.y+materialGrain(q.xy)*weights.z;
}
float beamDensity(vec3 q){
  float h=clamp((q.y-.36)/(lightSource.y-.36),0.,1.);
  vec2 axis=mix(vec2(-.06,0.),lightSource.xz,h);
  float width=mix(.64,.19,h);
  float r=length(q.xz-axis)/width;
  float vertical=smoothstep(.39,.85,q.y)*(1.-smoothstep(lightSource.y-.035,lightSource.y+.13,q.y));
  return vertical*(.32+.68*h)*exp(-r*r*1.54)*(1.-smoothstep(1.35,1.80,r));
}
void main(){
  if(mode>5.5){
    if(p.y<-.013) discard;
    float density=lampField(p)*smoothstep(0.,.15,dot(p-lampPosition,lampDirection));
    vec3 halo=(p-lampPosition-vec3(.018,0.,0.))/vec3(.16,.115,.115);
    float bloom=.68*exp(-2.4*dot(halo,halo))*smoothstep(-.025,.035,p.x-lampPosition.x);
    float alpha=(density*mix(.018,.064,cinematic)+bloom*.13)*lampLevel;
    if(alpha<.002) discard;
    gl_FragColor=vec4(pow(lampColor,vec3(.45)),min(.25,alpha));
    return;
  }
  if(mode>4.5){
    float energy=lampLevel*lampField(p);
    vec3 incident=lampPosition-p;
    float incidence=normalize(incident).y;
    float irradiance=energy*incidence;
    if(irradiance<.001) discard;
    vec3 specular=reflect(-normalize(incident),vec3(0.,1.,0.));
    float sheen=pow(max(0.,dot(specular,normalize(eye-p))),19.);
    gl_FragColor=vec4(pow(lampColor,vec3(.45))*.51,min(.55,irradiance*(3.25+.32*sheen)));
    return;
  }
  if(mode>2.5){
    float density=beamDensity(p);
    vec3 glow=(p-lightSource)/vec3(.27,.15,.27);
    float halo=.29*exp(-2.1*dot(glow,glow));
    if(mode>3.5){
      float r=length(gl_PointCoord-.5)*2.;
      float distanceFade=1./(1.+.15*dot(eye-p,eye-p));
      float gold=smoothstep(.035,.88,density);
      float headlit=lampLevel>0. ? lampField(p)*lampLevel*1.9 : 0.;
      float illumination=gold+headlit;
      if(illumination<.014) discard;
      vec3 tint=mix(vec3(1.,.87,.65),pow(lampColor,vec3(.45)),headlit/max(.01,illumination));
      gl_FragColor=vec4(tint,(1.-smoothstep(.12,1.,r))*min(1.,illumination)*distanceFade*(.37+.46*tex.y));
    } else {
      if(density+halo<.012) discard;
      gl_FragColor=vec4(.82,.58,.31,(density+halo)*.047);
    }
    return;
  }
  if(mode>1.5){
    float r=length((tex-.5)*2.);
    vec2 tire=vec2((abs(p.x)-.685)/.165,p.z/.088);
    float contact=.23*exp(-dot(tire,tire)*1.8);
    float floorFade=(1.-smoothstep(.35,1.,r))*.13;
    vec3 floorLight=mix(vec3(.04,.042,.047),vec3(.21,.15,.091),cinematic);
    float shadow=contact+mix(.42,.50,cinematic)*exp(-r*r*4.)*(1.-smoothstep(.72,1.,r));
    gl_FragColor=vec4(floorLight*floorFade,shadow+floorFade);
    return;
  }
  if(mode>.5){
    gl_FragColor=texture2D(painted,tex);
    if(gl_FragColor.a<.01) discard;
    return;
  }
  vec3 N=normalize(n), V=normalize(eye-p);
  float viewAngle=clamp(dot(N,V),0.,1.);
  if(opacity<.999){
    float fresnel=.04+.96*pow(1.-viewAngle,4.);
    float prism=opticalPrisms*(
      .55*cos(tex.x*88.+.24*cos(tex.y*150.))+.45*cos(tex.y*150.)
    );
    vec3 ripple=vec3(0.,sin(tex.x*88.),sin(tex.y*150.));
    vec3 opticalNormal=normalize(N+opticalPrisms*.015*ripple);
    vec3 reflection=mix(vec3(.21),environment(reflect(-V,opticalNormal)),smoothstep(8.,51.,gloss));
    float scatter=(.37+.14*prism)+fresnel*.23+.19*smoothstep(.61,.92,opacity);
    vec3 tinted=color*scatter + reflection*(.10+.59*fresnel);
    vec3 clear=pow(aces((reflection+.075)*.85),vec3(1./2.2));
    float alpha=opacity*mix(.35,.90,opticalTint)+fresnel*.34;
    vec3 glassHighlight=pow(lampColor,vec3(.45))*lampResponse*lampLevel
      *(.24+.48*fresnel)*smoothstep(0.,.9,viewAngle);
    gl_FragColor=vec4(mix(clear,tinted,opticalTint)+glassHighlight,min(.93,alpha));
    return;
  }
  vec3 coatNormal=N;
  float grainValue=0.;
  if(pattern>.5){
    grainValue=finishPattern(N);
#ifdef SURFACE_DERIVATIVES
    float footprint=length(fwidth(p))*detail.x;
    grainValue*=1.-smoothstep(.29,.86,footprint);
#endif
#ifdef SURFACE_DERIVATIVES
    vec3 dx=dFdx(p), dy=dFdy(p);
    vec3 tx=cross(dy,N), ty=cross(N,dx);
    float det=dot(dx,tx);
    if(abs(det)>.00000001){
      vec3 gradient=(tx*dFdx(grainValue)+ty*dFdy(grainValue))/det;
      N=normalize(N-clamp(gradient*detail.z,vec3(-.18),vec3(.18)));
    }
#endif
  }
  vec3 fixedKey=normalize(vec3(.28,.91,.30));
  vec3 toSource=lightSource-p;
  vec3 key=normalize(mix(fixedKey,normalize(toSource),cinematic));
  vec3 rim=normalize(vec3(-.60,.48,-.63));
  vec3 warm=mix(vec3(1.,.99,.97),vec3(1.,.73,.48),cinematic);
  float attenuation=mix(1.,1./(.69+.31*dot(toSource,toSource)),cinematic);
  float keyIntensity=mix(.83,1.76,cinematic)*attenuation;
  vec3 base=pow(color,vec3(2.2))*(1.+grainValue*detail.y);
  vec3 fill=normalize(vec3(-.38,.32,.88));
  vec3 diffuse=vec3(mix(.25,.14,cinematic)+.34*max(0.,dot(N,fill))+.18*max(0.,dot(N,-fill)));
  diffuse+=warm*keyIntensity*smoothstep(-.16,1.,dot(N,key));
  float inner=exp(-abs(p.z)*6.)*exp(-abs(p.x)*2.8)*(1.-smoothstep(.30,.76,p.y));
  float barrelX=(p.x-.09)*7.;
  float barrel=exp(-barrelX*barrelX)*smoothstep(.445,.48,p.y)
    *(1.-smoothstep(.62,.65,p.y))*(1.-smoothstep(.052,.091,abs(p.z)));
  vec2 seamAxis=vec2((p.x-.081)*7.,(p.y-.451)*75.);
  float seam=exp(-dot(seamAxis,seamAxis));
  float occlusion=1.-.24*inner-contactDepth*(.25*barrel+.15*seam);
  diffuse*=occlusion;
  float grazing=pow(1.-max(0.,dot(N,V)),3.);
  vec3 reflected=environment(reflect(-V,N));
  float sharpness=smoothstep(8.,64.,gloss+grainValue*detail.y*15.);
  reflected=mix(vec3(.29),reflected,.2+.8*sharpness);
  float roughness=clamp(1.-(gloss-8.)/56.+grainValue*detail.y*.19,.10,.97);
  vec3 halfVector=normalize(V+key);
  float nv=clamp(dot(N,V),.001,1.), nl=max(0.,dot(N,key)), nh=max(0.,dot(N,halfVector));
  float a2=pow(roughness,4.);
  float denominator=nh*nh*(a2-1.)+1.;
  float distribution=a2/(3.14159*denominator*denominator);
  float k=(roughness+1.)*(roughness+1.)*.125;
  float visibility=1./(4.*(nv*(1.-k)+k)*(nl*(1.-k)+k));
  vec3 f0=mix(vec3(.038),base,metal);
  vec3 fresnel=f0+(1.-f0)*pow(1.-max(0.,dot(halfVector,V)),5.);
  vec3 specular=f0+(max(vec3(1.-roughness),f0)-f0)*pow(1.-nv,5.);
  vec3 cold=vec3(.64,.75,1.)*max(0.,dot(N,rim));
  vec3 surface=base*diffuse*(1.-.57*metal)*(1.-fresnel)+cold*(base*.26+grazing*.11);
  surface+=reflected*specular*(.40+.37*occlusion);
  surface+=warm*min(vec3(.23),distribution*visibility*fresnel*nl)*(.25+.17*cinematic);
  if(clearcoat>0.){
    float fresnel=.04+.96*pow(1.-clamp(dot(coatNormal,V),0.,1.),5.);
    surface=mix(surface,environment(reflect(-V,coatNormal)),clearcoat*fresnel*.62);
  }
  if(mirror>0.) surface=mix(surface,environment(reflect(-V,coatNormal))*.80+.045,mirror);
  if(lampLevel>0.){
    float hit=lampField(p)*lampLevel;
    if(hit>0.){
      vec3 L=normalize(lampPosition-p), H=normalize(L+V);
      float incidence=max(0.,dot(N,L));
      float glint=pow(max(0.,dot(N,H)),mix(11.,75.,sharpness));
      surface+=lampColor*hit*incidence*(base*(1.-metal)*2.8+specular*glint*1.9);
    }
    float optical=lampResponse*lampLevel*(.24+.76*max(0.,dot(N,V)));
    surface+=lampColor*optical*mix(vec3(.51),base,.36);
  }
  surface+=base*emissive;
  gl_FragColor=vec4(pow(aces(surface*.85),vec3(1./2.2)),1.);
}`;


export { vertex, fragment };
