import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SHEETS, BLOCK_SHEETS, GROUPABLE_TYPES } from './schema.js';

test('SHEETS lista las 14 hojas del libro', () => {
  assert.equal(Object.keys(SHEETS).length, 14);
  assert.equal(SHEETS.CAPTURAS, 'Capturas');
});

test('BLOCK_SHEETS mapea cada hoja de bloque a un type', () => {
  const capturas = BLOCK_SHEETS.find(b => b.sheet === 'Capturas');
  assert.equal(capturas.type, 'captura');
  assert.deepEqual(capturas.columns, ['SeccionID', 'Orden', 'archivo', 'tituloPie', 'pie']);
});

test('GROUPABLE_TYPES incluye capturas pero no text ni callout', () => {
  assert.ok(GROUPABLE_TYPES.has('captura'));
  assert.ok(!GROUPABLE_TYPES.has('text'));
  assert.ok(!GROUPABLE_TYPES.has('callout'));
});
