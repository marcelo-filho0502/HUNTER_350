import { dot } from './geometry.js';
import { sceneCamera } from './sceneCamera.js';
import { createDepthOfField, depthLimit, focusDepth } from './postprocessing/depthOfField.js';

export function createSceneRenderer(gl, program, canvas, channels) {
  const depthOfField = createDepthOfField(gl);
  const attributes = ['position', 'normal', 'uv'].map(name => gl.getAttribLocation(program, name));
  for (const location of attributes) gl.enableVertexAttribArray(location);
  const uniforms = Object.fromEntries(
    ['eye', 'up', 'right', 'forward', 'lens', 'parallelScale', 'inspection', 'color', 'gloss', 'metal', 'mode', 'pattern', 'detail', 'clearcoat', 'opacity', 'mirror', 'emissive', 'opticalTint', 'opticalPrisms', 'contactDepth', 'lightSource', 'cinematic', 'clock', 'pixelRatio', 'lampPosition', 'lampDirection', 'lampColor', 'lampShape', 'lampLevel', 'lampResponse', 'lampPower', 'lampPattern', 'lampMix', 'lampEmitters[0]', 'lampYaw', 'studio', 'previousStudio', 'sceneTint', 'sceneFill', 'sceneSky', 'sceneLight', 'sceneAmbient', 'sceneExposure', 'sceneShadow', 'sceneVolume', 'sceneFog', 'reflectionMix', 'sceneDissolve',  'qualityDetail','sceneDust','sceneHeadAir','sceneBounds','architectureAmbient','architectureWindow','scenePass','depthLimit','focusRange','focusStrength','workLight','sceneryContacts[0]']
      .map(name => [name, gl.getUniformLocation(program, name)])
  );
  gl.uniform1f(uniforms.depthLimit,depthLimit);
  gl.uniform1i(uniforms.studio,1);
  gl.uniform1i(uniforms.previousStudio,2);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const lerp = (a,b,t) => a+(b-a)*t;
  const emptyContacts = new Float32Array(16);
  function lighting(profile) {
    const bounds = profile.bounds;
    gl.uniform4fv(uniforms.workLight,profile.workLight ?? [0,0,0,0]);
    gl.uniform4fv(uniforms['sceneryContacts[0]'],profile.contacts ?? emptyContacts);
    gl.uniform4fv(uniforms.architectureWindow,profile.aperture ?? [0,0,0,0]);
    gl.uniform4fv(uniforms.sceneBounds,bounds ? [...bounds.x,...bounds.z] : [-100,100,-100,100]);
    for(const [name,values] of Object.entries({
      lightSource:profile.key,sceneTint:profile.tint,sceneFill:profile.fill,sceneSky:profile.sky
    })) gl.uniform3fv(uniforms[name],values);
    for(const [name,value] of Object.entries({
      cinematic:profile.volume,sceneLight:profile.light,sceneAmbient:profile.ambient,
      sceneExposure:profile.exposure,sceneShadow:profile.shadow,sceneVolume:profile.volume,
      sceneFog:profile.fog ?? .32,sceneDust:profile.dust,sceneHeadAir:profile.headAir,
      architectureAmbient:profile.architectureAmbient ?? -1
    })) gl.uniform1f(uniforms[name],value);
  }

  function drawScene({ camera, bikeBounds, inspection, orthographic, useVehicleBounds, focus, windowDust, environment, quality, wire, opaque, overlays, transparent, beam, dust, sceneStart, now, reducedMotion, lamp, lampLevel, lampAir }) {
    const analyzing=['clay','zebra','normals','wireframe'].includes(inspection);
    const neutral=inspection!=='normal';
    const {previous,target,mix} = environment;
    const current = target.profile, old = previous?.profile;
    const ratio = Math.min(devicePixelRatio || 1, 2,
      Math.sqrt(quality.pixels/Math.max(1,canvas.clientWidth*canvas.clientHeight)));
    const width = Math.max(1, Math.round(canvas.clientWidth * ratio));
    const height = Math.max(1, Math.round(canvas.clientHeight * ratio));
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    gl.viewport(0, 0, width, height);
    const background = neutral?[.48,.49,.51]:old ? current.sky.map((v,i)=>lerp(old.sky[i],v,mix)) : current.sky;
    gl.clearColor(...background,1);
    gl.depthMask(true);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const {eye,forward,right,up,focal,distance} = sceneCamera(camera,width/height,neutral?{cameraFloor:-10}:current,neutral?null:old,neutral?1:mix,useVehicleBounds?bikeBounds:undefined);
    gl.uniform1f(uniforms.parallelScale,orthographic?Math.max(.2,distance):0);
    gl.uniform1f(uniforms.inspection,0);
    for (const [name,value] of Object.entries({eye,forward,right,up}))
      gl.uniform3fv(uniforms[name],value);
    gl.uniform2f(uniforms.lens,focal*height/width,focal);
    function bindReflections() {
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D,target.texture);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D,previous?.texture ?? target.texture);
      gl.activeTexture(gl.TEXTURE0);
    }
    bindReflections();
    gl.uniform1f(uniforms.reflectionMix,mix);
    gl.uniform1f(uniforms.qualityDetail,quality.detail);
    gl.uniform1f(uniforms.pixelRatio,ratio);
    gl.uniform1f(uniforms.clock,reducedMotion?0:(now-sceneStart)*.001);
    gl.uniform1f(uniforms.lampLevel, lampLevel);
    if (lampLevel > 0) {
      gl.uniform3fv(uniforms.lampPosition, lamp.origin);
      gl.uniform3fv(uniforms.lampDirection, lamp.direction);
      gl.uniform3fv(uniforms.lampColor, lamp.color);
      gl.uniform3f(uniforms.lampShape, lamp.range, ...lamp.spread);
      gl.uniform1f(uniforms.lampPower, lamp.power);
      gl.uniform4f(uniforms.lampPattern, lamp.cutoff,lamp.edge,lamp.core,lamp.grille ?? 0);
      gl.uniform2f(uniforms.lampMix, lamp.air,lamp.floor);
      gl.uniform4fv(uniforms['lampEmitters[0]'],lamp.positions);
      gl.uniform4fv(uniforms.lampYaw,lamp.yaw);
    }
    const transparentOrder = [...transparent].sort((a,b)=>dot(b.center,forward)-dot(a.center,forward));
    function drawScenery(pass) {
      gl.uniform1f(uniforms.scenePass,pass);
      if (previous) {
        lighting(old);
        gl.uniform1f(uniforms.sceneDissolve,-Math.max(.00001,mix));
        for (const item of previous.geometry.solids) drawItem(item,7);
      }
      lighting(current);
      gl.uniform1f(uniforms.sceneDissolve,mix);
      for (const item of target.geometry.solids) drawItem(item,7);
    }

    const strength = focus*((current.depthOfField ? mix : 0)+(old?.depthOfField ? 1-mix : 0));
    const defocus = !orthographic && !neutral && strength>.005 && depthOfField.begin(width,height,quality.blurScale);
    if (defocus) {
      const range=focusDepth(bikeBounds,eye,forward);
      gl.clearColor(...background,1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      drawScenery(1);
      depthOfField.resolve(range,strength);
      gl.useProgram(program);
      bindReflections();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D,null);
      // Restore architecture occlusion at native MSAA resolution before the bike.
      gl.colorMask(false,false,false,false);
      drawScenery(2);
      gl.colorMask(true,true,true,true);
      gl.uniform2fv(uniforms.focusRange,range);
    } else if(!neutral) {
      drawScenery(0);
    }
    gl.uniform1f(uniforms.focusStrength,defocus ? strength : 0);

    const blended = old ? {...current} : current;
    if(old){
      for(const field of ['light','ambient','exposure','shadow','volume','dust','headAir'])
        blended[field]=lerp(old[field], current[field],mix);
      for(const field of ['tint','fill','key'])
        blended[field]=current[field].map((v,i)=>lerp(old[field][i],v,mix));
    }
    const profile=neutral?{...blended,tint:[1,1,1],fill:[.80,.80,.80],key:[1.6,2.7,2.4],
      ambient:.64,light:1.16,volume:0,headAir:0,dust:0,fog:0}:blended;
    lighting({...profile,volume:profile.volume*quality.volume,headAir:profile.headAir*quality.volume});
    gl.uniform1f(uniforms.inspection,inspection==='clay'||wire?1:inspection==='zebra'?2:inspection==='normals'?3:0);
    for(const item of opaque) drawItem(item);
    if(wire) {
      gl.uniform1f(uniforms.inspection,4);
      gl.depthFunc(gl.LEQUAL);
      drawItem(wire);
      gl.depthFunc(gl.LESS);
    }
    if (!analyzing) for(const item of overlays) drawItem(item);
    if(lampLevel>0 && blended.headAir>.01) drawItem(lampAir);
    if(!wire) for(const item of transparentOrder) drawItem(item);
    gl.uniform1f(uniforms.inspection,0);
    if(profile.volume>.01) drawItem(beam);
    if(profile.dust>.01) drawItem(dust,4,Math.max(1,Math.round(dust.count*quality.detail)));
    if (!neutral && windowDust && profile.aperture)
      drawItem(windowDust,4,Math.max(1,Math.round(windowDust.count*quality.detail)));
    gl.depthMask(true);
    gl.disable(gl.BLEND);

    function drawItem(item,mode=item.mode,count=item.count) {
      if (item.mat?.hidden) return;
      const alpha = (mode !== 0 && mode !== 7) || Boolean(item.center);
      if (alpha && !analyzing) gl.enable(gl.BLEND);
      else gl.disable(gl.BLEND);
      gl.depthMask(!alpha || analyzing);
      gl.bindBuffer(gl.ARRAY_BUFFER, item.buffer);
      attributes.forEach((attr, index) =>
        gl.vertexAttribPointer(attr,index===2?2:3,gl.FLOAT,false,item.lines?12:32,item.lines?0:index*12));
      gl.uniform1f(uniforms.mode,mode);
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
      gl.drawArrays(item.lines?gl.LINES:mode===4?gl.POINTS:gl.TRIANGLES,0,count);
    }
  };
  drawScene.dispose=depthOfField.dispose;
  return drawScene;
}
