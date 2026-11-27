import assert from 'node:assert/strict';
import test from 'node:test';
import { createBike } from '../src/model/createBike.js';
import { bikeAnchors } from '../src/model/bikeAnchors.js';
import { panelLoft } from '../src/model/shared/panelGeometry.js';
import { modelParts } from '../src/data/modelParts.js';
import { cross, dot, unit } from '../src/renderer/geometry.js';
import { transform } from '../src/renderer/transforms.js';

test('operações vetoriais e polos de um loft geram valores finitos', () => {
  assert.deepEqual(cross([1,0,0], [0,1,0]), [0,0,1]);
  assert.equal(dot([1,0,0], [0,1,0]), 0);
  assert.deepEqual(unit([0,4,0]), [0,1,0]);
  const mesh = panelLoft([[-1,1],[1,1],[1,-1],[-1,-1]], [0,0], [[1,.1],[1,.2],[0,.2]], 1);
  assert.ok(mesh.data.length > 0 && mesh.data.every(Number.isFinite));
  assert.equal(bikeAnchors.frontAxle[0] - bikeAnchors.rearAxle[0], 1.37);
});

test('motocicleta e todas as variantes têm malhas finitas e preservam as oito cores', t => {
  Object.defineProperty(globalThis, 'document', { configurable: true, value: {
    createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => {} }) })
  }});
  globalThis.Path2D = class {};
  t.after(() => { delete globalThis.document; delete globalThis.Path2D; });
  const { bike, finishes, buildModel } = createBike();
  assert.deepEqual(Object.keys(finishes), ['paint', 'logo', 'trim', 'seat', 'rim', 'shocks', 'shockBody', 'exhaust']);
  for (const [key, finish] of Object.entries(finishes)) {
    if (key !== 'rim') assert.ok(bike.children.some(part => part.mat === finish));
  }
  for (const part of bike.children) assert.ok(transform(part).every(Number.isFinite));
  for (const [part, {models}] of Object.entries(modelParts)) {
    for (const id of Object.keys(models)) {
      const meshes = buildModel[part](id).children;
      const description = part + '/' + id;
      if (part === 'wheels') assert.ok(meshes.some(mesh => mesh.mat === finishes.rim));
      assert.ok(meshes.length > 0, description);
      for (const mesh of meshes) {
        const data = transform(mesh);
        assert.ok(data.every(Number.isFinite), description);
        if (part !== 'plate') continue;
        const [axleX, axleY] = bikeAnchors.rearAxle;
        for (let i = 0; i < data.length; i += 8) {
          if (id.startsWith('side') && Math.abs(data[i+2]) > .075) continue;
          const rearRadius = Math.hypot(data[i] - axleX, data[i+1] - axleY);
          assert.ok(rearRadius > axleY + .025, description + ' invade a folga do pneu traseiro');
        }
      }
    }
  }
});
