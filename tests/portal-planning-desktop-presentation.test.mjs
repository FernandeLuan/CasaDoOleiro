import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const [module, styles, planning, portal, preview, agenda] = await Promise.all([
  readFile(new URL('../js/portal/desktop-planning-enhancements.js', import.meta.url), 'utf8'),
  readFile(new URL('../css/ui-foundation.css', import.meta.url), 'utf8'),
  readFile(new URL('../js/portal/planejamento.js', import.meta.url), 'utf8'),
  readFile(new URL('../portal/index.html', import.meta.url), 'utf8'),
  readFile(new URL('../portal-planning-preview.html', import.meta.url), 'utf8'),
  readFile(new URL('../js/portal/agenda.js', import.meta.url), 'utf8')
]);

test('Portal candidate and approved-volunteer action menus reuse existing buttons and handlers on every viewport', () => {
  assert.ok(module.includes("card.querySelector(':scope > .candidate-session-actions, :scope > .activity-actions')"));
  assert.ok(module.includes("const candidateMode=()=>state?.role==='volunteer';"));
  assert.ok(module.includes("const candidateMode=()=>state?.role==='volunteer';"));
  assert.ok(module.includes('sourceButtons'));
  assert.ok(module.includes('source.cloneNode(true)'));
  assert.ok(module.includes("source.getAttribute('onclick')"));
  assert.ok(module.includes('closeCandidatePlanningActions();'));
  assert.ok(module.includes('planning-activity-trigger'));
  assert.ok(module.includes('planning-activity-menu'));
  assert.ok(module.includes("trigger.setAttribute('onclick','toggleCandidatePlanningActions(this,event)')"));
  assert.ok(!module.includes('trigger.addEventListener'));
  assert.ok(!module.includes('add.addEventListener'));
  assert.ok(module.includes('fa-plus'));
  assert.ok(module.includes('fa-arrows-up-down-left-right'));
  assert.ok(module.includes('fa-trash'));
  assert.ok(module.includes('candidateMode()'));
});

