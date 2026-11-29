// Reject collapsed triangles at cap poles and prepare tightly packed renderer
// records. The source geometry can still be used by another motorcycle.
const cleaned = new WeakMap();

export function prepareGeometry(geometry) {
  if(cleaned.has(geometry)) return cleaned.get(geometry);
  const source=geometry.data;
  const data=new Float32Array(source.length);
  let out=0;
  for(let i=0;i<source.length;i+=24) {
    const ax=source[i+8]-source[i], ay=source[i+9]-source[i+1], az=source[i+10]-source[i+2];
    const bx=source[i+16]-source[i], by=source[i+17]-source[i+1], bz=source[i+18]-source[i+2];
    const nx=ay*bz-az*by, ny=az*bx-ax*bz, nz=ax*by-ay*bx;
    const area=Math.hypot(nx,ny,nz);
    if(area<1e-13) continue;
    const alignment=nx*(source[i+3]+source[i+11]+source[i+19])+ny*(source[i+4]+source[i+12]+source[i+20])
      +nz*(source[i+5]+source[i+13]+source[i+21]);
    const reverse=alignment<0;
    for(const k of [0,reverse?16:8,reverse?8:16]) {
      const at=i+k;
      for(let j=0;j<8;j++) data[out+j]=source[at+j];
      if(Math.hypot(source[at+3],source[at+4],source[at+5])<.5) {
        const sign=(reverse?-1:1)/area;
        data[out+3]=nx*sign;
        data[out+4]=ny*sign;
        data[out+5]=nz*sign;
      }
      out+=8;
    }
  }
  const prepared={data:data.subarray(0,out)};
  cleaned.set(geometry,prepared);
  return prepared;
}
