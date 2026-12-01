import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const [module, styles, planning, portal, preview] = await Promise.all([
  readFile(new URL('../js/portal/desktop-planning-enhancements.js', import.meta.url), 'utf8'),
  readFile(new URL('../css/ui-foundation.css', import.meta.url), 'utf8'),
  readFile(new URL('../js/portal/planejamento.js', import.meta.url), 'utf8'),
  readFile(new URL('../portal/index.html', import.meta.url), 'utf8'),
  readFile(new URL('../portal-planning-preview.html', import.meta.url), 'utf8')
]);

test('desktop candidate action menu reuses existing Portal action buttons and handlers', () => {
  assert.ok(module.includes("card.querySelector(':scope > .candidate-session-actions')"));
  assert.ok(module.includes("state?.volunteerMode==='approved'?card.querySelector(':scope > .activity-actions'):null"));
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

test('mobile and desktop use the same plus menu instead of visible edit, move and delete buttons', () => {
  assert.ok(module.includes("actionRow.classList.add('candidate-session-actions')"));
  assert.ok(module.includes('menu.appendChild(action)'));
  assert.ok(styles.includes('.candidate-plan-refactor .candidate-session-actions{display:none!important}'));
  assert.match(styles, /\.candidate-plan-refactor \.candidate-session-desktop-tools\{[\s\S]*?display:flex/);
  assert.match(styles, /\.candidate-plan-refactor \.planning-activity-menu\.is-open/);
});

test('desktop Planning uses two activity columns only at the desktop breakpoint', () => {
  assert.ok(styles.includes('.candidate-plan-refactor .candidate-day-activity-grid{display:contents}'));
  assert.match(styles, /@media\(min-width:1280px\)\s*\{[\s\S]*?grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
  assert.ok(styles.includes('.candidate-plan-refactor .candidate-day-activity-grid>.activity-card'));
  assert.ok(styles.includes('gap:10px;'));
});

test('the Admin-style add-activity plus replaces the full-width button on mobile and desktop', () => {
  assert.ok(module.includes('candidate-plan-add-desktop'));
  assert.ok(module.includes('planning-person-add'));
  assert.ok(module.includes('candidate-plan-add-mobile'));
  assert.ok(module.includes('if(mobileAdd){'));
  assert.match(styles, /\.candidate-plan-refactor \.candidate-plan-add-desktop\{[\s\S]*?display:grid!important/);
  assert.match(styles, /\.candidate-plan-refactor \.candidate-plan-add-mobile\{display:none!important\}/);
});

test('candidate action menu follows the Admin open-close behavior and accessibility contract', () => {
  assert.ok(module.includes('window.toggleCandidatePlanningActions=toggleCandidatePlanningActions'));
  assert.ok(module.includes("event.key==='Escape'"));
  assert.ok(module.includes("document.addEventListener('click'"));
  assert.ok(module.includes("window.addEventListener('scroll'"));
  assert.ok(styles.includes('.candidate-plan-refactor .planning-activity-menu.is-open'));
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
  const productionIndex = portal.indexOf('desktop-planning-enhancements.js?v=planning-desktop-actions-1');
  const lastWorkflow = portal.indexOf('release-notes.js?v=unified-whats-new-412');
  const previewIndex = preview.indexOf('js/portal/desktop-planning-enhancements.js?v=planning-desktop-actions-1');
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
