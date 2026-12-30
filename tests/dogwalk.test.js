import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';

// App Store Connect links to castellabs.com/dogwalk/contact-us/ and /privacy-policy/, so the folder name is part of a
// public address: renamed or removed, those links go 404 and nothing else here fails.
test('the DogWalk pages App Store Connect links to ship', () => {
  for (const page of ['contact-us', 'privacy-policy', 'terms-of-use']) {
    assert.ok(existsSync(new URL(`../site/dogwalk/${page}/index.html`, import.meta.url)), `site/dogwalk/${page}/index.html is missing`);
  }
});
