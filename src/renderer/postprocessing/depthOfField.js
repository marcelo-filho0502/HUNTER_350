import { dot } from '../geometry.js';

// Linear view distance is carried in the scenery color target's alpha.
const depthLimit = 24;
const vertex = `
attribute vec2 position;
varying vec2 uv;
void main() {
  uv=position*.5+.5;
  gl_Position=vec4(position,0.,1.);
}
`;

const common = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 uv;
uniform sampler2D scenery;
uniform vec2 focusRange;
uniform float strength;
const float depthLimit=${depthLimit}.0;
float coc(float z) {
  float farBlur=smoothstep(.025,.69,(z-focusRange.y)/max(.15,z));
  float nearBlur=smoothstep(.04,.78,(focusRange.x-z)/max(.15,focusRange.x));
  return strength*max(farBlur,nearBlur*.24);
}
float depthWeight(float a,float b) {
  return 1.-smoothstep(.11+.035*a,.22+.10*a,abs(a-b));
}
`;

const blurFragment = common+`
uniform vec2 blurAxis;
void gather(inout vec4 sum,vec2 offset,float depth,vec2 radius,float weight) {
  vec4 tap=texture2D(scenery,uv+offset*radius);
  float w=depthWeight(depth,tap.a*depthLimit)*weight;
  sum+=vec4(tap.rgb*w,w);
}
void main() {
  vec4 center=texture2D(scenery,uv);
  float depth=center.a*depthLimit;
  vec2 radius=blurAxis*coc(depth);
  vec4 sum=vec4(center.rgb,1.);
  for(int i=1;i<=4;i++){
    float offset=float(i)*.25;
    float weight=exp(-2.6*offset*offset);
    gather(sum,vec2(offset),depth,radius,weight);
    gather(sum,vec2(-offset),depth,radius,weight);
  }
  gl_FragColor=vec4(sum.rgb/sum.a,center.a);
}
`;

const resolveFragment = common+`
uniform sampler2D blurred;
uniform vec2 blurSize;
void resolveTap(inout vec4 sum,vec2 pixel,float depth,float weight) {
  vec4 tap=texture2D(blurred,(pixel+.5)/blurSize);
  float w=depthWeight(depth,tap.a*depthLimit)*weight;
  sum+=vec4(tap.rgb*w,w);
}
void main() {
  vec4 sharp=texture2D(scenery,uv);
  float depth=sharp.a*depthLimit;
  float blendAmount=smoothstep(.01,.27,coc(depth));
  if(blendAmount<.001){
    gl_FragColor=vec4(sharp.rgb,1.);
    return;
  }
  vec2 texel=uv*blurSize-.5;
  vec2 pixel=floor(texel), f=fract(texel);
  vec4 sum=vec4(0.);
  resolveTap(sum,pixel,depth,(1.-f.x)*(1.-f.y));
  resolveTap(sum,pixel+vec2(1.,0.),depth,f.x*(1.-f.y));
  resolveTap(sum,pixel+vec2(0.,1.),depth,(1.-f.x)*f.y);
  resolveTap(sum,pixel+vec2(1.),depth,f.x*f.y);
  vec3 soft=mix(sharp.rgb,sum.rgb/max(sum.a,.001),min(1.,sum.a*2.));
  gl_FragColor=vec4(mix(sharp.rgb,soft,blendAmount),1.);
}
`;

export function focusDepth(bounds,eye,forward) {
  let near=-dot(eye,forward), far=near;
  for (let axis=0;axis<3;axis++) {
    const a=bounds[axis]*forward[axis], b=bounds[axis+3]*forward[axis];
    near+=Math.min(a,b);
    far+=Math.max(a,b);
  }
  return [Math.max(.08,near-.23),Math.max(.25,far+.35)];
}

function program(gl, fragment, names) {
  const handle=gl.createProgram();
  try {
    for (const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
      const shader=gl.createShader(type);
      gl.shaderSource(shader,source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) {
        const error=gl.getShaderInfoLog(shader);
        gl.deleteShader(shader);
        throw new Error(error);
      }
      gl.attachShader(handle,shader);
      gl.deleteShader(shader);
    }
    gl.bindAttribLocation(handle,0,'position');
    gl.linkProgram(handle);
    if (!gl.getProgramParameter(handle,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(handle));
    const uniforms=Object.fromEntries(names.map(name=>[name,gl.getUniformLocation(handle,name)]));
    return {handle,uniforms};
  } catch(error) {
    gl.deleteProgram(handle);
    throw error;
  }
}

function target(gl,width,height,withDepth) {
  const framebuffer=gl.createFramebuffer(), texture=gl.createTexture();
  const depth=withDepth ? gl.createRenderbuffer() : null;
  const dispose=()=>{
    gl.deleteFramebuffer(framebuffer);
    gl.deleteTexture(texture);
    if (depth) gl.deleteRenderbuffer(depth);
  };
  gl.bindFramebuffer(gl.FRAMEBUFFER,framebuffer);
  gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,width,height,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  for (const name of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])
    gl.texParameteri(gl.TEXTURE_2D,name,gl.NEAREST);
  for (const name of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D,name,gl.CLAMP_TO_EDGE);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texture,0);
  if (depth) {
    gl.bindRenderbuffer(gl.RENDERBUFFER,depth);
    gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,width,height);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
  }
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE) {
    dispose();
    throw new Error('Framebuffer incompleto');
  }
  return {framebuffer,texture,width,height,dispose};
}

export function createDepthOfField(gl) {
  let scenery, horizontal, blurred, vertices, blur, resolve, unavailable=false;
  const commonUniforms=['scenery','focusRange','strength'];

  function dispose() {
    scenery?.dispose();
    horizontal?.dispose();
    blurred?.dispose();
    scenery=horizontal=blurred=undefined;
    if (vertices) gl.deleteBuffer(vertices);
    if (blur) gl.deleteProgram(blur.handle);
    if (resolve) gl.deleteProgram(resolve.handle);
    vertices=blur=resolve=undefined;
  }

  return {
    begin(width,height,scale) {
      if (unavailable) return false;
      try {
        if (!vertices) {
          blur=program(gl,blurFragment,[...commonUniforms,'blurAxis']);
          resolve=program(gl,resolveFragment,[...commonUniforms,'blurred','blurSize']);
          vertices=gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER,vertices);
          gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
        }
        const w=Math.max(1,Math.round(width*scale)), h=Math.max(1,Math.round(height*scale));
        gl.activeTexture(gl.TEXTURE0);
        if (scenery?.width!==width || scenery?.height!==height) {
          scenery?.dispose();
          scenery=target(gl,width,height,true);
        }
        if (blurred?.width!==w || blurred?.height!==h) {
          horizontal?.dispose();
          blurred?.dispose();
          horizontal=target(gl,w,h,false);
          blurred=target(gl,w,h,false);
        }
        gl.bindTexture(gl.TEXTURE_2D,null);
        gl.bindFramebuffer(gl.FRAMEBUFFER,scenery.framebuffer);
        return true;
      } catch(error) {
        unavailable=true;
        dispose();
        gl.bindFramebuffer(gl.FRAMEBUFFER,null);
        console.warn('Profundidade de campo indisponível neste WebGL.',error);
        return false;
      }
    },
    resolve(range,strength) {
      const {width,height}=scenery;
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      gl.depthMask(false);
      gl.bindBuffer(gl.ARRAY_BUFFER,vertices);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);

      function use(pass) {
        gl.useProgram(pass.handle);
        gl.uniform1i(pass.uniforms.scenery,0);
        gl.uniform2fv(pass.uniforms.focusRange,range);
        gl.uniform1f(pass.uniforms.strength,strength);
      }

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D,scenery.texture);
      gl.bindFramebuffer(gl.FRAMEBUFFER,horizontal.framebuffer);
      gl.viewport(0,0,horizontal.width,horizontal.height);
      use(blur);
      const radius=Math.min(25,Math.max(7,height*.028));
      gl.uniform2f(blur.uniforms.blurAxis,radius/width,0);
      gl.drawArrays(gl.TRIANGLES,0,3);

      gl.bindFramebuffer(gl.FRAMEBUFFER,blurred.framebuffer);
      gl.bindTexture(gl.TEXTURE_2D,horizontal.texture);
      gl.uniform2f(blur.uniforms.blurAxis,0,radius/height);
      gl.drawArrays(gl.TRIANGLES,0,3);

      gl.bindTexture(gl.TEXTURE_2D,scenery.texture);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      gl.viewport(0,0,width,height);
      use(resolve);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D,blurred.texture);
      gl.uniform2f(resolve.uniforms.blurSize,blurred.width,blurred.height);
      gl.uniform1i(resolve.uniforms.blurred,1);
      gl.drawArrays(gl.TRIANGLES,0,3);
      gl.depthMask(true);
      gl.enable(gl.DEPTH_TEST);
    },
    dispose
  };
}

export { depthLimit };
