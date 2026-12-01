import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const [preview, build, production] = await Promise.all([
  readFile(new URL('../portal-planning-preview.html', import.meta.url), 'utf8'),
  readFile(new URL('../scripts/build-site.mjs', import.meta.url), 'utf8'),
  readFile(new URL('../.github/workflows/deploy-pages.yml', import.meta.url), 'utf8')
]);

test('candidate Planning preview uses fixtures and does not load Firebase or authenticate', () => {
  assert.ok(preview.includes('Dados fictícios'));
  assert.ok(preview.includes("volunteerMode:'candidate'"));
  assert.ok(preview.includes("setPlanningDemoStatus('draft')"));
  assert.ok(preview.includes("setPlanningDemoStatus('adjustments')"));
  assert.ok(preview.includes("setPlanningDemoStatus('submitted')"));
  assert.ok(preview.includes('js/portal/planejamento.js'));
  assert.ok(preview.includes('js/portal/planning-days.js'));
  assert.ok(!preview.includes('firebase-config.js'));
  assert.ok(!preview.includes('firebase-client.js'));
  assert.ok(!preview.includes('auth-service.js'));
  assert.ok(!preview.includes('OleiroAuthGuard'));
});

test('candidate Planning preview is copied only in homologation builds', () => {
  const start=build.indexOf("const previewEnabled=environment==='homologation';");
  const end=build.indexOf("await rewrite('admin/index.html'",start);
  assert.ok(start>=0&&end>start);
  const block=build.slice(start,end);
  assert.ok(block.includes("for(const visualPreview of ['portal-home-preview.html','portal-planning-preview.html'])"));
  assert.ok(block.includes('if(previewEnabled)'));
});

test('production artifact validation rejects the candidate Planning preview', () => {
  assert.ok(production.includes('test ! -e _site/portal-planning-preview.html'));
});
