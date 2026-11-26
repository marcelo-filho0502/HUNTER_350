import { vertex, fragment } from './shaders/mainShaders.js';

export function createWebGLResources(gl) {
  const program = gl.createProgram();
  const shaders = [];
  const resources = [];
  const environments = new Map();
  function dispose() {
    for (const { buffer, texture } of resources) {
      gl.deleteBuffer(buffer);
      if (texture) gl.deleteTexture(texture);
    }
    for (const shader of shaders) gl.deleteShader(shader);
    for(const environment of environments.values()) gl.deleteTexture(environment);
    gl.deleteProgram(program);
  }

  function compile() {
    const extension = gl.getExtension('OES_standard_derivatives');
    const fragmentSource = extension
      ? '#extension GL_OES_standard_derivatives : enable\n#define SURFACE_DERIVATIVES\n' + fragment
      : fragment;
    for (const [type, code] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragmentSource]]) {
      const shader = gl.createShader(type);
      shaders.push(shader);
      gl.shaderSource(shader, code);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    for (const shader of shaders.splice(0)) {
      gl.detachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.useProgram(program);
  }

  return { program, resources, environments, compile, dispose };
}
