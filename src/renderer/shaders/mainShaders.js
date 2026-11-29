import { environmentShader } from './environmentShader.js';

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
uniform float parallelScale;
uniform vec3 lampPosition, lampDirection, lightSource;
uniform float mode, clock, pixelRatio, focusStrength;
uniform vec2 focusRange;
varying vec3 n, p;
varying vec2 tex;
varying float dustDefocus;
void main(){
  vec3 point=position;
  if(mode>5.5 && mode<6.5){
    point=lampPosition+vec3(1.95,-.30,0.)
      +right*position.x*3.35+up*position.y*2.20+forward*position.z*2.85;
  } else if(mode>2.5 && mode<3.5){
    point=mix(vec3(0.,.58,0.),lightSource,.52)+right*position.x*1.45+up*position.y*1.45+forward*position.z;
  } else if(mode>3.5 && mode<4.5){
    vec3 phase=normal*6.283185;
    vec3 rate=vec3(.22,.15,.18)+tex.xyx*.18;
    point+=sin(phase+clock*rate)*vec3(.055,.034,.067);
  }
  vec3 delta=point-eye;
  float z=dot(delta, forward);
  gl_Position=vec4(dot(delta,right)*lens.x,dot(delta,up)*lens.y,1.002*z-.10,z);
  if (parallelScale>.01){
    gl_Position=vec4(gl_Position.xy/parallelScale,z*.05-.99,1.);
  }
  dustDefocus=focusStrength*smoothstep(.2,3.8,z-focusRange.y);
  gl_PointSize=clamp(pixelRatio*(1.16+uv.x*.98)/max(.86,z*.53),1.,2.4*pixelRatio)+2.4*pixelRatio*dustDefocus;
  n=normal; p=point; tex=uv;
}`;
const fragment = `
${precision}
uniform vec3 color, eye;
uniform float inspection;
uniform float gloss, metal, mode, pattern, clearcoat, opacity, mirror, emissive;
uniform float opticalTint, opticalPrisms, cinematic, contactDepth;
uniform vec3 detail, lightSource;
uniform sampler2D painted, studio, previousStudio;
uniform vec3 sceneTint, sceneFill, sceneSky;
uniform float sceneLight,sceneAmbient,sceneExposure,sceneShadow,sceneVolume,sceneFog;
uniform float reflectionMix, sceneDissolve, qualityDetail, sceneDust, sceneHeadAir;
uniform vec3 lampPosition, lampDirection, lampColor, lampShape;
uniform float lampLevel, lampResponse, lampPower;
uniform vec4 lampEmitters[4], lampYaw, lampPattern;
uniform vec2 lampMix;
uniform vec4 sceneBounds, architectureWindow, workLight, sceneryContacts[4];
uniform float scenePass, depthLimit;
uniform float architectureAmbient;

bool outsideRoom(vec3 point){
  return point.x<sceneBounds.x || point.x>sceneBounds.y || point.z<sceneBounds.z || point.z>sceneBounds.w;
}

