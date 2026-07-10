import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import ExcelJS from 'exceljs';
import { parseWorkbook } from './workbook.js';

// Crea un libro mínimo de prueba y devuelve su ruta.
async function makeWorkbook() {
  const wb = new ExcelJS.Workbook();
  wb.addWorksheet('Sitio').addRows([
    ['tituloSitio', 'anio', 'version', 'subtituloPortada', 'textoPortada'],
    ['RAE UTP', '2026', '2.0', 'Elige', 'Texto'],
  ]);
  wb.addWorksheet('Manual').addRows([
    ['id', 'orden', 'emoji', 'nombreCorto', 'kicker', 'titulo', 'subtitulo', 'descripcion', 'cardDescripcion', 'cardBullets'],
    ['participante', 1, '🎓', 'Participante', 'K', 'T', 'Sub', 'Desc', 'CardDesc', 'Uno\nDos'],
  ]);
  wb.addWorksheet('Secciones').addRows([
    ['id', 'manual', 'orden', 'titulo', 'tocLabel'],
    ['alcance', 'participante', 1, 'Alcance', 'Alcance'],
  ]);
  wb.addWorksheet('Textos').addRows([
    ['SeccionID', 'Orden', 'estilo', 'texto'],
    ['alcance', 1, 'lead', 'Intro **fuerte**'],
  ]);
  wb.addWorksheet('Roles').addRows([
    ['SeccionID', 'Orden', 'icono', 'titulo', 'items'],
    ['alcance', 2, '🎓', 'Participante', 'Ver eventos\nVer QR'],
  ]);
  const path = join(tmpdir(), `wb-test-${process.pid}.xlsx`);
  await wb.xlsx.writeFile(path);
  return path;
}

test('parseWorkbook lee sitio, manual y secciones con bloques', async () => {
  const { site, manuals } = await parseWorkbook(await makeWorkbook());
  assert.equal(site.tituloSitio, 'RAE UTP');
  assert.equal(manuals.length, 1);
  const m = manuals[0];
  assert.deepEqual(m.cardBullets, ['Uno', 'Dos']);
  assert.equal(m.sections.length, 1);
  const s = m.sections[0];
  assert.equal(s.blocks.length, 2);
  const rol = s.blocks.find((b) => b.type === 'rol');
  assert.deepEqual(rol.items, ['Ver eventos', 'Ver QR']);
});

test('parseWorkbook falla si un bloque referencia un SeccionID inexistente', async () => {
  const wb = new ExcelJS.Workbook();
  wb.addWorksheet('Sitio').addRows([['tituloSitio', 'anio', 'version', 'subtituloPortada', 'textoPortada'], ['X', '2026', '2', 'a', 'b']]);
  wb.addWorksheet('Manual').addRows([['id', 'orden', 'emoji', 'nombreCorto', 'kicker', 'titulo', 'subtitulo', 'descripcion', 'cardDescripcion', 'cardBullets'], ['p', 1, '🎓', 'P', 'k', 't', 's', 'd', 'cd', '']]);
  wb.addWorksheet('Secciones').addRows([['id', 'manual', 'orden', 'titulo', 'tocLabel'], ['a', 'p', 1, 'A', 'A']]);
  wb.addWorksheet('Textos').addRows([['SeccionID', 'Orden', 'estilo', 'texto'], ['NO-EXISTE', 1, 'lead', 'x']]);
  const path = join(tmpdir(), `wb-bad-${process.pid}.xlsx`);
  await wb.xlsx.writeFile(path);
  await assert.rejects(() => parseWorkbook(path), /SeccionID.*NO-EXISTE/);
});

test('parseWorkbook falla si dos secciones de manuales distintos comparten el mismo id', async () => {
  const wb = new ExcelJS.Workbook();
  wb.addWorksheet('Sitio').addRows([['tituloSitio', 'anio', 'version', 'subtituloPortada', 'textoPortada'], ['X', '2026', '2', 'a', 'b']]);
  wb.addWorksheet('Manual').addRows([
    ['id', 'orden', 'emoji', 'nombreCorto', 'kicker', 'titulo', 'subtitulo', 'descripcion', 'cardDescripcion', 'cardBullets'],
    ['p', 1, '🎓', 'P', 'k', 't', 's', 'd', 'cd', ''],
    ['q', 2, '🧑‍💼', 'Q', 'k2', 't2', 's2', 'd2', 'cd2', ''],
  ]);
  wb.addWorksheet('Secciones').addRows([
    ['id', 'manual', 'orden', 'titulo', 'tocLabel'],
    ['alcance', 'p', 1, 'Alcance', 'Alcance'],
    ['alcance', 'q', 1, 'Alcance', 'Alcance'],
  ]);
  const path = join(tmpdir(), `wb-dup-seccion-${process.pid}.xlsx`);
  await wb.xlsx.writeFile(path);
  await assert.rejects(() => parseWorkbook(path), /Sección id duplicada.*"alcance"/);
});

