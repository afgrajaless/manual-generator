import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderIndex } from './landing.js';

const site = {
  tituloSitio: 'Registro de Actividades y Eventos (RAE) UTP',
  anio: '2026', version: '2.0',
  subtituloPortada: 'Elige tu manual', textoPortada: 'Selecciona la guía según tu rol.',
  descarga: [{ tienda: 'App Store', plataforma: 'iPhone · iOS', url: 'https://x', archivoQR: 'qr.png' }],
};
const manuals = [
  { id: 'participante', orden: 1, emoji: '🎓', nombreCorto: 'Participante',
    cardDescripcion: 'Para inscritos.', cardBullets: ['Ver eventos', 'Ver QR'] },
  { id: 'coordinador', orden: 2, emoji: '🧑‍💼', nombreCorto: 'Coordinador',
    cardDescripcion: 'Para tomar asistencia.', cardBullets: ['Registrar QR'] },
];

test('renderIndex arma una tarjeta por manual enlazada a su html', () => {
  const html = renderIndex(site, manuals);
  assert.match(html, /<a class="choice" href="participante.html">/);
  assert.match(html, /<a class="choice" href="coordinador.html">/);
  assert.match(html, /<li>Ver eventos<\/li>/);
});

test('renderIndex incluye la descarga cuando hay datos', () => {
  const html = renderIndex(site, manuals);
  assert.match(html, /<div class="download">/);
  assert.match(html, /assets\/qr.png/);
});

test('renderIndex omite descarga si no hay datos', () => {
  const html = renderIndex({ ...site, descarga: [] }, manuals);
  assert.ok(!html.includes('<div class="download">'));
});

test('renderIndex usa cardTitulo cuando el manual lo define', () => {
  const withCardTitulo = [
    { ...manuals[0], cardTitulo: 'Manual de la Empresa' },
  ];
  const html = renderIndex(site, withCardTitulo);
  assert.match(html, /<h3>Manual de la Empresa<\/h3>/);
});

test('renderIndex cae a "Manual del <nombreCorto>" si no hay cardTitulo', () => {
  const html = renderIndex(site, manuals);
  assert.match(html, /<h3>Manual del Participante<\/h3>/);
});