// The same optical field feeds every receiving surface and medium.
float lampField(vec3 point){
  float energy=0.;
  vec3 vertical=vec3(-lampDirection.y,lampDirection.x,0.);
  for(int i=0;i<4;i++){
    vec4 source=lampEmitters[i];
    if(source.w<=0.) break;
    vec3 ray=point-source.xyz;
    float axial=dot(ray,lampDirection);
    if(axial<=0. || axial>=lampShape.x) continue;
    vec2 widths=vec2(.023,.018)+axial*lampShape.yz;
    vec2 offset=vec2(ray.z-axial*lampYaw[i],dot(ray,vertical))/widths;
    float radius=dot(offset,offset);
    float edge=exp(-lampPattern.z*radius)*(1.-smoothstep(1.-lampPattern.y,1.22,radius));
    float cutoff=1.-smoothstep(lampPattern.x,lampPattern.x+lampPattern.y*.66+.055,offset.y);
    float fade=1.-smoothstep(lampShape.x*.59,lampShape.x,axial);
    float grille=1.-lampPattern.w*.27*(1.-smoothstep(.045,.29,axial))
      *pow(.5+.5*cos(ray.y*230.),6.);
    energy+=source.w*edge*cutoff*fade*grille/(1.+.22*axial*axial);
  }
  return energy*lampPower*lampLevel;
}
vec3 environment(vec3 direction){
  vec2 uv=vec2(atan(direction.z,direction.x)/6.283185+.5,asin(clamp(direction.y,-1.,1.))/3.141593+.5);
  vec3 current=texture2D(studio,uv).rgb;
  if(reflectionMix<.999) current=mix(texture2D(previousStudio,uv).rgb,current,reflectionMix);
  return current*4.;
}
vec3 aces(vec3 linear){
  return clamp((linear*(2.51*linear+.03))/(linear*(2.43*linear+.59)+.14),0.,1.);
}
varying vec3 n,p;
varying vec2 tex;
varying float dustDefocus;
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
  if(pattern>8.5){
    vec2 q=tex*vec2(detail.x,detail.x*.58)*6.283185;
    return mix(cos(q.x),cos(q.y),smoothstep(-.3,.3,cos((q.x+q.y)*.5)));
  }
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
${environmentShader}
void main(){
  if(mode>6.5){
    if(sceneDissolve!=1.){
      float threshold=fract(dot(mod(floor(gl_FragCoord.xy),16.),vec2(.75487766,.56984029)));
      if(sceneDissolve>=0. ? threshold>sceneDissolve : threshold<=-sceneDissolve) discard;
    }
    if(scenePass>1.5) {
      if(isSceneryFloor(normalize(n))>.5 && eye.y<-.015) discard;
      gl_FragColor=vec4(1.);
      return;
    }
    float depth=scenePass>.5 ? min(1.,1./(gl_FragCoord.w*depthLimit)) : 1.;
    gl_FragColor=vec4(shadeScenery(),depth);
    return;
  }
  if(mode>5.5){
    if(p.y<-.013 || outsideRoom(p)) discard;
    float density=lampField(p)*smoothstep(.02,.14,dot(p-lampPosition,lampDirection));
    vec3 halo=(p-lampPosition-vec3(.018,0.,0.))/vec3(.16,.115,.115);
    float bloom=.68*exp(-2.4*dot(halo,halo))*smoothstep(-.025,.035,p.x-lampPosition.x);
    float alpha=density*lampMix.x*sceneHeadAir+bloom*.095*lampLevel;
    if(alpha<.002) discard;
    gl_FragColor=vec4(pow(lampColor,vec3(.45)),min(.25,alpha));
    return;
  }
  if(mode>2.5){
    float density=beamDensity(p);
    vec3 glow=(p-lightSource)/vec3(.27,.15,.27);
    float halo=.29*exp(-2.1*dot(glow,glow));
    if(mode>3.5){
      if(outsideRoom(p)) discard;
      float r=length(gl_PointCoord-.5)*2.;
      float distanceFade=1./(1.+.15*dot(eye-p,eye-p));
      vec3 windowOffset=p-architectureWindow.xyz;
      float windowDust=architectureWindow.w*.52*exp(-dot(windowOffset,windowOffset)*.20);
      float gold=sceneDust*(.12+.88*smoothstep(.035,.88,density)+windowDust);
      float headlit=lampLevel>0. ? lampField(p)*3.2*sceneDust : 0.;
      float illumination=gold+headlit;
      if(illumination<.014) discard;
      vec3 tint=mix(vec3(1.,.87,.65),pow(lampColor,vec3(.45)),headlit/max(.01,illumination));
      gl_FragColor=vec4(tint,(1.-smoothstep(.12,1.,r))*min(1.,illumination)*distanceFade*(.37+.46*tex.y)*mix(1.,.32,dustDefocus));
    } else {
      if(density+halo<.012) discard;
      gl_FragColor=vec4(sceneTint,(density+halo)*.047*sceneVolume);
    }
    return;
  }
  if(mode>.5){
    gl_FragColor=texture2D(painted,tex);
    if(gl_FragColor.a<.01) discard;
    return;
  }
  vec3 N=normalize(n), V=normalize(eye-p);
  if (inspection>.5){
    float diffuse=max(0.,dot(N,normalize(vec3(.44,.79,.42))));
    float fill=max(0.,dot(N,normalize(vec3(-.42,.32,-.73))));
    if (inspection>3.5){
      gl_FragColor=vec4(.065,.075,.085,1.);
    } else if (inspection>2.5){
      gl_FragColor=vec4(N*.5+.5,1.);
    } else if (inspection>1.5){
      vec3 reflection=reflect(-V,N);
      float stripe=.5+.5*sin(29.*dot(reflection,normalize(vec3(.12,.94,.32))));
      gl_FragColor=vec4(vec3(mix(.09,.88,smoothstep(.40,.60,stripe))),1.);
    } else {
      gl_FragColor=vec4(vec3(.34+.30*diffuse+.16*fill),1.);
    }
    return;
  }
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
  vec3 toSource=lightSource-p;
  vec3 key=normalize(toSource);
  vec3 rim=normalize(vec3(-.60,.48,-.63));
  vec3 warm=sceneTint;
  float attenuation=1./(.83+.12*dot(toSource,toSource));
  float keyIntensity=sceneLight*attenuation;
  vec3 base=pow(color,vec3(2.2))*(1.+grainValue*detail.y);
  vec3 fill=normalize(vec3(-.38,.32,.88));
  vec3 diffuse=vec3(sceneAmbient)+sceneFill*(.34*max(0.,dot(N,fill))+.18*max(0.,dot(N,-fill)));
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
    float hit=p.x>lampPosition.x-.08 ? lampField(p) : 0.;
    if(hit>0.){
      vec3 L=normalize(lampPosition-p), H=normalize(L+V);
      float incidence=max(0.,dot(N,L));
      float glint=pow(max(0.,dot(N,H)),mix(11.,75.,sharpness));
      surface+=lampColor*hit*incidence*(base*(1.-metal)*2.8+specular*glint*1.9);
    }
    float optical=lampResponse*lampLevel*(.24+.76*max(0.,dot(N,V)));
    float spill=exp(-38.*dot(p-lampPosition,p-lampPosition))*.032;
    surface+=lampColor*(optical*mix(vec3(.46),base,.42)+spill*lampLevel);
  }
  surface+=base*emissive;
  gl_FragColor=vec4(pow(aces(surface*sceneExposure),vec3(1./2.2)),1.);
}`;


export { vertex, fragment };
