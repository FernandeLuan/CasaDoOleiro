import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');

test('planning profile shows a skeleton while the selected tab is loading and retains one share action', () => {
  const planning = read('../js/admin/planning-page.js');
  assert.match(planning, /state\.managerPlanningBody='';\s*if\(!samePerson\)state\.managerPlanningTab=tab;\s*render\(\)/);
  assert.match(planning, /planning-share-bar,.admin-planning-share-bar/);
  assert.match(planning, /loading\?'':planningReviewToolbar\(p\)/);
  assert.match(planning, /!loading&&state\.managerPlanningBody\?adminPlanningShareBar\(p\):''/);
});

test('admin and volunteer project views show reusable skeletons during loading', () => {
  const projects = read('../js/admin/projects.js');
  const navigation = read('../js/shared/navigation.js');
  const portal = read('../js/portal/project.js');
  assert.match(projects, /projectSkeletonTimer=setTimeout/);
  assert.doesNotMatch(projects, /projects-loading-placeholder/);
  assert.match(navigation, /state\.projectShowSkeleton=false/);\n  assert.match(navigation, /setTimeout\(\(\)=>\{if\(state\.volunteerPage==='project'&&state\.projectLoading\)/);
  assert.match(portal, /oleiro-skeleton portal-project-loading-skeleton/);
});

test('projects empty state aligns with planning spacing', () => {
  const css = read('../css/projects.css');
  assert.match(css, /\.projects-index-page \.project-ui-list\{margin-top:0!important;padding-top:0!important\}/);
});
