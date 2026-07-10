import { test } from 'node:test';
import assert from 'node:assert/strict';
import { escapeHtml, inline, lines } from './format.js';

test('escapeHtml escapa caracteres especiales', () => {
  assert.equal(escapeHtml('a & b <c> "d"'), 'a &amp; b &lt;c&gt; &quot;d&quot;');
});

test('escapeHtml maneja null/undefined como cadena vacía', () => {
  assert.equal(escapeHtml(null), '');
  assert.equal(escapeHtml(undefined), '');
});

test('inline convierte negrita tras escapar', () => {
  assert.equal(inline('presenta tu **código QR**'), 'presenta tu <b>código QR</b>');
  assert.equal(inline('a < b y **x**'), 'a &lt; b y <b>x</b>');
});

test('lines separa por saltos y descarta vacíos', () => {
  assert.deepEqual(lines('uno\n\n  dos  \ntres'), ['uno', 'dos', 'tres']);
  assert.deepEqual(lines(''), []);
});
