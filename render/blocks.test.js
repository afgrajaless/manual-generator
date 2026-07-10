import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  renderText, renderStepsGroup, renderCallout, renderGlossaryGroup, renderFaqGroup,
  renderGalleryGroup, renderGoalsGroup, renderScopeGroup,
  renderRolesGroup, renderSupportGroup, renderDownloadGroup,
} from './blocks.js';

test('renderText usa clase lead y convierte negrita', () => {
  assert.equal(renderText({ estilo: 'lead', texto: 'Hola **mundo**' }), '<p class="lead">Hola <b>mundo</b></p>');
});

test('renderText soporta h3 y párrafo simple', () => {
  assert.equal(renderText({ estilo: 'h3', texto: 'Título' }), '<h3>Título</h3>');
  assert.equal(renderText({ estilo: 'parrafo', texto: 'Texto' }), '<p>Texto</p>');
});

test('renderStepsGroup arma una lista ol.steps', () => {
  const html = renderStepsGroup([{ texto: 'Abre la app' }, { texto: 'Ingresa' }]);
  assert.match(html, /<ol class="steps">/);
  assert.match(html, /<li>Abre la app<\/li>/);
  assert.match(html, /<li>Ingresa<\/li>/);
});

test('renderCallout aplica variante tip', () => {
  assert.equal(
    renderCallout({ tipo: 'tip', icono: '✅', texto: 'Listo' }),
    '<div class="callout tip"><span class="i">✅</span><div>Listo</div></div>',
  );
});

test('renderGlossaryGroup arma dl.glossary', () => {
  const html = renderGlossaryGroup([{ termino: 'Evento', definicion: 'Un **contenedor**' }]);
  assert.match(html, /<dl class="glossary">/);
  assert.match(html, /<dt>Evento<\/dt><dd>Un <b>contenedor<\/b><\/dd>/);
});

test('renderFaqGroup arma details.faq por pregunta', () => {
  const html = renderFaqGroup([{ pregunta: '¿Usuario?', respuesta: 'El institucional' }]);
  assert.match(html, /<details class="faq"><summary>¿Usuario\?<\/summary>/);
  assert.match(html, /<div class="a">El institucional<\/div>/);
});

test('renderGalleryGroup arma figuras con phone e img desde assets/', () => {
  const html = renderGalleryGroup([{ archivo: 'login.png', tituloPie: 'Login', pie: 'Ingreso' }]);
  assert.match(html, /<div class="gallery">/);
  assert.match(html, /<div class="phone"><img src="assets\/login.png" alt="Login">/);
  assert.match(html, /<figcaption><b>Login<\/b>Ingreso<\/figcaption>/);
});

test('renderGoalsGroup arma chips goal', () => {
  const html = renderGoalsGroup([{ icono: '📅', texto: 'Consultar **eventos**' }]);
  assert.match(html, /<div class="goal"><div class="g">📅<\/div><div>Consultar <b>eventos<\/b><\/div><\/div>/);
});

test('renderScopeGroup con un solo grupo no usa cols2', () => {
  const html = renderScopeGroup([{ tipo: 'in', texto: 'Ver eventos' }]);
  assert.match(html, /<div class="scope in">/);
  assert.match(html, /<li>Ver eventos<\/li>/);
  assert.ok(!html.includes('cols2'));
});

test('renderScopeGroup con in y out usa cols2 y dos cajas', () => {
  const html = renderScopeGroup([{ tipo: 'in', texto: 'A' }, { tipo: 'out', texto: 'B' }]);
  assert.match(html, /<div class="cols2">/);
  assert.match(html, /<div class="scope in">/);
  assert.match(html, /<div class="scope out">/);
});

test('renderRolesGroup arma bloque role con lista de items', () => {
  const html = renderRolesGroup([{ icono: '🎓', titulo: 'Participante', items: ['Ver eventos', 'Ver QR'] }]);
  assert.match(html, /<div class="role"><div class="rh"><div class="ic">🎓<\/div><b>Participante<\/b>/);
  assert.match(html, /<li>Ver eventos<\/li>/);
});

test('renderSupportGroup arma enlaces mailto/tel', () => {
  const html = renderSupportGroup([
    { tipo: 'email', etiqueta: 'Correo', valor: 'ayuda@utp.edu.co', url: '' },
    { tipo: 'tel', etiqueta: 'Teléfono', valor: '3216', url: '' },
  ]);
  assert.match(html, /<div class="support">/);
  assert.match(html, /<a href="mailto:ayuda@utp.edu.co">ayuda@utp.edu.co<\/a>/);
  assert.match(html, /<a href="tel:3216">3216<\/a>/);
});

test('renderDownloadGroup arma tiendas con QR', () => {
  const html = renderDownloadGroup([
    { tienda: 'App Store', plataforma: 'iPhone · iOS', url: 'https://x', archivoQR: 'qr.png' },
  ]);
  assert.match(html, /<div class="download">/);
  assert.match(html, /<img src="assets\/qr.png"/);
  assert.match(html, /<a class="link" href="https:\/\/x" target="_blank" rel="noopener">Abrir en App Store<\/a>/);
});
