import { readFileSync, readdirSync } from 'node:fs';
import { join,resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const assetDir = resolve(import.meta.dirname,'..',process.env.RELEASE_DIST_DIR || 'dist','assets');
const js = readdirSync(assetDir).filter((name) => name.endsWith('.js'))
  .map((name) => readFileSync(join(assetDir, name), 'utf8')).join('\n');

const forbidden = [
  ['hardcoded backend URL', 'http://localhost:8080'],
  ['mock authentication token marker', '.mockSignature'],
  ['legacy demo administrator credential', 'Gspirit@2026'],
];

const failures = forbidden.filter(([, value]) => js.includes(value));
if (failures.length) {
  throw new Error(`Production bundle contains: ${failures.map(([name]) => name).join(', ')}`);
}
console.log('Production bundle safety checks passed.');
