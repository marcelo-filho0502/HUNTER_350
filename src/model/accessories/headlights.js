import { headlightModels } from '../../data/modelParts.js';
import { attachFastener } from '../shared/fasteners.js';
import { accessoryGeometry } from '../shared/accessoryGeometry.js';

export function createHeadlight(id, center, forkSpacing, materials) {
  const {width,height,depth} = headlightModels[id];
  const {dark, chrome, reflector, lens, optical, white} = materials;
  const {group,surface,bar,add} = accessoryGeometry();
  const [front,y,z] = center;
  const energized = (material, lampResponse) => ({ ...material, lampResponse });
  const emitter = energized(white, 1.35);
  const marker = energized(white, .37);
  const projector = energized(optical, .44);
  const litReflector = energized(reflector, .31);
  const litRim = energized(chrome, .065);
  const cover = energized(lens, .17);
  const crown = id === 'bates' ? .019 : .014;
  group.lightOrigin = [front - .004 + crown, y, z];
  group.lightEmitters = [];
  // Optical channels emerge through the cover in front of their actual lenses.
  function emit(dy, dz) {
    const radial = (dy/height)**2 + (dz/width)**2;
    group.lightEmitters.push([group.lightOrigin[0]-crown*radial/.949**2,y+dy,z+dz]);
  }
  const housing = id==='classicChrome' ? chrome : dark;
  const rim = id==='scrambler' || id==='angelEyes' ? energized(dark,.07) : litRim;
  const traditional = ['original','scrambler','classicChrome','bates'].includes(id);
  function point(x,angle,radius,dy=0,dz=0) {
    return [x,y+dy+Math.cos(angle)*height*radius,z+dz+Math.sin(angle)*width*radius];
  }
  function annulus(x,radius,thickness,mat) {
    surface((u,v)=>{
      const section=u*2*Math.PI;
      return point(x+Math.sin(section)*thickness,v*2*Math.PI,radius+Math.cos(section)*thickness/height);
    },mat,8,48,-1);
  }
  function dome(x,radius,depth,dy,dz,mat) {
    surface((u,v)=>point(x+depth*(1-u*u),v*2*Math.PI,radius*u,dy,dz),
      mat,6,40);
  }

  surface((u,v)=>point(front-depth*(1-u),v*2*Math.PI,.04+.96*Math.sin(u*Math.PI/2)**.76),
    housing,12,48,-1);
  annulus(front-.010,.985,.0045,rim);
  annulus(front-.007,.933,.0028,dark);
  if (traditional) {
    // Stamped bulb shield sits in front of the fluted reflector.
    if (id === 'original') {
      dome(front-.025,.111,.008,.001,0,litRim);
      for (const side of [-1,1])
        bar([front-.040,y-.020,z+side*.013],[front-.030,y-.006,z+side*.010],.0018,litRim);
    }
    surface((u,v)=>{
      const angle=v*2*Math.PI;
      const flutes=.004*Math.cos(angle*24)*u*(1-u);
      return point(front-.011-.043*(1-u*u)+flutes,angle,u*.936);
    },litReflector,9,96);
    dome(front-.038,.14,.012,0,0,emitter);
    emit(0,0);
    dome(front-.035,.087,.009,-height*.51,0,marker);
  } else {
    dome(front-.032,.932,.007,0,0,dark);
    if (id==='dualProjector' || id==='modernLed') {
      for(const side of [-1,1]){
        dome(front-.022,.37,.010,.007,side*width*.43,chrome);
        dome(front-.013,.29,.010,.007,side*width*.43,projector);
        dome(front-.006,.11,.005,.007,side*width*.43,emitter);
        emit(.007,side*width*.43);
      }
      if(id==='modernLed') bar([front-.015,y-height*.49,z-width*.47],[front-.015,y-height*.49,z+width*.47],.004,marker);
    } else if (id==='angelEyes') {
      annulus(front-.017,.825,.0031,marker);
      dome(front-.020,.34,.016,0,0,projector);
      dome(front-.010,.16,.008,0,0,emitter);
      emit(0,0);
    } else {
      const rows=id==='oval' ? [-.039,0,.037] : [-.032,.037];
      for(const offset of rows){
        for(const side of [-1,1]){
          dome(front-.021,.29,.013,offset,side*width*.38,litReflector);
          const main = id !== 'oval' || offset <= 0;
          const dz = side*width*.38;
          dome(front-.014,.20,.009,offset,dz,main ? emitter : projector);
          if (main) emit(offset,dz);
        }
      }
      const band=id==='oval' ? -.014 : .002;
      bar([front-.008,y+band,z-width*.7],[front-.008,y+band,z+width*.7],.0045,marker);
    }
  }
  dome(front-.004,.949,crown,0,0,cover);
  if(id==='scrambler'){
    annulus(front+.017,.946,.0033,dark);
    for(const offset of [-.66,-.33,0,.33,.66]){
      const span=width*Math.sqrt(.92**2-offset**2);
      bar([front+.020,y+height*offset,z-span],[front+.020,y+height*offset,z+span],.003,rim);
    }
    bar([front+.022,y-height*.87,z],[front+.022,y+height*.87,z],.003,rim);
  }
  for(const side of [-1,1]){
    const mount=[front-depth*.48,y-height*.28,z+side*width*.84];
    bar([.488,.852,side*forkSpacing],mount,.008,dark);
    attachFastener((geo,mat,...pos)=>add(geo,mat,pos),'socket',
      [mount[0],mount[1],mount[2]+side*.006],[0,0,side],.006,chrome);
  }
  return group;
}
