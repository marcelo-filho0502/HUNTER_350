import assert from 'node:assert/strict';
import test from 'node:test';
import { createCameraController } from '../src/features/camera/cameraController.js';
import { cameraViews, plateView } from '../src/features/camera/cameraPresets.js';

function controller(reduced = false) {
  return createCameraController({
    canvas: new EventTarget(), motion: {matches: reduced}, options: {},
    render() {}, onInteract() {}, onOrbit() {}
  });
}

test('o percurso escolhe o ângulo curto e a órbita retoma do mesmo foco', () => {
  const views = controller();
  let now = performance.now();
  views.setView(cameraViews.rearLeft[1]);
  views.update(now + 300);
  assert.ok(views.camera.azimuth < .33 && views.camera.azimuth > -2.42);
  now += 700;
  views.update(now);
  assert.equal(views.camera.azimuth, -2.42);
  views.update(now + 2600);
  assert.ok(views.camera.azimuth > -2.42 && views.camera.azimuth < -2.40);
  views.setAutoOrbit(false);
  views.update(now + 6500);
  assert.ok(views.camera.azimuth < -2.40);
});

test('movimento reduzido, placa lateral e modo piloto mantêm o enquadramento', () => {
  const views = controller(true);
  const plate = plateView('sideLeft');
  views.setView(plate);
  views.update(performance.now() + 100);
  assert.equal(views.camera.z, plate.z);
  assert.ok(views.camera.z < 0 && plateView('sideRight').z > 0);
  views.setView(cameraViews.rider[1]);
  views.update(performance.now() + 200);
  assert.equal(views.camera.cockpit, 1);
  assert.equal(views.camera.fov, 59);
  assert.equal(Object.keys(cameraViews).length, 30);
});
