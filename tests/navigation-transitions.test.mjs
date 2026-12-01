import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');

test('admin and volunteer navigation use one neutral transition with reduced-motion support', () => {
  const navigation = read('../js/shared/navigation.js');
  for (const path of ['../admin/index.html', '../portal/index.html']) {
    const html = read(path);
    assert.match(html, /navigation\.js\?v=consolidated-neutral-transitions-1/);
  }
  assert.match(navigation, /oleiro-page-leave\{opacity:0!important;transform:scale\(\.995\)/);
  assert.match(navigation, /oleiro-page-enter\{animation:oleiroPageEnter 260ms/);
  assert.match(navigation, /prefers-reduced-motion:reduce/);
  assert.doesNotMatch(navigation, /translateX\(|translateY\(/);
});
