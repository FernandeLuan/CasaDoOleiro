import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const [home, styles, entry, productStyles] = await Promise.all([
  readFile(new URL('../js/portal/home.js', import.meta.url), 'utf8'),
  readFile(new URL('../css/portal-home-layout.css', import.meta.url), 'utf8'),
  readFile(new URL('../portal/index.html', import.meta.url), 'utf8'),
  readFile(new URL('../css/product-current.css', import.meta.url), 'utf8')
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
  assert.ok(entry.includes('../css/portal-home-layout.css?v=production-whatsapp-model-6'));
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
    'flex:0 0 36px',
    'display:flex',
    'justify-content:space-between'
  ]) assert.ok(styles.includes(token), `missing mobile support-card constraint: ${token}`);
  assert.ok(home.includes('home-unit-support-link'));
  assert.ok(home.includes('wa.me/5547999504753'));
});


test('candidate and approved states share the production WhatsApp card markup', () => {
  assert.ok(home.includes('const supportCard=volunteerHomeSupportCard(unit)'));
  assert.ok(home.includes("approved?'':infoSection"));
  assert.ok(home.includes('home-unit-support home-unit-support-link'));
  assert.ok(home.includes('home-unit-copy'));
  assert.ok(home.includes('home-unit-icon'));
  assert.ok(home.includes('home-unit-link-copy'));
  assert.ok(home.includes('wa.me/5547999504753'));
});

test('WhatsApp card restores the original production size, icon and typography', () => {
  for (const token of [
    'padding:12px 14px!important',
    'width:36px',
    'height:36px',
    'flex:0 0 36px',
    'font-size:.73rem',
    'font-size:.58rem'
  ]) assert.ok(productStyles.includes(token), `missing production WhatsApp style: ${token}`);
  assert.ok(styles.includes('font-size:.73rem'));
  assert.ok(styles.includes('font-size:.58rem'));
  assert.ok(!styles.includes('height:112px'));
  assert.ok(!styles.includes('font-size:.85rem'));
});

test('the Home keeps equal section gaps while the WhatsApp card retains natural production height', () => {
  assert.ok(styles.includes('flex-direction:column'));
  assert.ok(styles.includes('gap:12px'));
  assert.ok(styles.includes('margin:0!important'));
  assert.ok(!styles.includes('min-height:112px'));
  assert.ok(!styles.includes('max-height:112px'));
  assert.ok(!styles.includes('grid-template-columns:44px minmax(0,1fr) 14px'));
});


test('desktop Home uses the same 12px spacing rhythm as mobile', () => {
  assert.match(styles, /\.volunteer-home-desktop-top\s*\{[^}]*gap:12px;[^}]*margin-bottom:12px;/s);
  assert.match(styles, /\.volunteer-home-desktop-columns\s*\{[^}]*gap:12px;/s);
  assert.match(styles, /\.volunteer-home-desktop-primary,\s*\.volunteer-home-desktop-secondary\s*\{[^}]*gap:12px;/s);
  assert.match(styles, /\.volunteer-home-desktop \.volunteer-home-stay \.grid-2\s*\{[^}]*gap:12px;/s);
  assert.match(styles, /\.volunteer-home-desktop-primary,\s*\.volunteer-home-desktop-secondary\{gap:12px\}/s);
});


test('candidate planning section does not render the redundant View button in either layout', () => {
  const match = home.match(/const planSection=([^;]+);/);
  assert.ok(match, 'candidate planning section must exist');
  assert.ok(match[1].includes('Seu planejamento'));
  assert.ok(match[1].includes('Status do planejamento'));
  assert.ok(!match[1].includes('>Ver</button>'));
  assert.ok(!match[1].includes("navigateVolunteer('plan')"));
  assert.ok(home.includes("navigateVolunteer('plan')"), 'planning remains accessible through its main navigation');
});
