import { test } from 'node:test';
import assert from 'node:assert/strict';
import { groupBlocks, renderSection } from './section.js';

test('groupBlocks fusiona bloques agrupables contiguos y ordena por orden', () => {
  const units = groupBlocks([
    { type: 'captura', orden: 2, archivo: 'b.png', tituloPie: '', pie: '' },
    { type: 'text', orden: 1, estilo: 'lead', texto: 'Intro' },
    { type: 'captura', orden: 3, archivo: 'c.png', tituloPie: '', pie: '' },
  ]);
  assert.equal(units.length, 2);
  assert.equal(units[0].kind, 'single');
  assert.equal(units[1].kind, 'group');
  assert.equal(units[1].items.length, 2);
});

test('groupBlocks separa grupos del mismo tipo si hay un bloque intermedio', () => {
  const units = groupBlocks([
    { type: 'captura', orden: 1, archivo: 'a.png', tituloPie: '', pie: '' },
    { type: 'callout', orden: 2, tipo: 'info', icono: 'i', texto: 'x' },
    { type: 'captura', orden: 3, archivo: 'b.png', tituloPie: '', pie: '' },
  ]);
  assert.equal(units.length, 3);
  assert.equal(units[0].kind, 'group');
  assert.equal(units[1].kind, 'single');
  assert.equal(units[2].kind, 'group');
});

test('renderSection numera y envuelve contenido en un card', () => {
  const html = renderSection({
    id: 'alcance', titulo: 'Alcance',
    blocks: [{ type: 'text', orden: 1, estilo: 'lead', texto: 'Como participante...' }],
  }, 1);
  assert.match(html, /<section id="alcance">/);
  assert.match(html, /<div class="sec-head"><div class="num">1<\/div><h2>Alcance<\/h2><\/div>/);
  assert.match(html, /<div class="card">/);
  assert.match(html, /<p class="lead">Como participante\.\.\.<\/p>/);
});

test('renderSection deja FAQ fuera del card', () => {
  const html = renderSection({
    id: 'faq', titulo: 'Preguntas frecuentes',
    blocks: [{ type: 'faq', orden: 1, pregunta: 'P', respuesta: 'R' }],
  }, 6);
  assert.ok(!html.includes('<div class="card">'));
  assert.match(html, /<details class="faq">/);
});
