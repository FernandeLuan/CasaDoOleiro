import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');

test('planning profile uses skeleton until the selected tab is ready and keeps one WhatsApp action', () => {
  const planning = read('../js/admin/planning-page.js');
  assert.match(planning, /state\.managerPlanningBody='';\s*if\(!samePerson\)state\.managerPlanningTab=tab;\s*render\(\)/);
  assert.match(planning, /planning-share-bar,.admin-planning-share-bar/);
  assert.match(planning, /loading\?'':planningReviewToolbar\(p\)/);
  assert.match(planning, /!loading&&state\.managerPlanningBody\?adminPlanningShareBar\(p\):''/);
});

test('project loading renders skeleton immediately instead of an empty placeholder', () => {
  const projects = read('../js/admin/projects.js');
  const navigation = read('../js/shared/navigation.js');
  const portal = read('../js/portal/project.js');
  assert.match(projects, /state\.projectLoading=true;state\.projectShowSkeleton=true/);
  assert.doesNotMatch(projects, /projects-loading-placeholder/);
  assert.match(navigation, /state\.projectLoading=true;state\.projectShowSkeleton=true;render\(\)/);
  assert.match(portal, /oleiro-skeleton portal-project-loading-skeleton/);
});

test('projects empty state uses the same compact top spacing as planning', () => {
  const css = read('../css/projects.css');
  assert.match(css, /\.projects-index-page \.project-ui-list\{margin-top:0!important;padding-top:0!important\}/);
});
