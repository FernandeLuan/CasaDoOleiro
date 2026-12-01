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

test('language selector is an accessible dialog with Escape and focus handling', () => {
  assert.ok(entry.includes('aria-haspopup="dialog"'));
  assert.ok(entry.includes('aria-expanded="false"'));
  assert.ok(i18n.includes('aria-modal="true"'));
  assert.ok(i18n.includes("event.key==='Escape'"));
  assert.ok(i18n.includes('oleiroLanguageFocusTarget'));
  assert.ok(i18n.includes("document.body.classList.add('language-open')"));
});

test('language options slide in from the left on desktop and mobile', () => {
  assert.ok(styles.includes('transform:translate3d(-102%,0,0)'));
  assert.ok(styles.includes('.language-overlay.is-open .language-sheet'));
  assert.ok(styles.includes('@media(max-width:520px)'));
  assert.ok(styles.includes('prefers-reduced-motion:reduce'));
});
