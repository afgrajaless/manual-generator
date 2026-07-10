import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderManualPage } from './page.js';

const manual = {
  id: 'participante', emoji: '🎓', nombreCorto: 'Participante',
  kicker: '🎓 Manual del Participante', titulo: 'RAE UTP · Para participantes',
  subtitulo: 'Manual de Usuario', descripcion: 'Consulta tus eventos.',
  sections: [
    { id: 'alcance', orden: 1, titulo: 'Alcance', tocLabel: 'Alcance',
      blocks: [{ type: 'text', orden: 1, estilo: 'lead', texto: 'Intro' }] },
    { id: 'faq', orden: 2, titulo: 'Preguntas frecuentes', tocLabel: 'FAQ',
      blocks: [{ type: 'faq', orden: 1, pregunta: 'P', respuesta: 'R' }] },
  ],
};
const other = { id: 'coordinador', emoji: '🧑‍💼', nombreCorto: 'Coordinador' };
const site = { anio: '2026', version: '2.0' };

test('renderManualPage arma documento completo', () => {
  const html = renderManualPage(manual, other, site);
  assert.match(html, /^<!DOCTYPE html>/);
  assert.match(html, /<link rel="stylesheet" href="styles.css"/);
  assert.match(html, /<aside class="sidebar">/);
});

test('renderManualPage arma el TOC numerado en orden', () => {
  const html = renderManualPage(manual, other, site);
  assert.match(html, /<a href="#alcance"><span class="n">1<\/span> Alcance<\/a>/);
  assert.match(html, /<a href="#faq"><span class="n">2<\/span> FAQ<\/a>/);
});

test('renderManualPage enlaza al otro manual', () => {
  const html = renderManualPage(manual, other, site);
  assert.match(html, /href="coordinador.html"/);
});

test('renderManualPage numera las secciones igual que el TOC', () => {
  const html = renderManualPage(manual, other, site);
  assert.match(html, /<div class="num">1<\/div><h2>Alcance<\/h2>/);
  assert.match(html, /<div class="num">2<\/div><h2>Preguntas frecuentes<\/h2>/);
});

test('renderManualPage usa la marca de site en el sidebar y el topbar', () => {
  const site = { anio: '2026', version: '1.0', marcaNombre: 'Portal de Prácticas UTP', marcaSub: 'Manual · UTP', logoArchivo: 'utp.png', logoAlt: 'UTP', logoTexto: 'PP' };
  const manual = { id: 'practicante', emoji: '🎓', nombreCorto: 'Practicante', kicker: '', titulo: 'T', subtitulo: '', descripcion: '', sections: [] };
  const html = renderManualPage(manual, null, site);
  assert.match(html, /<img src="assets\/utp\.png" alt="UTP"/);
  assert.match(html, /<b>Portal de Prácticas UTP<\/b><span>Manual · UTP<\/span>/);
  assert.match(html, /<div class="logo">PP<\/div>/);
});

test('renderManualPage pone la clase de modo en el body', () => {
  const manualVacio = { id: 'x', emoji: '', nombreCorto: 'X', kicker: '', titulo: 'T', subtitulo: '', descripcion: '', sections: [] };
  const web = renderManualPage(manualVacio, null, { modo: 'web' });
  assert.match(web, /<body class="modo-web">/);
  const app = renderManualPage(manualVacio, null, { modo: 'app' });
  assert.match(app, /<body class="modo-app">/);
});
