import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { sampleData } from './test-fixture.js';
import { writeWorkbook } from './seed.js';
import { parseWorkbook } from './read/workbook.js';

test('writeWorkbook + parseWorkbook conserva el contenido', async () => {
  const path = join(tmpdir(), `seed-roundtrip-${process.pid}.xlsx`);
  await writeWorkbook(sampleData, path);
  const { site, manuals } = await parseWorkbook(path);
  assert.equal(site.tituloSitio, sampleData.site.tituloSitio);
  assert.equal(manuals.length, sampleData.manuals.length);
  assert.equal(manuals[0].id, 'uno');
  // La sección Alcance conserva sus bloques (scope + el texto lead real).
  const alcance = manuals[0].sections.find((s) => s.id === 'uno-alcance');
  assert.ok(alcance);
  assert.ok(alcance.blocks.some((b) => b.type === 'scope'));
  const lead = alcance.blocks.find((b) => b.type === 'text' && b.estilo === 'lead');
  assert.equal(lead.texto, 'Intro **uno**.');
});

test('site.descarga no se duplica cuando el bloque descarga se repite entre manuales', async () => {
  // El bloque descarga aparece en ambos manuales; site.descarga debe tomarse solo
  // de la primera sección encontrada (2 entradas, no 3).
  const path = join(tmpdir(), `seed-descarga-${process.pid}.xlsx`);
  await writeWorkbook(sampleData, path);
  const { site } = await parseWorkbook(path);
  assert.equal(site.descarga.length, sampleData.site.descarga.length);
  assert.deepEqual(site.descarga, sampleData.site.descarga);
});

test('writeWorkbook persiste los campos de marca en la hoja Sitio', async () => {
  const data = { site: { tituloSitio: 'P', anio: '2026', version: '1', subtituloPortada: '', textoPortada: '', marcaNombre: 'Marca', marcaSub: 'Sub', logoArchivo: 'utp.png', logoAlt: 'UTP', logoTexto: 'PP' }, manuals: [] };
  const tmp = join(tmpdir(), `seed-${process.pid}-brand.xlsx`);
  await writeWorkbook(data, tmp);
  const { site } = await parseWorkbook(tmp);
  assert.equal(site.marcaNombre, 'Marca');
  assert.equal(site.logoArchivo, 'utp.png');
  assert.equal(site.logoTexto, 'PP');
});
