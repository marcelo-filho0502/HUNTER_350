import { studioSource } from '../environment/studioLighting.js';
import { cross, dot, sub, unit } from './geometry.js';

export function createSceneRenderer(gl, program, canvas, channels) {
  const attributes = ['position', 'normal', 'uv'].map(name => gl.getAttribLocation(program, name));
  for (const location of attributes) gl.enableVertexAttribArray(location);
  const uniforms = Object.fromEntries(
    ['eye', 'up', 'right', 'forward', 'lens', 'color', 'gloss', 'metal', 'mode', 'pattern', 'detail', 'clearcoat', 'opacity', 'mirror', 'emissive', 'opticalTint', 'opticalPrisms', 'contactDepth', 'lightSource', 'cinematic', 'clock', 'pixelRatio', 'lampPosition', 'lampDirection', 'lampColor', 'lampShape', 'lampLevel', 'lampResponse']
      .map(name => [name, gl.getUniformLocation(program, name)])
  );
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  return function drawScene({ camera, studio, shadow, opaque, overlays, transparent, beam, dust, sceneStart, now, reducedMotion, lamp, lampLevel, lampFloor, lampAir }) {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.round(canvas.clientWidth * ratio));
    const height = Math.max(1, Math.round(canvas.clientHeight * ratio));
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    gl.viewport(0, 0, width, height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const aspect = width / height;
    const distance = Math.max(2.20, 4.53 / aspect) / camera.zoom;
    const aim = [camera.x, camera.height, 0];
    const eye = [
      camera.x + Math.sin(camera.azimuth) * Math.cos(camera.elevation) * distance,
      camera.height + Math.sin(camera.elevation) * distance,
      Math.cos(camera.azimuth) * Math.cos(camera.elevation) * distance
    ];
    const forward = unit(sub(aim, eye)), right = unit(cross(forward, [0, 1, 0]));
    for (const [name, value] of Object.entries({ eye, forward, right, up: cross(right, forward) })) {
      gl.uniform3fv(uniforms[name], value);
    }
    const focal = 1 / Math.tan(camera.fov * Math.PI / 360);
    gl.uniform2f(uniforms.lens, focal / aspect, focal);
    gl.uniform3fv(uniforms.lightSource,studioSource);
    gl.uniform1f(uniforms.cinematic,studio==='cinematic'?1:0);
    gl.uniform1f(uniforms.pixelRatio,ratio);
    gl.uniform1f(uniforms.clock,reducedMotion?0:(now-sceneStart)*.001);
    gl.uniform1f(uniforms.lampLevel, lampLevel * lamp.power);
    if (lampLevel > 0) {
      gl.uniform3fv(uniforms.lampPosition, lamp.origin);
      gl.uniform3fv(uniforms.lampDirection, lamp.direction);
      gl.uniform3fv(uniforms.lampColor, lamp.color);
      gl.uniform3f(uniforms.lampShape, lamp.range, lamp.horizontal, lamp.vertical);
    }
    const transparentOrder = [...transparent].sort((a,b)=>dot(b.center,forward)-dot(a.center,forward));
    const ambient=studio==='cinematic' ? (reducedMotion ? [beam] : [beam,dust]) : [];
    const floor = lampLevel > 0 ? [lampFloor] : [];
    const scattering = lampLevel > 0 ? [lampAir] : [];
    for (const item of [shadow, ...floor, ...opaque, ...overlays, ...scattering, ...transparentOrder, ...ambient]) {
      const alpha = item.mode !== 0 || Boolean(item.center);
      if (alpha) gl.enable(gl.BLEND);
      else gl.disable(gl.BLEND);
      gl.depthMask(!alpha);
      gl.bindBuffer(gl.ARRAY_BUFFER, item.buffer);
      attributes.forEach((attr, index) =>
        gl.vertexAttribPointer(attr, index === 2 ? 2 : 3, gl.FLOAT, false, 32, index * 12));
      gl.uniform1f(uniforms.mode, item.mode);
      if (item.mat) {
        gl.uniform3fv(uniforms.color, channels(item.mat.color.value).map(channel => channel / 255));
        gl.uniform1f(uniforms.gloss, 8 + (1 - (item.mat.roughness ?? .5)) * 56);
        gl.uniform1f(uniforms.metal, item.mat.metalness ?? 0);
        const detail = item.mat.surface;
        gl.uniform1f(uniforms.pattern, detail?.pattern ?? 0);
        gl.uniform3f(uniforms.detail, detail?.scale ?? 0, detail?.amount ?? 0, detail?.bump ?? 0);
        gl.uniform1f(uniforms.clearcoat, item.mat.clearcoat ?? 0);
        gl.uniform1f(uniforms.opacity, item.mat.opacity ?? 1);
        gl.uniform1f(uniforms.mirror, item.mat.mirror ?? 0);
        gl.uniform1f(uniforms.lampResponse, item.mat.lampResponse ?? 0);
        gl.uniform1f(uniforms.emissive, item.mat.emissive ?? 0);
        gl.uniform1f(uniforms.opticalTint, item.mat.opticalTint ?? 0);
        gl.uniform1f(uniforms.opticalPrisms, item.mat.opticalPrisms ?? 0);
        gl.uniform1f(uniforms.contactDepth, item.mat.contact ?? 0);
      }
      if (item.texture) gl.bindTexture(gl.TEXTURE_2D, item.texture);
      gl.drawArrays(item.mode===4?gl.POINTS:gl.TRIANGLES, 0, item.count);
    }
    gl.depthMask(true);
    gl.disable(gl.BLEND);
  };
}
