import test from 'node:test';
import assert from 'node:assert/strict';
import { runInNewContext } from 'node:vm';
import { readFile } from 'node:fs/promises';

const [planning, days, styles, entry] = await Promise.all([
  readFile(new URL('../js/portal/planejamento.js', import.meta.url), 'utf8'),
  readFile(new URL('../js/portal/planning-days.js', import.meta.url), 'utf8'),
  readFile(new URL('../css/portal-planning-layout.css', import.meta.url), 'utf8'),
  readFile(new URL('../portal/index.html', import.meta.url), 'utf8')
]);

test('candidate Planning has separate mobile and desktop compositions', () => {
  assert.ok(planning.includes('candidate-plan-mobile'));
  assert.ok(planning.includes('candidate-plan-desktop'));
  assert.ok(planning.includes('candidate-plan-desktop-grid'));
  assert.ok(planning.includes('candidate-plan-desktop-sidebar'));
  assert.ok(planning.includes("window.matchMedia?.('(min-width:1024px)').matches===true"));
  assert.ok(planning.includes("breakpoint.addEventListener('change',rerender)"));
});

test('mobile and desktop reuse one planning content model and the same actions', () => {
  assert.equal((planning.match(/const planContent=volunteerAgendaContent\(editable\)/g)||[]).length,1);
  assert.equal((planning.match(/const shareBar=portalPlanningShareBar\(\)/g)||[]).length,1);
  for (const action of [
    'submitPlan()',
    'volunteerAgendaContent(editable)',
    'portalPlanningShareBar()',
    'candidatePlanningEditable',
    'openActivityModal'
  ]) assert.ok(planning.includes(action), `missing existing planning behavior: ${action}`);
  assert.ok(days.includes('window.changeVolunteerPlanPage'));
  assert.ok(days.includes('openActivityModal'));
});

test('desktop Planning places schedule and actions in separate columns', () => {
  assert.ok(styles.includes('grid-template-columns:minmax(0,1fr) 292px'));
  assert.ok(styles.includes('.candidate-plan-desktop-main'));
  assert.ok(styles.includes('.candidate-plan-desktop-sidebar'));
  assert.ok(styles.includes('.candidate-plan-overview'));
  assert.ok(styles.includes('.candidate-plan-metrics'));
  assert.ok(styles.includes('position:sticky'));
  assert.ok(styles.includes('grid-template-columns:repeat(2,minmax(0,1fr))'));
});

test('responsive Planning stylesheet is loaded only by the Portal entry point', () => {
  assert.ok(entry.includes('../css/portal-planning-layout.css?v=candidate-plan-layout-1'));
  assert.ok(entry.includes('js/portal/planejamento.js?v=candidate-plan-layout-2'));
});


test('candidate planning has a real activity aggregation helper for valid sessions', () => {
  assert.match(planning, /function volunteerActivities\(\)\s*\{/);
  assert.match(planning, /const activeIds=new Set\(activeCandidateSessions\(\)/);
  assert.match(planning, /\.filter\(activity=>activeIds\.has\(String\(activity\.id\|\|''\)\)\)/);
});

test('planning preview reports runtime rendering errors instead of leaving a blank page', async () => {
  const { readFile } = await import('node:fs/promises');
  const preview = await readFile(new URL('../portal-planning-preview.html', import.meta.url), 'utf8');
  assert.ok(preview.includes('Erro ao renderizar prévia do planejamento:'));
  assert.ok(preview.includes('Não foi possível carregar o planejamento.'));
  assert.ok(preview.includes('escapeHtml(error?.message'));
});


test('volunteerActivities returns only activities with valid active sessions', () => {
  const state = {
    activities: [
      { id: 'active-activity', name: 'Atividade válida' },
      { id: 'rejected-activity', name: 'Atividade rejeitada' },
      { id: 'orphan-activity', name: 'Atividade sem sessão' }
    ],
    sessions: [
      { id: 's1', activityId: 'active-activity', date: '2026-12-02', status: 'proposed' },
      { id: 's2', activityId: 'rejected-activity', date: '2026-12-03', status: 'rejected' },
      { id: 's3', activityId: 'orphan-activity', date: 'invalid-date', status: 'proposed' }
    ]
  };
  const context = {
    state,
    window: { addEventListener() {} },
    document: { addEventListener() {} },
    Date,
    console
  };
  runInNewContext(planning, context);
  const result = Array.from(context.volunteerActivities());
  assert.deepEqual(result.map(activity => activity.id), ['active-activity']);
});
