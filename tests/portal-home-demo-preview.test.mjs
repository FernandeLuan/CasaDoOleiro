import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const [preview, build, production] = await Promise.all([
  readFile(new URL('../portal-home-preview.html', import.meta.url), 'utf8'),
  readFile(new URL('../scripts/build-site.mjs', import.meta.url), 'utf8'),
  readFile(new URL('../.github/workflows/deploy-pages.yml', import.meta.url), 'utf8')
]);

test('portal home visual preview uses local fixtures and does not initialize Firebase', () => {
  assert.ok(preview.includes('Dados fictícios'));
  assert.ok(preview.includes("volunteerMode:'candidate'"));
  assert.ok(preview.includes("setDemoMode('approved')"));
  assert.ok(preview.includes('js/portal/home.js'));
  assert.ok(!preview.includes('firebase-config.js'));
  assert.ok(!preview.includes('OleiroAuth'));
});

test('visual preview route is copied only by homologation builds', () => {
  const start=build.indexOf("const previewEnabled=environment==='homologation';");
  const end=build.indexOf("await rewrite('admin/index.html'",start);
  assert.ok(start>=0&&end>start);
  const block=build.slice(start,end);
  assert.ok(block.includes('if(previewEnabled)'));
  assert.ok(block.includes("const visualPreview='portal-home-preview.html'"));
  assert.ok(block.includes('copyFile(path.join(root,visualPreview),path.join(out,visualPreview))'));
});

test('production artifact validation rejects the visual preview route', () => {
  assert.ok(production.includes('test ! -e _site/portal-home-preview.html'));
});
