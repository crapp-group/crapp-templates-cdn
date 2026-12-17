#!/usr/bin/env node
/**
 * Valida que todas las imagenes del manifest existan en jsDelivr.
 *
 * Uso:
 *   node scripts/validate-images.mjs               # usa el ref por defecto del manifest
 *   node scripts/validate-images.mjs --ref v1.0.0  # valida un tag/commit especifico
 *   node scripts/validate-images.mjs --only-missing
 *
 * Sale con codigo 1 si falta alguna imagen.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(readFileSync(join(root, 'manifest.json'), 'utf8'));

const args = process.argv.slice(2);
const refIndex = args.indexOf('--ref');
const ref = refIndex >= 0 ? args[refIndex + 1] : manifest.defaultRef || 'main';
const onlyMissing = args.includes('--only-missing');
const base = `${manifest.jsdelivrBase}@${ref}`;

const entries = manifest.images || [];
const results = { ok: [], missing: [], error: [] };

async function check(path) {
  const url = `${base}/${path}`;
  try {
    const res = await fetch(url, { method: 'HEAD' });
    return { path, url, status: res.status, ok: res.ok };
  } catch (error) {
    return { path, url, status: 0, ok: false, error: String(error) };
  }
}

const checks = await Promise.all(entries.map((entry) => check(entry.path)));

for (const check of checks) {
  if (check.ok) results.ok.push(check.path);
  else if (check.status === 0) results.error.push(check.path);
  else results.missing.push(check.path);
}

if (!onlyMissing) {
  console.log(`Ref: ${ref}`);
  console.log(`OK: ${results.ok.length}/${entries.length}`);
  for (const path of results.ok) console.log(`  ok      ${path}`);
}
if (results.missing.length > 0) {
  console.log(`Faltan (${results.missing.length}):`);
  for (const path of results.missing) console.log(`  MISSING ${path}`);
}
if (results.error.length > 0) {
  console.log(`Error de red (${results.error.length}):`);
  for (const path of results.error) console.log(`  ERROR   ${path}`);
}

process.exit(results.missing.length + results.error.length > 0 ? 1 : 0);
