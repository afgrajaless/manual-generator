import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, mkdirSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import ExcelJS from 'exceljs';
import { sampleData } from './test-fixture.js';
import { writeWorkbook } from './seed.js';
import { collectCaptureFiles } from './util/images.js';
import { build } from './build.js';

// Crea un libro mínimo sin capturas para pruebas de integración.
async function makeMinimalWorkbook() {
  const wb = new ExcelJS.Workbook();
  wb.addWorksheet('Sitio').addRows([
    ['tituloSitio', 'anio', 'version', 'subtituloPortada', 'textoPortada'],
    ['Demo', '2026', '1.0', 'Elige', 'Texto'],
  ]);
  wb.addWorksheet('Manual').addRows([
    ['id', 'orden', 'emoji', 'nombreCorto', 'kicker', 'titulo', 'subtitulo', 'descripcion', 'cardDescripcion', 'cardBullets'],
    ['uno', 1, '1️⃣', 'Uno', 'K', 'T', 'Sub', 'Desc', 'CardDesc', 'a\nb'],
  ]);
  const path = join(tmpdir(), `build-test-${process.pid}-${Date.now()}.xlsx`);
  await wb.xlsx.writeFile(path);
  return path;
}

test('build escribe la salida en el root indicado', async () => {
  const root = mkdtempSync(join(tmpdir(), 'site-'));
  const workbookPath = await makeMinimalWorkbook();
  const { files } = await build({ workbookPath, root });
  assert.ok(files.includes('index.html'));
  assert.ok(existsSync(join(root, 'index.html')));
});

test('build genera index.html y una página por manual', async () => {
  const root = mkdtempSync(join(tmpdir(), 'build-'));
  const workbookPath = join(root, 'manual.xlsx');
  await writeWorkbook(sampleData, workbookPath);

  // Prepara captures/ con imágenes de prueba para cada captura referenciada.
  const capturesDir = join(root, 'captures');
  mkdirSync(capturesDir, { recursive: true });
  for (const file of collectCaptureFiles(sampleData.manuals)) {
    await sharp({ create: { width: 300, height: 600, channels: 3, background: '#eee' } }).png().toFile(join(capturesDir, file));
  }

  const { files } = await build({ workbookPath, root });
  assert.ok(files.includes('index.html'));
  assert.ok(files.includes('uno.html'));
  assert.ok(files.includes('dos.html'));
  assert.ok(existsSync(join(root, 'index.html')));
  const uno = readFileSync(join(root, 'uno.html'), 'utf8');
  assert.match(uno, /<aside class="sidebar">/);
  assert.match(uno, /<section id="uno-alcance">/);
});
