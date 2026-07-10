import { existsSync, mkdirSync } from 'node:fs';
import { join, extname } from 'node:path';
import sharp from 'sharp';

// Reúne los nombres de archivo únicos de todos los bloques captura.
export function collectCaptureFiles(manuals) {
  const set = new Set();
  for (const m of manuals) {
    for (const s of m.sections) {
      for (const b of s.blocks) {
        if (b.type === 'captura' && b.archivo) set.add(b.archivo);
      }
    }
  }
  return [...set];
}

// Optimiza (redimensiona + comprime) cada captura de srcDir hacia outDir.
export async function optimizeCaptures(files, srcDir, outDir, maxWidth = 640) {
  mkdirSync(outDir, { recursive: true });
  for (const file of files) {
    const src = join(srcDir, file);
    if (!existsSync(src)) throw new Error(`Captura no encontrada: ${src}`);
    const ext = extname(file).toLowerCase();
    let pipeline = sharp(src).resize({ width: maxWidth, withoutEnlargement: true });
    if (ext === '.jpg' || ext === '.jpeg') pipeline = pipeline.jpeg({ quality: 80 });
    else pipeline = pipeline.png({ compressionLevel: 9, quality: 80 });
    await pipeline.toFile(join(outDir, file));
  }
}
