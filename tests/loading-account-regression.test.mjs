import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');

test('startup overlay stays hidden for fast authentication and only appears after a delay', () => {
  const loading = read('../js/shared/loading.js');
  for (const path of ['../admin/index.html', '../portal/index.html']) {
    const html = read(path);
    assert.match(html, /id="globalLoading" class="global-loading" hidden/);
    assert.match(html, /loading\.js\?v=delayed-startup-overlay-2/);
  }
  assert.match(loading, /startupTimer=setTimeout\(\(\)=>\{startupTimer=null;if\(startupHeld&&holds>0\)show\(\)\},280\)/);
  assert.match(loading, /clearTimeout\(startupTimer\)/);
});

test('admin projects no longer trigger a second forced render during navigation', () => {
  const navigation = read('../js/shared/navigation.js');
  const projects = read('../js/admin/projects.js');
  assert.doesNotMatch(navigation, /page==='projects'.*loadAll/);
  assert.match(projects, /setTimeout\(\(\)=>\{projectSkeletonTimer=null;if\(state\.projectLoading&&!state\.projectLoaded\)/);
  assert.match(projects, /projects-pending-loading/);
});

test('portal project reuses its initial load and delays its skeleton', () => {
  const app = read('../js/portal/app.js');
  const navigation = read('../js/shared/navigation.js');
  const project = read('../js/portal/project.js');
  assert.match(app, /state\.projectLoadPromise=projectTask/);
  assert.match(navigation, /state\.projectLoadPromise\|\|Promise\.resolve\(window\.OleiroProjects\.loadOwn\(\{force:true\}\)\)/);
  assert.match(navigation, /state\.projectShowSkeleton=true;render\(\)/);
  assert.match(project, /state\.projectLoading&&!state\.projectShowSkeleton/);
});

test('changing a volunteer profile tab resets the page scroll', () => {
  const planning = read('../js/admin/planning-page.js');
  assert.match(planning, /render\(\);\s*if\(typeof afterNavigation==='function'\)afterNavigation\(\);\s*if\(samePerson\)deferProfileRender/);
  assert.match(planning, /if\(samePerson&&capturedProfileChanged\)\{render\(\);if\(typeof afterNavigation==='function'\)afterNavigation\(\)\}/);
});

test('primary and emergency contact phone numbers render WhatsApp links for Brazilian local numbers', () => {
  const account = read('../js/admin/candidate-detail-data.js');
  const emergency = read('../js/admin/account-emergency-live.js');
  assert.match(account, /digits\.length===10\|\|digits\.length===11\)\)digits='55'\+digits/);
  assert.match(account, /account-emergency-whatsapp-r74/);
  assert.match(account, /accountPhoneMarkup\(person\.phone,person\.name\)/);
  assert.match(emergency, /digits\.length===10\|\|digits\.length===11\)\)digits='55'\+digits/);
});
