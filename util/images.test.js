import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, existsSync, copyFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { collectCaptureFiles, optimizeCaptures } from './images.js';

test('collectCaptureFiles reúne nombres únicos de capturas', () => {
  const manuals = [{ sections: [
    { blocks: [{ type: 'captura', archivo: 'a.png' }, { type: 'text', texto: 'x' }] },
    { blocks: [{ type: 'captura', archivo: 'a.png' }, { type: 'captura', archivo: 'b.png' }] },
  ] }];
  assert.deepEqual(collectCaptureFiles(manuals).sort(), ['a.png', 'b.png']);
});

test('optimizeCaptures redimensiona a 640px de ancho máximo', async () => {
  const src = mkdtempSync(join(tmpdir(), 'src-'));
  const out = mkdtempSync(join(tmpdir(), 'out-'));
  await sharp({ create: { width: 1200, height: 2400, channels: 3, background: '#fff' } })
    .png().toFile(join(src, 'big.png'));
  await optimizeCaptures(['big.png'], src, out);
  assert.ok(existsSync(join(out, 'big.png')));
  const meta = await sharp(join(out, 'big.png')).metadata();
  assert.equal(meta.width, 640);
});

test('optimizeCaptures respeta un ancho máximo personalizado', async () => {
  const src = mkdtempSync(join(tmpdir(), 'src-'));
  const out = mkdtempSync(join(tmpdir(), 'out-'));
  await sharp({ create: { width: 1200, height: 2400, channels: 3, background: '#fff' } })
    .png().toFile(join(src, 'big.png'));
  await optimizeCaptures(['big.png'], src, out, 300);
  const meta = await sharp(join(out, 'big.png')).metadata();
  assert.equal(meta.width, 300);
});

test('optimizeCaptures falla si falta un archivo fuente', async () => {
  const src = mkdtempSync(join(tmpdir(), 'src-'));
  const out = mkdtempSync(join(tmpdir(), 'out-'));
  await assert.rejects(() => optimizeCaptures(['falta.png'], src, out), /falta.png/);
});
