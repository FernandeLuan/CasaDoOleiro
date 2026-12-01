import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const [home, styles, entry] = await Promise.all([
  readFile(new URL('../js/portal/home.js', import.meta.url), 'utf8'),
  readFile(new URL('../css/portal-home-layout.css', import.meta.url), 'utf8'),
  readFile(new URL('../portal/index.html', import.meta.url), 'utf8')
]);

test('volunteer home has separate mobile and desktop compositions', () => {
  assert.ok(home.includes('volunteer-home-mobile'));
  assert.ok(home.includes('volunteer-home-desktop'));
  assert.ok(home.includes('volunteer-home-desktop-primary'));
  assert.ok(home.includes('volunteer-home-desktop-secondary'));
  assert.ok(home.includes("window.matchMedia?.('(min-width: 1024px)').matches===true"));
});

test('both compositions reuse the same home data and existing volunteer actions', () => {
  for (const token of [
    'const application=state.currentApplication||{}',
    'const hero=',
    'const activitySection=',
    'const planSection=',
    'const staySection=',
    'const infoSection=',
    'const supportCard='
  ]) assert.ok(home.includes(token), `missing shared home model fragment: ${token}`);
  for (const action of [
    "navigateVolunteer('agenda')",
    "navigateVolunteer('plan')",
    "navigateVolunteer('info')",
    'wa.me/5547999504753'
  ]) assert.ok(home.includes(action), `existing action was lost: ${action}`);
});

test('home switches its composition when the viewport crosses the desktop breakpoint', () => {
  assert.ok(home.includes("window.matchMedia?.('(min-width: 1024px)')"));
  assert.ok(home.includes('breakpoint.addEventListener(\'change\',rerender)'));
  assert.ok(home.includes("state.volunteerPage!=='home'"));
  assert.ok(home.includes('window.renderVolunteer()'));
});

test('desktop uses a two-column layout while mobile keeps a single-column flow', () => {
  assert.ok(styles.includes('.volunteer-home-desktop{display:none}'));
  assert.ok(styles.includes('.volunteer-home-mobile{display:block}'));
  assert.ok(styles.includes('@media(min-width:1024px)'));
  assert.ok(styles.includes('.volunteer-home-desktop-columns{'));
  assert.ok(styles.includes('grid-template-columns:minmax(0,1.2fr) minmax(290px,.88fr)'));
  assert.ok(styles.includes('.volunteer-home-mobile{display:none!important}'));
});

test('portal entry point loads the dedicated home layout stylesheet', () => {
  assert.ok(entry.includes('../css/portal-home-layout.css?v=home-layouts-1'));
});


test('WhatsApp support card stays within the mobile viewport without breaking its controls', () => {
  for (const token of [
    '.home-unit-support-link{',
    'max-width:100%',
    'min-width:0',
    'box-sizing:border-box',
    'overflow:hidden',
    '.home-unit-link-copy',
    'overflow-wrap:anywhere',
    '.home-unit-chevron',
    'flex:0 0 auto',
    '@media(max-width:760px)'
  ]) assert.ok(styles.includes(token), `missing mobile support-card constraint: ${token}`);
  assert.ok(home.includes('home-unit-support-link'));
  assert.ok(home.includes('wa.me/5547999504753'));
});


test('candidate and approved states share the production support-card visual pattern', () => {
  assert.ok(home.includes('const supportCard=volunteerHomeSupportCard(unit)'));
  assert.ok(home.includes("approved?'':infoSection"));
  for (const token of [
    'grid-template-columns:44px minmax(0,1fr) 14px',
    'background:var(--primary-soft)',
    'width:44px',
    'height:44px',
    'font-size:.68rem',
    'font-size:.57rem'
  ]) assert.ok(styles.includes(token), `missing production card treatment: ${token}`);
});

test('mobile home uses one consistent vertical gap between its main blocks', () => {
  assert.ok(styles.includes('.volunteer-home-mobile{'));
  assert.ok(styles.includes('flex-direction:column'));
  assert.ok(styles.includes('gap:18px'));
  assert.ok(styles.includes('.volunteer-home-mobile>.section'));
  assert.ok(styles.includes('margin:0!important'));
});


test('candidate and approved mobile homes use equal stay and WhatsApp card heights and consistent gaps', () => {
  assert.ok(styles.includes('.volunteer-home-mobile .volunteer-home-stay .grid-2>.card{'));
  assert.ok(styles.includes('.volunteer-home-mobile .home-unit-support-link{'));
  assert.ok(styles.includes('min-height:112px'));
  assert.ok(styles.includes('height:112px'));
  assert.ok(styles.includes('gap:18px'));
  assert.ok(home.includes('const supportCard=volunteerHomeSupportCard(unit)'));
});


test('arrival, departure and WhatsApp cards have equal dimensions in candidate and approved layouts', () => {
  for (const token of [
    '.volunteer-home-stay .grid-2>.card,',
    '.home-unit-support-link{',
    'height:112px;',
    'min-height:112px;',
    'max-height:112px;',
    'padding:16px!important;',
    'border-radius:24px;',
    'gap:18px'
  ]) assert.ok(styles.includes(token), `missing equal-card rule: ${token}`);
  assert.ok(home.includes('const supportCard=volunteerHomeSupportCard(unit)'));
  assert.ok(home.includes("approved?'':infoSection"));
});

test('WhatsApp card keeps its icon, text and chevron in a fixed three-column layout', () => {
  assert.ok(styles.includes('grid-template-columns:44px minmax(0,1fr) 14px'));
  assert.ok(styles.includes('width:44px'));
  assert.ok(styles.includes('height:44px'));
  assert.ok(styles.includes('overflow-wrap:anywhere'));
  assert.ok(styles.includes('justify-self:end'));
  assert.ok(home.includes('wa.me/5547999504753'));
});
