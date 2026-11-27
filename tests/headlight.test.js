import assert from 'node:assert/strict';
import test from 'node:test';
import { createHeadlightController } from '../src/features/lighting/headlightController.js';
import { headlightBeam, maxEmitters } from '../src/environment/headlightBeam.js';
import { headlightModels } from '../src/data/modelParts.js';
import { createHeadlight } from '../src/model/accessories/headlights.js';

test('transições interpolam a intensidade e podem ser invertidas sem salto', () => {
  const light = createHeadlightController();
  assert.equal(light.at(0), 0);
  light.set(true, 100);
  assert.equal(light.at(250), .5);
  light.set(false, 250);
  assert.equal(light.at(250), .5);
  assert.equal(light.at(360), .25);
  assert.equal(light.at(470), 0);
  assert.equal(light.transitioning(470), false);
  light.set(true, 600);
  assert.equal(light.at(900), 1);
});

test('as nove ópticas têm perfis distintos e emissores alinhados às lentes', () => {
  const material = { color: { value: 0xaaaaaa } };
  const materials = { dark: material, chrome: material, reflector: material, lens: material, optical: material, white: material };
  const center = [.598,.899,0];
  const signatures = new Set();
  for (const id of Object.keys(headlightModels)) {
    const model = createHeadlight(id, center, .101, materials);
    const beam = headlightBeam(id, model.lightOrigin, model.lightEmitters);
    assert.equal(model.lightOrigin[0], center[0] - .004 + (id === 'bates' ? .019 : .014));
    assert.ok(beam.direction[0] > 0 && beam.direction[1] < 0);
    assert.ok(beam.power > 2 && beam.range > 4);
    assert.equal(beam.emitters.length, beam.weights.length);
    assert.ok(beam.emitters.length <= maxEmitters);
    for (const source of beam.emitters) {
      assert.ok(source.origin[0] <= model.lightOrigin[0]);
      assert.ok(source.origin[0] > center[0]);
      assert.ok(source.weight > 0);
    }
    if (id === 'dualProjector') {
      assert.equal(beam.emitters.length, 2);
      assert.ok(beam.emitters[0].yaw < 0 && beam.emitters[1].yaw > 0);
    }
    signatures.add(JSON.stringify([beam.spread, beam.pitch, beam.cutoff, beam.core, beam.edge, beam.grille]));
    assert.ok(model.children.some(part => part.mat.lampResponse >= .37));
  }
  assert.equal(signatures.size, 9);
});
