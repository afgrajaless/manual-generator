#!/usr/bin/env node
import { writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseWorkbook } from './read/workbook.js';
import { collectCaptureFiles, optimizeCaptures } from './util/images.js';
import { renderManualPage } from './render/page.js';
import { renderIndex } from './render/landing.js';

// Ejecuta el pipeline completo: parsear → optimizar capturas → renderizar → escribir.
export async function build({ workbookPath, root }) {
  const { site, manuals } = await parseWorkbook(workbookPath);

  const captures = collectCaptureFiles(manuals);
  await optimizeCaptures(captures, join(root, 'captures'), join(root, 'assets'), site.capturaMaxAncho);

  const files = [];

  writeFileSync(join(root, 'index.html'), renderIndex(site, manuals));
  files.push('index.html');

  for (let i = 0; i < manuals.length; i++) {
    const manual = manuals[i];
    const other = manuals.length === 2 ? (manuals.find((m) => m.id !== manual.id) || null) : null;
    const filename = `${manual.id}.html`;
    writeFileSync(join(root, filename), renderManualPage(manual, other, site));
    files.push(filename);
  }

  return { files };
}

// Punto de entrada del CLI. Argumento opcional: directorio del sitio a construir
// (por defecto, el directorio actual). Espera <dir>/manual.xlsx y <dir>/captures/.
async function main() {
  const root = resolve(process.argv[2] || process.cwd());
  const { files } = await build({ workbookPath: join(root, 'manual.xlsx'), root });
  console.log(`Generados en ${root}: ${files.join(', ')}`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((err) => { console.error(err.message); process.exit(1); });
}
