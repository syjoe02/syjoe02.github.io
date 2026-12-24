import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';

const site = new URL('../site/', import.meta.url);
const shipped = (ref) => existsSync(new URL(ref.replace(/^\.?\//, '') || 'index.html', site));

// A page or module removed while another file still points at it deploys as a 404 and nothing else fails.
test('every local link, asset and import points to a file that ships', () => {
  for (const file of readdirSync(site).filter((f) => /\.(html|js)$/.test(f))) {
    const text = readFileSync(new URL(file, site), 'utf8');
    const refs = [...text.matchAll(/(?:href|src)="([^"#?]+)/g), ...text.matchAll(/from '(\.\/[^']+)'/g)].map((m) => m[1]);
    for (const ref of refs) {
      if (/^[a-z]+:|^\/\//.test(ref)) continue;
      assert.ok(shipped(ref), `${file} points to ${ref}, which is not in site/`);
    }
  }
});