test('parseWorkbook lee los campos de marca de la hoja Sitio', async () => {
  const wb = new ExcelJS.Workbook();
  const sitio = wb.addWorksheet('Sitio');
  sitio.addRow(['tituloSitio', 'anio', 'version', 'subtituloPortada', 'textoPortada', 'marcaNombre', 'marcaSub', 'logoArchivo', 'logoAlt', 'logoTexto']);
  sitio.addRow(['Portal X', '2026', '1.0', 'Sub', 'Texto', 'Marca Larga', 'Sublínea', 'utp.png', 'UTP', 'PX']);
  wb.addWorksheet('Manual').addRow(['id', 'orden', 'emoji', 'nombreCorto', 'kicker', 'titulo', 'subtitulo', 'descripcion', 'cardDescripcion', 'cardBullets']);
  const tmp = join(tmpdir(), `mk-${process.pid}-brand.xlsx`);
  await wb.xlsx.writeFile(tmp);
  const { site } = await parseWorkbook(tmp);
  assert.equal(site.marcaNombre, 'Marca Larga');
  assert.equal(site.marcaSub, 'Sublínea');
  assert.equal(site.logoArchivo, 'utp.png');
  assert.equal(site.logoAlt, 'UTP');
  assert.equal(site.logoTexto, 'PX');
});

test('parseWorkbook usa logo.png por defecto si logoArchivo viene vacío', async () => {
  const wb = new ExcelJS.Workbook();
  const sitio = wb.addWorksheet('Sitio');
  sitio.addRow(['tituloSitio', 'marcaNombre']);
  sitio.addRow(['Portal X', 'Marca']);
  wb.addWorksheet('Manual').addRow(['id']);
  const tmp = join(tmpdir(), `mk-${process.pid}-brand2.xlsx`);
  await wb.xlsx.writeFile(tmp);
  const { site } = await parseWorkbook(tmp);
  assert.equal(site.logoArchivo, 'logo.png');
  assert.equal(site.marcaSub, '');
});

test('parseWorkbook lee capturaMaxAncho como número desde la hoja Sitio', async () => {
  const wb = new ExcelJS.Workbook();
  const sitio = wb.addWorksheet('Sitio');
  sitio.addRow(['tituloSitio', 'marcaNombre', 'capturaMaxAncho']);
  sitio.addRow(['Portal X', 'Marca', '1280']);
  wb.addWorksheet('Manual').addRow(['id']);
  const tmp = join(tmpdir(), `mk-${process.pid}-ancho.xlsx`);
  await wb.xlsx.writeFile(tmp);
  const { site } = await parseWorkbook(tmp);
  assert.equal(site.capturaMaxAncho, 1280);
});

test('parseWorkbook usa 640 por defecto si capturaMaxAncho viene vacío', async () => {
  const wb = new ExcelJS.Workbook();
  const sitio = wb.addWorksheet('Sitio');
  sitio.addRow(['tituloSitio', 'marcaNombre']);
  sitio.addRow(['Portal X', 'Marca']);
  wb.addWorksheet('Manual').addRow(['id']);
  const tmp = join(tmpdir(), `mk-${process.pid}-ancho-def.xlsx`);
  await wb.xlsx.writeFile(tmp);
  const { site } = await parseWorkbook(tmp);
  assert.equal(site.capturaMaxAncho, 640);
});

test('parseWorkbook usa modo "app" por defecto con ancho 640', async () => {
  const wb = new ExcelJS.Workbook();
  const sitio = wb.addWorksheet('Sitio');
  sitio.addRow(['tituloSitio']);
  sitio.addRow(['Portal X']);
  wb.addWorksheet('Manual').addRow(['id']);
  const tmp = join(tmpdir(), `mk-${process.pid}-modo-def.xlsx`);
  await wb.xlsx.writeFile(tmp);
  const { site } = await parseWorkbook(tmp);
  assert.equal(site.modo, 'app');
  assert.equal(site.capturaMaxAncho, 640);
});

test('parseWorkbook con modo "web" deriva ancho 1280', async () => {
  const wb = new ExcelJS.Workbook();
  const sitio = wb.addWorksheet('Sitio');
  sitio.addRow(['tituloSitio', 'modo']);
  sitio.addRow(['Portal X', 'web']);
  wb.addWorksheet('Manual').addRow(['id']);
  const tmp = join(tmpdir(), `mk-${process.pid}-modo-web.xlsx`);
  await wb.xlsx.writeFile(tmp);
  const { site } = await parseWorkbook(tmp);
  assert.equal(site.modo, 'web');
  assert.equal(site.capturaMaxAncho, 1280);
});

test('capturaMaxAncho explícito gana sobre el default del modo', async () => {
  const wb = new ExcelJS.Workbook();
  const sitio = wb.addWorksheet('Sitio');
  sitio.addRow(['tituloSitio', 'modo', 'capturaMaxAncho']);
  sitio.addRow(['Portal X', 'web', '900']);
  wb.addWorksheet('Manual').addRow(['id']);
  const tmp = join(tmpdir(), `mk-${process.pid}-modo-ovr.xlsx`);
  await wb.xlsx.writeFile(tmp);
  const { site } = await parseWorkbook(tmp);
  assert.equal(site.modo, 'web');
  assert.equal(site.capturaMaxAncho, 900);
});
