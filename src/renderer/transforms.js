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
  const basis=[rotate([1,0,0]),rotate([0,1,0]),rotate([0,0,1])];
  const positionAxes=basis.map((column,i)=>column.map(value=>value*scale[i]));
  const normalAxes=basis.map((column,i)=>column.map(value=>value/scale[i]));
  const input=part.geo.data, result=new Float32Array(input.length);
  for(let i=0;i<input.length;i+=8){
    for(let j=0;j<3;j++){
      result[i+j]=input[i]*positionAxes[0][j]+input[i+1]*positionAxes[1][j]
        +input[i+2]*positionAxes[2][j]+offset[j];
      result[i+3+j]=input[i+3]*normalAxes[0][j]+input[i+4]*normalAxes[1][j]
        +input[i+5]*normalAxes[2][j];
    }
    result[i+6]=input[i+6];
    result[i+7]=input[i+7];
  }
  return result;
}
