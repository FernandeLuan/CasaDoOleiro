import test from 'node:test';
import assert from 'node:assert/strict';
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
  assert.ok(entry.includes('js/portal/planejamento.js?v=candidate-plan-layout-1'));
});
