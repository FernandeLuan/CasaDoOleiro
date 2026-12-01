import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const [login, i18n, styles, entry] = await Promise.all([
  readFile(new URL('../js/login.js', import.meta.url), 'utf8'),
  readFile(new URL('../js/shared/i18n.js', import.meta.url), 'utf8'),
  readFile(new URL('../css/i18n.css', import.meta.url), 'utf8'),
  readFile(new URL('../index.html', import.meta.url), 'utf8')
]);

test('login welcome and sign-in actions have English and Spanish translations', () => {
  const required = [
    'Entre com sua conta autorizada para continuar.',
    'Voluntariado com propósito',
    'Continuar com Google',
    'Continuar com e-mail',
    'ou',
    'Preparando seu espaço...',
    'Conectando ao Google...'
  ];
  for (const phrase of required) {
    assert.ok(login.includes(`'${phrase}'`), `missing login translation key: ${phrase}`);
  }
  assert.ok(login.includes('Sign in with your authorized account to continue.'));
  assert.ok(login.includes('Inicia sesión con tu cuenta autorizada para continuar.'));
  assert.ok(login.includes('Continue with Google'));
  assert.ok(login.includes('Continuar con Google'));
});

test('login language choices expand horizontally to the left of the trigger', () => {
  assert.ok(entry.includes('class="login-language-control"'));
  assert.ok(entry.includes('id="loginLanguageOptions"'));
  assert.ok(entry.includes('onclick="openLanguageModal(this)"'));
  for (const lang of ['pt', 'en', 'es']) assert.ok(entry.includes(`data-language="${lang}"`));
  assert.ok(i18n.includes("trigger?.closest?.('.login-language-control')"));
  assert.ok(i18n.includes('setLoginLanguageOptionsOpen'));
  assert.ok(i18n.includes("translateText('Fechar opções de idioma')"));
  assert.ok(i18n.includes("document.addEventListener('click'"));
  assert.ok(i18n.includes("event.key!=='Escape'"));
  const loginOpen = i18n.slice(i18n.indexOf('function openLanguageModal('), i18n.indexOf('function closeLoginLanguageOptions('));
  assert.ok(!loginOpen.includes("document.body.classList.add('language-open')"));
  assert.ok(i18n.includes('syncLoginLanguageOptions()'));
});

test('login language options animate from the trigger side and remain compact on mobile', () => {
  assert.ok(styles.includes('.login-language-control.is-open .login-language-options'));
  assert.ok(styles.includes('width:132px'));
  assert.ok(styles.includes('transform:translateX(10px)'));
  assert.ok(styles.includes('@media(max-width:760px)'));
  assert.ok(styles.includes('prefers-reduced-motion:reduce'));
});

test('all mobile screens expand language choices upward while desktop expands left', () => {
  assert.ok(styles.includes('@media(max-width:760px)'));
  assert.ok(styles.includes('bottom:calc(100% + 5px)'));
  assert.ok(styles.includes('flex-direction:column'));
  assert.ok(styles.includes('transform:translateY(10px)'));
  assert.ok(styles.includes('transform:translateX(10px)'));
  assert.ok(styles.includes('.login-language-control.is-open .login-language-options'));
});


test('mobile language menu does not programmatically focus an option before the first selection tap', () => {
  assert.ok(i18n.includes("opening && !window.matchMedia?.('(max-width: 760px)').matches"));
  assert.ok(styles.includes('touch-action:manipulation'));
  assert.ok(styles.includes('-webkit-tap-highlight-color:transparent'));
});


test('mobile language trigger opens on pointerdown without waiting for a second tap', () => {
  assert.ok(loginHtml.includes("onpointerdown=\"if(event.pointerType==='touch'){event.preventDefault();openLanguageModal(this)}\""));
  assert.ok(loginHtml.includes("onclick=\"if(event.pointerType!=='touch')openLanguageModal(this)\""));
});
