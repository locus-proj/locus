import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

test('usa o PNG oficial do Locus como favicon', () => {
  const html = readFileSync(new URL('../src/index.html', import.meta.url), 'utf8');
  const icon = html.match(/<link\b[^>]*\brel="icon"[^>]*>/g);
  assert.deepEqual(icon, ['<link rel="icon" type="image/png" href="logo-icon.png">']);
  const png = readFileSync(new URL('../public/logo-icon.png', import.meta.url));
  assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  assert.equal(png.readUInt32BE(16), png.readUInt32BE(20));
  assert.equal(png[25], 6);
});
