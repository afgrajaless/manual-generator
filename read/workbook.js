import ExcelJS from 'exceljs';
import { SHEETS, BLOCK_SHEETS } from '../schema.js';
import { lines } from '../util/format.js';

// Convierte el valor de una celda ExcelJS a texto plano.
function cellText(value) {
  if (value == null) return '';
  if (typeof value === 'object' && 'text' in value) return String(value.text);
  if (typeof value === 'object' && 'result' in value) return String(value.result);
  return String(value);
}

// Lee las filas de datos de una hoja como objetos keyed por el encabezado (fila 1).
export function readSheetRows(worksheet) {
  if (!worksheet) return [];
  const headers = [];
  worksheet.getRow(1).eachCell((cell, col) => { headers[col] = cellText(cell.value).trim(); });
  const rows = [];
  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return;
    const obj = {};
    let hasData = false;
    row.eachCell((cell, col) => {
      const key = headers[col];
      if (!key) return;
      const text = cellText(cell.value).trim();
      obj[key] = text;
      if (text) hasData = true;
    });
    if (hasData) rows.push(obj);
  });
  return rows;
}

// Parsea el libro completo al modelo de datos {site, manuals}.
export async function parseWorkbook(path) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(path);

  const sitioRow = readSheetRows(wb.getWorksheet(SHEETS.SITIO))[0] || {};
  // Modo del manual: 'web' (app de escritorio: capturas anchas con marco de
  // navegador) o 'app' (app móvil: marco de teléfono). Por defecto 'app'.
  const modo = sitioRow.modo === 'web' ? 'web' : 'app';
  const anchoPorModo = modo === 'web' ? 1280 : 640;
  const site = {
    tituloSitio: sitioRow.tituloSitio || '',
    anio: sitioRow.anio || '',
    version: sitioRow.version || '',
    subtituloPortada: sitioRow.subtituloPortada || '',
    textoPortada: sitioRow.textoPortada || '',
    marcaNombre: sitioRow.marcaNombre || '',
    marcaSub: sitioRow.marcaSub || '',
    logoArchivo: sitioRow.logoArchivo || 'logo.png',
    logoAlt: sitioRow.logoAlt || '',
    logoTexto: sitioRow.logoTexto || '',
    modo,
    // capturaMaxAncho explícito gana; si no, se deriva del modo.
    capturaMaxAncho: Number(sitioRow.capturaMaxAncho) || anchoPorModo,
    descarga: [],
  };

  const manuals = readSheetRows(wb.getWorksheet(SHEETS.MANUAL)).map((r) => ({
    id: r.id,
    orden: Number(r.orden) || 0,
    emoji: r.emoji || '',
    nombreCorto: r.nombreCorto || '',
    kicker: r.kicker || '',
    titulo: r.titulo || '',
    subtitulo: r.subtitulo || '',
    descripcion: r.descripcion || '',
    cardDescripcion: r.cardDescripcion || '',
    cardBullets: lines(r.cardBullets),
    cardTitulo: r.cardTitulo || '',
    sections: [],
  }));
  const manualById = new Map(manuals.map((m) => [m.id, m]));

  const sectionById = new Map();
  for (const r of readSheetRows(wb.getWorksheet(SHEETS.SECCIONES))) {
    const manual = manualById.get(r.manual);
    if (!manual) throw new Error(`Sección "${r.id}": el manual "${r.manual}" no existe en la hoja Manual`);
    const existing = sectionById.get(r.id);
    if (existing) {
      throw new Error(`Sección id duplicada: "${r.id}" — los id de sección deben ser únicos en todo el libro (aparece en los manuales "${existing.manual}" y "${r.manual}")`);
    }
    const section = { id: r.id, manual: r.manual, orden: Number(r.orden) || 0, titulo: r.titulo || '', tocLabel: r.tocLabel || r.titulo || '', blocks: [] };
    manual.sections.push(section);
    sectionById.set(section.id, section);
  }

  for (const { sheet, type, columns } of BLOCK_SHEETS) {
    for (const r of readSheetRows(wb.getWorksheet(sheet))) {
      const section = sectionById.get(r.SeccionID);
      if (!section) throw new Error(`Hoja ${sheet}: SeccionID "${r.SeccionID}" no existe en la hoja Secciones`);
      const block = { type, orden: Number(r.Orden) || 0 };
      for (const col of columns) {
        if (col === 'SeccionID' || col === 'Orden') continue;
        block[col] = col === 'items' ? lines(r[col]) : (r[col] || '');
      }
      section.blocks.push(block);
    }
  }

  manuals.sort((a, b) => a.orden - b.orden);
  for (const m of manuals) m.sections.sort((a, b) => a.orden - b.orden);

  // Descarga de nivel de sitio: la descarga del index se toma de la primera sección de
  // descarga encontrada (en orden de manual, luego de sección), no de todas las secciones,
  // para no duplicar entradas cuando el bloque descarga se repite por manual.
  for (const m of manuals) {
    const section = m.sections.find((s) => s.blocks.some((b) => b.type === 'descarga'));
    if (!section) continue;
    site.descarga = section.blocks
      .filter((b) => b.type === 'descarga')
      .sort((a, b) => a.orden - b.orden)
      .map((b) => ({ tienda: b.tienda || '', plataforma: b.plataforma || '', url: b.url || '', archivoQR: b.archivoQR || '' }));
    break;
  }

  return { site, manuals };
}
