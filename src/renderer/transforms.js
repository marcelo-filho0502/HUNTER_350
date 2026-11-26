import { cross, unit } from './geometry.js';

export function transform(part) {
  const {x,y,z}=part.scale;
  const scale=[x,y,z];
  const {y: ry,z: rz}=part.rotation;
  const axis=part.axis;
  const side=axis && unit(cross(axis,Math.abs(axis[1])>.99?[0,0,1]:[0,1,0]));
  const front=axis && cross(side,axis);
  const rotate=([a,b,c])=>{
    if(axis) return axis.map((v,i)=>a*side[i]+b*v+c*front[i]);
    const px=a*Math.cos(ry)+c*Math.sin(ry);
    return [px*Math.cos(rz)-b*Math.sin(rz),px*Math.sin(rz)+b*Math.cos(rz),c*Math.cos(ry)-a*Math.sin(ry)];
  };
  const offset=[part.position.x,part.position.y,part.position.z];
  const input=part.geo.data, result=new Float32Array(input.length);
  for(let i=0;i<input.length;i+=8){
    const p=rotate(scale.map((s,j)=>input[i+j]*s));
    const n=rotate(scale.map((s,j)=>input[i+3+j]/s));
    for(let j=0;j<3;j++){
      result[i+j]=p[j]+offset[j];
      result[i+3+j]=n[j];
    }
    result[i+6]=input[i+6];
    result[i+7]=input[i+7];
  }
  return result;
}
