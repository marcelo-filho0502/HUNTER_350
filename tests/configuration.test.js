import assert from 'node:assert/strict';
import test from 'node:test';
import { palette, factoryFinishes } from '../src/data/palette.js';
import { defaultModels, modelParts, validModel } from '../src/data/modelParts.js';
import { readFinishes, readModels, saveFinishes } from '../src/features/customization/configurationStorage.js';
import { createCustomizationController } from '../src/features/customization/customizationController.js';

const key = 'garagem350.finishes.v1';

function mockStorage(t, saved) {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous);
    else delete globalThis.localStorage;
  });
  let value = saved;
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: name => { assert.equal(name, key); return value; },
    setItem: (name, next) => { assert.equal(name, key); value = next; }
  }});
  return () => JSON.parse(value);
}

test('acessórios mantêm os identificadores e as opções', () => {
  assert.deepEqual(defaultModels, { tailLight: 'original', headlight: 'original', mirrors: 'original',
    wheels: 'original', tires: 'original', plate: 'original' });
  assert.deepEqual(Object.values(modelParts).map(({models}) => Object.keys(models).length), [6, 9, 9, 5, 4, 6]);
  assert.equal(validModel('unknown', 'original'), false);
  assert.equal(validModel('headlight', 'toString'), false);
});

test('carrega índices antigos, cores hexadecimais e modelos válidos pela chave existente', t => {
  const stored = mockStorage(t, '{"paint":2,"trim":"#123ABC","rim":"azul","models":{"headlight":"bates","mirrors":"unknown"}}');
  assert.deepEqual(readFinishes(), { ...factoryFinishes, paint: palette.paint.options[2][1], trim: '#123abc' });
  assert.deepEqual(readModels(), { ...defaultModels, headlight: 'bates' });
  saveFinishes(readFinishes());
  assert.deepEqual(stored(), { ...readFinishes(), models: readModels() });
});

test('dados inválidos usam os valores de fábrica', t => {
  mockStorage(t, '{');
  assert.deepEqual(readFinishes(), factoryFinishes);
  assert.deepEqual(readModels(), defaultModels);
});

test('personalização valida, salva e restaura cores e modelos', t => {
  const stored = mockStorage(t, null);
  const customize = createCustomizationController();
  const calls = [];
  customize.attach({
    color: (...args) => calls.push(args),
    setModel: (...args) => calls.push(args)
  });
  assert.equal(customize.setColor('paint', 'bad'), false);
  assert.equal(customize.setModel('mirrors', 'bad'), false);
  assert.equal(customize.setColor('trim', '#fedcba'), true);
  assert.equal(customize.setModel('mirrors', 'touring'), true);
  assert.deepEqual(calls, [['trim', '#fedcba'], ['mirrors', 'touring']]);
  assert.equal(stored().trim, '#fedcba');
  assert.equal(stored().models.mirrors, 'touring');
  assert.equal(customize.setModel('wheels', 'sport'), true);
  assert.equal(customize.setModel('tires', 'scramblerLight'), true);
  assert.equal(customize.setModel('plate', 'sideRight'), true);
  assert.deepEqual(readModels(), {
    ...defaultModels, mirrors: 'touring', wheels: 'sport', tires: 'scramblerLight', plate: 'sideRight'
  });
  customize.reset();
  assert.deepEqual(stored(), { ...factoryFinishes, models: defaultModels });
});
