import { studioSource } from './studioLighting.js';

// Static position buffers. Slice vertices are expanded in the camera basis
// and sampled in world coordinates, so the light does not follow the camera.
export function atmosphereGeometry() {
  const slices=[];
  const layers=12;
  for(let i=0;i<layers;i++){
    const depth=.99-1.98*i/(layers-1);
    for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])
      slices.push(x,y,depth,0,0,0,0,0);
  }
  let seed=6951;
  const rand=()=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  };
  const dust=[];
  for(let i=0;i<240;i++){
    const height=.57+rand()*1.02;
    const ray=Math.max(0,Math.min(1,(height-.39)/(studioSource[1]-.39)));
    const radius=(.52-.31*ray)*Math.sqrt(rand())*(i%5===0?1.5:1);
    const angle=2*Math.PI*rand();
    // A subset of the same dust field drifts through the space in front of the bike.
    const ahead = i % 2 === 0;
    dust.push(ahead ? .69 + rand()*4.6 : -.06+(studioSource[0]+.06)*ray+radius*Math.cos(angle),
      ahead ? .08 + rand()*.94 : height,
      ahead ? (rand()-.5)*1.8 : studioSource[2]*ray+radius*Math.sin(angle),
      rand(),rand(),rand(),rand(),rand());
  }
  const windowDust=[];
  for(let i=0;i<96;i++)
    windowDust.push((rand()-.5)*4.7,.65+rand()*2.45,-4.10+rand()*3.7,rand(),rand(),rand(),rand(),rand());
  return {slices:new Float32Array(slices),dust:new Float32Array(dust),windowDust:new Float32Array(windowDust)};
}
