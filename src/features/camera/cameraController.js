import { sub } from '../../renderer/geometry.js';
import { defaultModels } from '../../data/modelParts.js';
import { defaultFov, studioAngle, partViews } from './cameraPresets.js';

export function createCameraController({ canvas, motion, options, render, onInteract, onOrbit }) {
  const pointers = new Map();
  const initial = {
    azimuth: studioAngle[0], elevation: studioAngle[1],
    zoom: 1, height: .625, x: 0, fov: defaultFov
  };
  const camera = { ...initial };
  const target = { ...camera };
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const smoothstep = value => {
    const t=clamp(value,0,1);
    return t*t*(3-2*t);
  };
  let previous = 0;
  const orbitConfig = {baseSpeed:.00007, resumeDelay:2500, accelerationDuration:3500, decelerationDuration:400};
  let hasInteracted = false;
  let waitUntil = -Infinity;
  let slowingSince = -Infinity;
  let speed = orbitConfig.baseSpeed;
  let slowingFrom = speed;
  let angleActive = false;
  let focusTransition;
  function update(now) {
    const elapsed = Math.min(50, now - previous);
    previous = now;
    if (motion.matches || pointers.size || focusTransition) {
      speed = 0;
    } else if (now<waitUntil) {
      speed = slowingFrom*(1-smoothstep((now-slowingSince)/orbitConfig.decelerationDuration));
    } else {
      speed = orbitConfig.baseSpeed*smoothstep((now-waitUntil)/orbitConfig.accelerationDuration);
      if (angleActive && speed>.000001) {
        angleActive=false;
        onOrbit();
      }
    }
    target.azimuth += speed*elapsed;
    if (focusTransition) {
      const time = Math.min(1, (now - focusTransition.start) / 600);
      const progress = motion.matches ? 1 : time * time * (3 - 2 * time);
      for (const key of focusTransition.keys) {
        camera[key] = focusTransition.from[key] + (target[key] - focusTransition.from[key]) * progress;
      }
      if (progress === 1) {
        focusTransition = undefined;
        waitUntil = Math.max(waitUntil, now+orbitConfig.resumeDelay);
      }
    }
    let moving = false;
    for (const key of Object.keys(camera)) {
      if (focusTransition?.keys.includes(key)) continue;
      const delta = target[key] - camera[key];
      if (!motion.matches && Math.abs(delta) > .0001) {
        camera[key] += delta * (1 - Math.exp(-elapsed / 62));
        moving = true;
      } else {
        camera[key] = target[key];
      }
    }
    return moving || Boolean(focusTransition);
  }

  function interact(extra = 0, stop = false) {
    if (!hasInteracted) onInteract();
    hasInteracted = true;
    const now = performance.now();
    if (now>=waitUntil || stop) {
      slowingSince = now;
      slowingFrom = stop ? 0 : speed;
    }
    waitUntil = now+orbitConfig.resumeDelay+extra;
  }
  function orbit(dx, dy) {
    if (!dx && !dy) return;
    interact(0,true);
    if (focusTransition?.keys.includes('azimuth')) {
      focusTransition.keys = focusTransition.keys.filter(key => key !== 'azimuth' && key !== 'elevation');
      target.azimuth = camera.azimuth;
      target.elevation = camera.elevation;
    }
    angleActive = false;
    onOrbit();
    target.azimuth -= dx * .009;
    target.elevation = clamp(target.elevation + dy * .009,
      Math.min(-.26,target.elevation), Math.max(.26,target.elevation));
    render();
  }
  function zoom(factor) {
    interact();
    if (focusTransition) focusTransition.keys = focusTransition.keys.filter(key => key !== 'zoom');
    target.zoom = clamp(target.zoom * factor, .65, 1.55);
    render();
  }
  canvas.addEventListener('pointerdown', event => {
    interact();
    canvas.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, [event.clientX, event.clientY]);
    canvas.classList.add('dragging');
  }, options);
  canvas.addEventListener('pointermove', event => {
    const old = pointers.get(event.pointerId);
    if (!old) return;
    const next = [event.clientX, event.clientY];
    const other = [...pointers].find(([id]) => id !== event.pointerId)?.[1];
    pointers.set(event.pointerId, next);
    if (other) zoom(Math.hypot(...sub(next, other)) / Math.max(1, Math.hypot(...sub(old, other))));
    else orbit(next[0] - old[0], next[1] - old[1]);
  }, options);
  canvas.addEventListener('lostpointercapture', event => {
    pointers.delete(event.pointerId);
    if (!pointers.size) { canvas.classList.remove('dragging'); interact(0,true); render(); }
  }, options);
  canvas.addEventListener('wheel', event => {
    event.preventDefault();
    interact();
    const pixels = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? canvas.clientHeight : 1);
    zoom(Math.exp(-clamp(pixels, -150, 150) * .0015));
  }, { ...options, passive: false });
  canvas.addEventListener('keydown', event => {
    const movements = { ArrowLeft: [-18, 0], ArrowRight: [18, 0], ArrowUp: [0, 18], ArrowDown: [0, -18] };
    if (movements[event.key]) orbit(...movements[event.key]);
    else if (event.key === '+' || event.key === '=') zoom(1.11);
    else if (event.key === '-') zoom(.9);
    else return;
    event.preventDefault();
    interact();
  }, options);
  return {
    camera, update, interact,
    focusPart(part) {
      interact(600,true);
      const view = { ...partViews[part] };
      angleActive=false;
      if ('azimuth' in view) {
        const turn = Math.PI * 2;
        // Take the shortest path to the lateral view on the visible side.
        const leftSide = Math.cos(camera.azimuth) < 0;
        const lateral = Object.hasOwn(defaultModels,part) ? view.azimuth : leftSide ? Math.PI - view.azimuth : view.azimuth;
        view.azimuth = lateral + Math.round((camera.azimuth - lateral) / turn) * turn;
        onOrbit();
      }
      focusTransition = { from: { ...camera }, start: performance.now(), keys: Object.keys(view) };
      Object.assign(target, view);
      render();
    },
    setView(azimuth, elevation) {
      interact(600,true);
      angleActive=true;
      const turn = Math.PI * 2;
      const nearest = azimuth + Math.round((camera.azimuth - azimuth) / turn) * turn;
      Object.assign(target, { ...initial, fov: target.fov, azimuth: nearest, elevation });
      focusTransition = { from:{...camera}, start:performance.now(), keys:Object.keys(target) };
      render();
    },
    setFov(fov) {
      interact();
      if (focusTransition) focusTransition.keys = focusTransition.keys.filter(key=>key!=='fov');
      target.fov = clamp(fov, 24, 70);
      render();
    },
    zoom,
    reset() {
      interact(600,true);
      angleActive = true;
      const turn = 2*Math.PI;
      const nearest=initial.azimuth+Math.round((camera.azimuth-initial.azimuth)/turn)*turn;
      Object.assign(target, initial, {azimuth:nearest});
      focusTransition = {from:{...camera}, start:performance.now(), keys:Object.keys(target)};
      render();
    }
  };
}
