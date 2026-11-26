export const studioSource=[.16,1.53,.12];

export const studioModes = {
  cinematic: 'Estúdio cinematográfico',
  neutral: 'Estúdio neutro'
};

// RGBA8 stores linear environment radiance divided by four.
export function studioMap(gl, cinematic) {
  const width=256, height=128;
  const data=new Uint8Array(width*height*4);
  const warmth=cinematic ? [1,.72,.43] : [1,.98,.94];
  for(let y=0;y<height;y++){
    const elevation=(y/(height-1)-.5)*Math.PI;
    for(let x=0;x<width;x++){
      const azimuth=(x/(width-1)-.5)*Math.PI*2;
      const upper=(cinematic?3.35:2.2)*Math.exp(-(((elevation-1.02)/.29)**4))
        *Math.exp(-(((azimuth-.80)/1.27)**4));
      const strip=1.45*Math.exp(-(((elevation-.36)/.18)**2))
        *Math.exp(-(((azimuth+1.42)/.74)**2));
      const fill=.96*Math.exp(-(((elevation-.34)/.57)**2))*Math.exp(-(((azimuth-1.70)/.80)**2));
      const index=(y*width+x)*4;
      for(let channel=0;channel<3;channel++){
        const radiance=(cinematic?.075:.12)+upper*warmth[channel]+fill+strip*[.68,.82,1][channel];
        data[index+channel]=Math.round(Math.min(4,radiance)*255/4);
      }
      data[index+3]=255;
    }
  }
  const texture=gl.createTexture();
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,width,height,0,gl.RGBA,gl.UNSIGNED_BYTE,data);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.activeTexture(gl.TEXTURE0);
  return texture;
}