test('mobile and desktop hide the original action row and expose the same Admin-style plus menu', () => {
  assert.ok(module.includes("actionRow.classList.add('candidate-session-actions')"));
  assert.ok(module.includes('menu.appendChild(action)'));
  assert.ok(styles.includes('#app .candidate-session-actions{display:none!important}'));
  assert.ok(styles.includes('#app .candidate-session-desktop-tools{'));
  assert.ok(styles.includes('#app .planning-activity-menu.is-open{'));
  assert.match(styles, /\#app \.candidate-session-desktop-tools\{[\s\S]*?display:flex/);
  assert.match(styles, /\#app \.planning-activity-menu\.is-open/);
});

test('desktop Planning uses two balanced period columns, not two activity columns', () => {
  assert.ok(module.includes('candidate-plan-weeks'));
  assert.ok(styles.includes('#app .candidate-plan-weeks{'));
  assert.ok(styles.includes('grid-template-columns:repeat(2,minmax(0,1fr))'));
  assert.ok(styles.includes('#app .candidate-plan-week-days{display:grid;gap:9px'));
  assert.ok(!styles.includes('candidate-day-activity-grid'));
});
test('Portal agenda follows balanced period composition: two columns, with full-width days inside each period', () => {
  assert.ok(module.includes('candidate-plan-weeks'));
  assert.ok(module.includes('candidate-plan-week-head'));
  assert.ok(module.includes("label.textContent='PERÍODO '+(index+1)"));
  assert.ok(module.includes('const splitAt=Math.ceil(orderedDays.length/2)'));
  assert.ok(module.includes('orderedDays.slice(0,splitAt)'));
  assert.ok(module.includes('orderedDays.slice(splitAt)'));
  assert.ok(styles.includes('#app .candidate-plan-weeks{'));
  assert.ok(styles.includes('grid-template-columns:repeat(2,minmax(0,1fr))'));
  assert.ok(styles.includes('#app .candidate-plan-week-days{display:grid;gap:9px'));
  assert.ok(styles.includes('@media(max-width:1050px)'));
  assert.ok(styles.includes('#app .candidate-plan-week:only-child{'));
  assert.ok(styles.includes('grid-column:1/-1;'));
  assert.ok(!styles.includes('candidate-day-activity-grid'));
});

test('candidate action menu follows the Admin open-close behavior and accessibility contract', () => {
  assert.ok(module.includes('window.toggleCandidatePlanningActions=toggleCandidatePlanningActions'));
  assert.ok(module.includes("event.key==='Escape'"));
  assert.ok(module.includes("document.addEventListener('click'"));
  assert.ok(module.includes("window.addEventListener('scroll'"));
  assert.ok(styles.includes('#app .planning-activity-menu.is-open'));
  assert.ok(styles.includes('aria-expanded'));
});

test('desktop scroll stays on the document and does not create a nested scroll panel', () => {
  assert.ok(preview.includes('overflow-y:auto!important'));
  assert.ok(preview.includes('overscroll-behavior-y:auto!important'));
  assert.ok(preview.includes('touch-action:pan-y!important'));
  assert.ok(preview.includes('.planning-preview-main{height:calc(100dvh - 61px);min-height:0;overflow:hidden}'));
  assert.ok(preview.includes('overflow-y:auto!important'));
  assert.ok(preview.includes('scrollbar-gutter:stable'));
});

test('the desktop presentation module is loaded after the Portal workflows and in the preview', () => {
  const productionIndex = portal.indexOf('desktop-planning-enhancements.js?v=planning-admin-parity-3');
  const lastWorkflow = portal.indexOf('release-notes.js?v=unified-whats-new-412');
  const previewIndex = preview.indexOf('js/portal/desktop-planning-enhancements.js?v=planning-admin-parity-3');
  const previewLastModule = preview.indexOf('js/portal/meeting-activity.js?v=20260902-r51');
  assert.ok(productionIndex > lastWorkflow);
  assert.ok(previewIndex > previewLastModule);
});

test('candidate review status moves above the agenda and WhatsApp shares a responsive footer with send or resend', () => {
  assert.ok(planning.includes('candidate-plan-sync-state'));
  assert.ok(planning.includes('reviewNotice'));
  assert.ok(planning.indexOf('reviewNotice') < planning.indexOf('volunteerAgendaContent(editable)'));
  assert.ok(planning.includes('candidate-plan-footer-actions'));
  assert.ok(planning.includes("hasTwoActions?'has-two-actions':'is-single'"));
  assert.ok(planning.includes('portalPlanningShareBar()'));
  assert.ok(styles.includes('.candidate-plan-footer-actions.is-single{grid-template-columns:minmax(0,1fr)}'));
  assert.ok(styles.includes('.candidate-plan-footer-actions .portal-planning-share-bar'));
});

test('approved volunteers receive the same responsive activity action menu without a day-level add button', () => {
  assert.ok(planning.includes('volunteer-plan-page candidate-plan-refactor'));
  assert.ok(module.includes("state?.volunteerMode==='approved'?card.querySelector(':scope > .activity-actions'):null"));
});

test('disabled pending-change indicators remain visible and are not hidden inside the plus menu', () => {
  assert.ok(module.includes("sourceButtons.some(button=>button.disabled||button.getAttribute('aria-disabled')==='true')"));
  assert.ok(module.indexOf("sourceButtons.some(button=>") < module.indexOf("actionRow.classList.add('candidate-session-actions')"));
});

test('Portal production and preview bust cached weekly-planning assets together', () => {
  assert.ok(portal.includes('ui-foundation.css?v=planning-admin-parity-3'));
  assert.ok(portal.includes('desktop-planning-enhancements.js?v=planning-admin-parity-3'));
  assert.ok(preview.includes('ui-foundation.css?v=planning-admin-parity-3'));
  assert.ok(preview.includes('desktop-planning-enhancements.js?v=planning-admin-parity-3'));
});

test('weekly layout and action controls do not depend on a candidate-only outer section class', () => {
  assert.ok(module.includes("card.querySelector(':scope > .candidate-session-actions, :scope > .activity-actions')"));
  assert.ok(styles.includes('#app .volunteer-plan-days.candidate-plan-weeks{'));
  assert.ok(styles.includes('#app .volunteer-plan-days.candidate-plan-weeks .day-block{'));
  assert.ok(styles.includes('#app .candidate-session-actions{display:none!important}'));
  assert.ok(styles.includes('#app .candidate-session-desktop-tools{'));
});

  
test('rendered Portal agenda is enhanced even when a render path bypasses global wrappers', async () => {
  const source = await readFile(new URL('../js/portal/desktop-planning-enhancements.js', import.meta.url), 'utf8');
  assert.ok(source.includes('new MutationObserver(scheduleEnhancement)'));
  assert.ok(source.includes("root.querySelectorAll('.volunteer-plan-days:not(.candidate-plan-weeks)')"));
  assert.ok(source.includes("root.querySelectorAll('.activity-card').forEach(actionMenuFromExistingButtons)"));
});


test('Portal activity cards use the Admin typography scale and text colors', () => {
  assert.ok(styles.includes('#app .activity-card .activity-row h4{font-size:var(--ui-text-lg)!important;'));
  assert.ok(styles.includes('color:var(--text)!important'));
  assert.ok(styles.includes('font-size:var(--ui-text-sm)!important'));
  assert.ok(styles.includes('#app .activity-card .volunteer-session-description strong{color:var(--text)!important;'));
});

test('only transformed action rows are hidden; disabled pending status remains visible', () => {
  assert.ok(styles.includes('#app .activity-card .candidate-session-actions{display:none!important;}'));
  assert.ok(!styles.includes('#app .activity-card .activity-actions{display:none!important;}'));
  assert.ok(module.includes("sourceButtons.some(button=>button.disabled||button.getAttribute('aria-disabled')==='true')"));
});


test('Portal renders Admin-sized white activity cards and hides only replaced edit/move/delete actions', () => {
  assert.ok(styles.includes('#app .candidate-plan-week-days>.day-block>.activity-card'));
  assert.ok(styles.includes('background:var(--surface)!important;'));
  assert.ok(styles.includes('font-size:var(--ui-text-lg)!important;'));
  assert.ok(styles.includes('font-size:var(--ui-text-sm)!important;'));
  assert.ok(styles.includes('#app .activity-card:has(.candidate-session-desktop-tools) .candidate-session-actions{display:none!important}'));
  assert.ok(!styles.includes('#app .candidate-session-actions{display:none!important}'));
});


test('planning uses up to 30 eligible weekdays per page and balances them across two columns', () => {
  assert.ok(planning.includes('const PAGE_SIZE=30;'));
  assert.ok(module.includes('const splitAt=Math.ceil(orderedDays.length/2)'));
  assert.ok(module.includes('orderedDays.slice(0,splitAt)'));
  assert.ok(module.includes('orderedDays.slice(splitAt)'));
  assert.ok(module.includes("label.textContent='PERÍODO '+(index+1)"));
  assert.ok(module.includes("range.textContent=shortDate(columnDays[0].id.slice(5))"));
  assert.ok(module.includes("orderedDays.sort((a,b)=>a.id.localeCompare(b.id))"));
});

test('arrival, departure and weekends remain excluded by the existing planning eligibility rules', () => {
  assert.ok(agenda.includes("if(date===first)return t('portal.blocked.arrival')"));
  assert.ok(agenda.includes("if(date===last)return t('portal.blocked.departure')"));
  assert.ok(agenda.includes('if(day===0||day===6)return t(\'portal.blocked.weekend\')'));
});


test('balanced planning columns retain all rendered weekday cards with valid date IDs', () => {
  assert.ok(module.includes(".filter(day=>/^vday-\\d{4}-\\d{2}-\\d{2}$/.test(String(day.id||'')))"));
  assert.ok(module.includes('const splitAt=Math.ceil(orderedDays.length/2)'));
  assert.ok(module.includes('columnDays.forEach(day=>columnRoot.appendChild(day))'));
});


test('empty planning days use the same activity-card surface and centered content', () => {
  assert.ok(module.includes("day.querySelector(':scope > .empty')"));
  assert.ok(module.includes("emptyCard.className='activity-card candidate-empty-activity'"));
  assert.ok(module.includes("emptyState.replaceWith(emptyCard)"));
  assert.ok(styles.includes('#app .candidate-plan-week-days>.day-block>.candidate-empty-activity'));
  assert.ok(styles.includes('justify-content:center!important;'));
  assert.ok(styles.includes('min-height:112px!important;'));
});
test('a single adjustment request uses a direct pencil action instead of the plus menu', () => {
  assert.ok(module.includes('const isSingleAdjustment=sourceButtons.length===1&&/ajust|revis/i.test(firstLabel)'));
  assert.ok(module.includes('fa-pen-to-square'));
  assert.ok(module.includes("trigger.classList.add('is-direct','warning')"));
  assert.ok(styles.includes('.planning-activity-trigger.is-direct'));
});
test('desktop planning typography is enlarged and adjustment guidance aligns with activity padding', () => {
  assert.ok(styles.includes('font-size:1rem!important;line-height:1.3!important;'));
  assert.ok(styles.includes('font-size:.82rem!important;line-height:1.4!important;'));
  assert.ok(styles.includes('font-size:.88rem!important;line-height:1.48!important;'));
  assert.ok(styles.includes('#app .activity-card .r31-review-details'));
  assert.ok(styles.includes('padding:0 17px 16px!important;'));
  assert.ok(styles.includes('#app .activity-card .r31-review-divider'));
});


test('requested adjustment card does not repeat its status as an inline badge', () => {
  const requestedBlock=module.split("if(raw.adminAdjustmentStatus==='requested')")[1]?.split("if(raw.adminAdjustmentStatus==='analysis')")[0]||'';
  assert.ok(requestedBlock.includes('insertReview(card'));
  assert.ok(!requestedBlock.includes('addBadge(card'));
});
test('desktop planning typography uses a balanced intermediate scale', () => {
  assert.ok(styles.includes('font-size:1.1rem!important;line-height:1.32!important'));
  assert.ok(styles.includes('font-size:.94rem!important;line-height:1.45!important'));
  assert.ok(!styles.includes('font-size:1.2rem!important;line-height:1.32!important'));
});


test('desktop sidebar and top date strip use readable typography', () => {
  assert.ok(shell.includes('font-size:.78rem;'));
  assert.ok(shell.includes('font-size:.68rem;'));
  assert.ok(styles.includes('#app .date-chip span{font-size:.66rem!important;'));
  assert.ok(styles.includes('#app .date-chip strong{font-size:1rem!important;'));
  assert.ok(styles.includes('volunteer-session-main>span{'));
});


test('desktop sidebar labels are explicitly enlarged and protected from global font overrides', () => {
  assert.ok(shell.includes('font-size:1rem!important;'));
  assert.ok(shell.includes('.portal-sidebar-item span{font-size:1rem!important;line-height:1.3!important}'));
  assert.ok(shell.includes('min-height:48px;'));
  assert.ok(shell.includes('.portal-sidebar-brand-copy strong{display:block;font-size:1rem!important;'));
});


test('activity row supporting text uses the requested 0.80rem size', () => {
  assert.ok(styles.includes('.activity-row p{font-size:.80rem;line-height:1.4;margin-top:3px;color:var(--muted)}'));
  assert.ok(!styles.includes('.activity-row p{font-size:.59rem;'));
});


test('candidate preview sidebar labels use the corrected readable size', () => {
  assert.ok(preview.includes('font-size:1rem;font-weight:700'));
  assert.ok(preview.includes('font-size:1rem;line-height:1.3;font-weight:600'));
  assert.ok(!preview.includes('font-size:.67rem;font-weight:600'));
});
test('production portal refreshes desktop sidebar stylesheet after typography update', () => {
  assert.ok(portal.includes('desktop-shell.js?v=sidebar-typography-20261201-1'));
  assert.ok(shell.includes('.portal-sidebar-item span{font-size:1.05rem!important;line-height:1.3!important}'));
});
