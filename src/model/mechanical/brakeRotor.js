import { BandedGeometry, SurfaceGeometry, interpolate } from '../../renderer/geometry.js';

const turn = 2*Math.PI;

export function addBrakeRotor(mesh, finish, polar, inner, outer, center, rear) {
  const thickness = .005;
  const bands = rear ? [inner,outer-.001] : [inner, (inner+outer)/2, outer-.001];
  const count = rear ? 22 : 24;
  const sector = turn/count;
  const data = [];
  for (let row=0; row<bands.length-1; row++) {
    const low = bands[row], high = bands[row+1];
    const radius = (low+high)/2;
    for (let i=0; i<count; i++) {
      const angle = (i+row*.5)*sector;
      const hole = rear ? .0030 : .0027;
      const corners = [[high,-.5],[high,.5],[low,.5],[low,-.5],[high,-.5]];
      const edge = v => {
        const j = Math.min(3,Math.floor(4*v));
        const [r,a] = interpolate(corners[j],corners[j+1],4*v-j);
        return polar(r,angle+a*sector,0);
      };
      const bore = v => {
        const [cx,cy] = polar(radius,angle,0);
        const [ex,ey] = edge(v);
        const direction = Math.atan2(ey-cy,ex-cx);
        return [cx+hole*Math.cos(direction),cy+hole*Math.sin(direction),0];
      };
      for (const side of [-1,1]) {
        const face = new SurfaceGeometry(1,16,(u,v)=>{
          const [x,y] = interpolate(bore(v),edge(v),u);
          return [x,y,center+side*thickness/2];
        },side);
        for(let k=0;k<face.data.length;k+=8){
          face.data[k+6] = (i+face.data[k+7])/count;
        }
        data.push(...face.data);
      }
      data.push(...new SurfaceGeometry(1,16,(u,v)=>{
        const [x,y] = bore(v);
        return [x,y,center+thickness*(u-.5)];
      }).data);
    }
  }
  const outline = [[inner,thickness/2],[inner,-thickness/2]];
  const bevel = [[outer-.001,-thickness/2],[outer,-.0014],[outer,.0014],[outer-.001,thickness/2]];
  for (const profile of [outline,bevel]) {
    data.push(...new BandedGeometry(profile.length-1, count*4,(band,u,v)=>{
      const [radius,offset] = interpolate(profile[band],profile[band+1],u);
      return polar(radius,v*turn,center+offset);
    },-1).data);
  }
  mesh({ data },finish,0,0,0);
}
