#!/usr/bin/env node
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import ExcelJS from 'exceljs';
import { SHEETS, BLOCK_SHEETS } from './schema.js';

// Une un array de líneas para una celda multilínea.
function joinLines(arr) {
  return Array.isArray(arr) ? arr.join('\n') : (arr || '');
}

// Escribe el modelo de datos completo a un libro Excel.
export async function writeWorkbook(data, path) {
  const wb = new ExcelJS.Workbook();

  const sitio = wb.addWorksheet(SHEETS.SITIO);
  sitio.addRow(['tituloSitio', 'anio', 'version', 'subtituloPortada', 'textoPortada', 'marcaNombre', 'marcaSub', 'logoArchivo', 'logoAlt', 'logoTexto', 'modo', 'capturaMaxAncho']);
  sitio.addRow([data.site.tituloSitio, data.site.anio, data.site.version, data.site.subtituloPortada, data.site.textoPortada, data.site.marcaNombre || '', data.site.marcaSub || '', data.site.logoArchivo || '', data.site.logoAlt || '', data.site.logoTexto || '', data.site.modo || '', data.site.capturaMaxAncho || '']);

  const manual = wb.addWorksheet(SHEETS.MANUAL);
  manual.addRow(['id', 'orden', 'emoji', 'nombreCorto', 'kicker', 'titulo', 'subtitulo', 'descripcion', 'cardDescripcion', 'cardBullets', 'cardTitulo']);
  for (const m of data.manuals) {
    manual.addRow([m.id, m.orden, m.emoji, m.nombreCorto, m.kicker, m.titulo, m.subtitulo, m.descripcion, m.cardDescripcion, joinLines(m.cardBullets), m.cardTitulo || '']);
  }

  const secciones = wb.addWorksheet(SHEETS.SECCIONES);
  secciones.addRow(['id', 'manual', 'orden', 'titulo', 'tocLabel']);

  // Prepara una hoja por tipo de bloque con sus encabezados.
  const blockSheets = new Map();
  for (const { sheet, columns } of BLOCK_SHEETS) {
    const ws = wb.addWorksheet(sheet);
    ws.addRow(columns);
    blockSheets.set(sheet, { ws, columns });
  }
  const sheetByType = new Map(BLOCK_SHEETS.map((b) => [b.type, b.sheet]));

  for (const m of data.manuals) {
    for (const s of m.sections) {
      secciones.addRow([s.id, m.id, s.orden, s.titulo, s.tocLabel]);
      for (const b of s.blocks) {
        const sheet = sheetByType.get(b.type);
        const { ws, columns } = blockSheets.get(sheet);
        const row = columns.map((col) => {
          if (col === 'SeccionID') return s.id;
          if (col === 'Orden') return b.orden;
          if (col === 'items') return joinLines(b.items);
          return b[col] ?? '';
        });
        ws.addRow(row);
      }
    }
  }

  await wb.xlsx.writeFile(path);
}

// Punto de entrada del CLI. Argumento opcional: directorio del sitio (por defecto,
// el directorio actual). Genera <dir>/manual.xlsx a partir de <dir>/seed-data.js.
async function main() {
  const root = resolve(process.argv[2] || process.cwd());
  const mod = await import(pathToFileURL(join(root, 'seed-data.js')).href);
  await writeWorkbook(mod.seedData, join(root, 'manual.xlsx'));
  console.log(`manual.xlsx generado en ${root}.`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((err) => { console.error(err.message); process.exit(1); });
}
