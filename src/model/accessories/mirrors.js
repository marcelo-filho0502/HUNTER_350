import { mirrorModels } from '../../data/modelParts.js';
import { accessoryGeometry } from '../shared/accessoryGeometry.js';

export function createMirrors(id, anchors, { dark, chrome, glass }) {
  const spec = mirrorModels[id];
  const {group,surface,bar,tube} = accessoryGeometry();
  const metal=id==='classicChrome' || id==='retroOval' ? chrome : dark;
  const housing=id==='classicChrome' ? chrome : dark;
  for (const [index,{ stem, end }] of anchors.entries()) {
    const origin=spec.end ? end : stem;
    const side=index===0?-1:1;
    const center=[origin[0]+(spec.end?-.024:.029),origin[1]+spec.rise,origin[2]+side*spec.reach];
    const neck=[center[0]+.008,center[1]-Math.sign(spec.rise)*spec.height*.25,center[2]-side*.018];
    const base=spec.end ? [origin[0],origin[1],origin[2]+side*.013] : [origin[0],origin[1]+.014,origin[2]];
    bar(origin,base,spec.end?.014:.010,metal);
    tube([base,[base[0]+.012,base[1]+spec.rise*.49,base[2]+side*spec.reach*.49],neck],spec.end?.007:.006,metal);
    bar(neck,[center[0]+.009,neck[1]+Math.sign(spec.rise)*.010,neck[2]],id==='touring'?.013:.010,metal);
    function contour(v) {
      const angle=v*2*Math.PI;
      if(id==='sportAngular'){
        const points=[[.96,.03],[.59,.75],[-.51,.91],[-.99,.41],[-.86,-.62],[.41,-.79]];
        const step=v*points.length;
        const a=points[Math.floor(step)%points.length], b=points[(Math.floor(step)+1)%points.length];
        return a.map((x,i)=>x+(b[i]-x)*(step%1));
      }
      const cos=Math.cos(angle),sin=Math.sin(angle);
      const exponent=id==='rectangular'?.43:1;
      const vertical=Math.sign(sin)*Math.abs(sin)**exponent*(id==='teardrop' ? 1-.45*cos : 1);
      return [Math.sign(cos)*Math.abs(cos)**exponent,vertical];
    }
    function point(v,scale,offset){
      const [w,h]=contour(v);
      const transverse=w*spec.width*.5*scale;
      return [center[0]+offset+transverse*.30,center[1]+h*spec.height*.5*scale,center[2]+side*transverse];
    }
    const depth=spec.depth??.017;
    surface((u,v)=>point(v,Math.sin(u*Math.PI/2)**.74,depth*(1-u)-.003),housing,9,42,-side);
    surface((u,v)=>point(v,1-u*.080,-.003-u*.003),metal,2,42,-side);
    surface((u,v)=>point(v,u*.92,-.005-.003*(1-u*u)),glass,5,42,side);
  }
  return group;
}
