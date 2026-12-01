import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const [preview, entry, planning, agenda, days, home, stay, build, production] = await Promise.all([
  readFile(new URL('../portal-planning-preview.html', import.meta.url), 'utf8'),
  readFile(new URL('../portal/index.html', import.meta.url), 'utf8'),
  readFile(new URL('../js/portal/planejamento.js', import.meta.url), 'utf8'),
  readFile(new URL('../js/portal/agenda.js', import.meta.url), 'utf8'),
  readFile(new URL('../js/portal/planning-days.js', import.meta.url), 'utf8'),
  readFile(new URL('../js/portal/home.js', import.meta.url), 'utf8'),
  readFile(new URL('../js/portal/estadia.js', import.meta.url), 'utf8'),
  readFile(new URL('../scripts/build-site.mjs', import.meta.url), 'utf8'),
  readFile(new URL('../.github/workflows/deploy-pages.yml', import.meta.url), 'utf8')
]);

test('Planning preview loads the same production client modules in production order', () => {
  const required = [
    'js/shared/domain-rules.js',
    'js/shared/utils.js',
    'js/shared/planning-days.js',
    'js/portal/home.js',
    'js/portal/planejamento.js',
    'js/portal/agenda.js',
    'js/portal/estadia.js',
    'js/portal/planning-days.js',
    'js/portal/planning-feedback.js',
    'js/portal/consistency.js',
    'js/portal/portal-ux.js',
    'js/portal/session-review-ui.js',
    'js/portal/review-flow.js',
    'js/portal/candidate-adjustment.js'
  ];
  for (const path of required) {
    assert.ok(preview.includes('src="' + path), 'preview must load production module ' + path);
    assert.ok(entry.includes(path), 'module must also belong to the real Portal entry point: ' + path);
  }
  assert.ok(preview.indexOf('src="js/shared/utils.js') < preview.indexOf('src="js/portal/planejamento.js'));
  assert.ok(preview.indexOf('src="js/portal/home.js') < preview.indexOf('src="js/portal/planejamento.js'));
  assert.ok(preview.indexOf('src="js/portal/agenda.js') < preview.indexOf('src="js/portal/planning-days.js'));
  assert.ok(preview.indexOf('src="js/portal/estadia.js') < preview.indexOf('src="js/portal/planning-days.js'));
});

test('Planning preview does not replace production helpers with simplified local versions', () => {
  for (const helper of [
    'volunteerActivities',
    'getSessions',
    'sessionCardVolunteer',
    'volunteerStayDates',
    'activityPeriodValue',
    'blockedDayReason'
  ]) {
    assert.doesNotMatch(preview, new RegExp('function\\s+' + helper + '\\s*\\('), 'preview must not define a substitute for ' + helper);
  }
  assert.ok(home.includes('function volunteerActivities(){return state.activities||[]}'));
  assert.ok(agenda.includes('function sessionCardVolunteer(s,editable)'));
  assert.ok(days.includes('volunteerAgendaContent=function(editable=false)'));
  assert.ok(stay.includes('function volunteerStayDates(){'));
  assert.ok(planning.includes('function volunteerPlan(){'));
});

test('Planning preview uses the Portal production stylesheets', () => {
  const productionStyles = entry.split('href="../').map(part => part.split('"')[0]).filter(path => path.startsWith('css/'));
  assert.ok(productionStyles.length >= 20, 'Portal must keep its complete production stylesheet set');
  for (const path of productionStyles) {
    assert.ok(preview.includes('href="' + path + '"'), 'missing production stylesheet: ' + path);
  }
});

test('Planning preview supplies fixture state and mock services, without Firebase or real persistence', () => {
  assert.ok(preview.includes('Dados fictícios'));
  assert.ok(preview.includes("volunteerPlanStatus:'adjustments'"));
  assert.ok(preview.includes('demo-session-1'));
  assert.ok(preview.includes('window.OleiroServices = new Proxy'));
  assert.ok(!preview.includes('firebase-config.js'));
  assert.ok(!preview.includes('firebase-client.js'));
  assert.ok(!preview.includes('js/services/'));
  assert.ok(!preview.includes('function saveActivity('));
  assert.ok(preview.includes('Nenhum dado foi salvo.'));
});

test('Planning preview is copied only to homologation and explicitly excluded from production', () => {
  const start = build.indexOf("const previewEnabled=environment==='homologation';");
  const end = build.indexOf("await rewrite('admin/index.html'", start);
  assert.ok(start >= 0 && end > start);
  const block = build.slice(start, end);
  assert.ok(block.includes("'portal-planning-preview.html'"));
  assert.ok(block.includes('if(previewEnabled)'));
  assert.ok(production.includes('test ! -e _site/portal-planning-preview.html'));
});
