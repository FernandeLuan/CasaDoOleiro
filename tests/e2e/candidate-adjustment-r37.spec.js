// Round 37 focused regression for candidate adjustments with new draft activities.
import {test,expect} from '@playwright/test';
import {seedEmulators} from './seed.mjs';

const firebaseConfig={apiKey:'demo-api-key',authDomain:'demo-casadooleiro.firebaseapp.com',projectId:'demo-casadooleiro',appId:'1:123:web:e2e'};
async function prepare(page){
  await page.addInitScript(()=>localStorage.setItem('oleiro-language','pt'));
  await page.route('**/js/firebase/firebase-config.js*',route=>route.fulfill({status:200,contentType:'application/javascript',body:`window.OLEIRO_FIREBASE_CONFIG=${JSON.stringify(firebaseConfig)};`}));
}
async function login(page,email,password,target){
  await prepare(page);await page.goto('/?emulator=1');
  await page.waitForFunction(async()=>{try{const context=await window.OleiroFirebase?.ready;return !!context?.configured&&typeof window.OleiroAuth?.signIn==='function'}catch{return false}},undefined,{timeout:30_000});
  await (async()=>{const toggle=page.locator('#emailLoginToggle');const form=page.locator('#emailLoginForm');if(await toggle.isVisible()&&!(await form.isVisible()))await toggle.click();await expect(form).toBeVisible()})();await page.locator('#email').fill(email);await page.locator('#password').fill(password);await page.locator('#loginButton').click();await expect(page).toHaveURL(new RegExp(`/${target}/`),{timeout:30_000});await page.waitForFunction(targetName=>typeof window.render==='function'&&(targetName==='portal'?typeof window.navigateVolunteer==='function':targetName==='admin'?typeof window.navigateManager==='function':true),target,{timeout:20_000});await expect(page.getByRole('navigation').getByRole('button',{name:/Planejamento/})).toBeVisible({timeout:30_000});
}
async function waitForPortalNavigation(page){await expect(page.getByRole('navigation').getByRole('button',{name:/Planejamento/})).toBeVisible({timeout:30_000});const dismiss=page.getByRole('button',{name:'Agora não',exact:true});if(await dismiss.isVisible().catch(()=>false))await dismiss.press('Enter')}
async function relogin(page,email,password,target){await page.evaluate(()=>window.OleiroAuth?.signOut?.());await login(page,email,password,target)}
const navAction=(page,label)=>page.getByRole('navigation').getByRole('button',{name:new RegExp(`^.{0,3}${label}$`)});
async function openVolunteerByStatus(page,status,name){
  const list=page.locator('#candidateList');await navAction(page,'Voluntariado').click();
  try{await expect(list).toBeVisible({timeout:10_000})}catch{await navAction(page,'Voluntariado').click();await expect(list).toBeVisible({timeout:20_000})}
  await page.locator('#app').getByRole('button',{name:/Filtros/}).click();await page.locator('#candidateStatusFilter').selectOption(status);await page.locator('#modalRoot').getByRole('button',{name:/Aplicar$/}).click();await expect(list.getByText(/Carregando voluntários/)).toHaveCount(0,{timeout:20_000});
  const item=list.locator('.list-item.clickable').filter({hasText:name}).first();await expect(item).toBeVisible({timeout:20_000});await item.click();const detail=page.locator('#app');await expect(detail.locator('.person-refactor-tabs button.active')).toContainText('Planejamento',{timeout:20_000});return detail;
}
async function ensureDayVisible(day){await expect(day).toBeVisible({timeout:20_000})}

async function addActivity(page,date,name,period){
  const day=page.locator(`#vday-${date}`);await expect(day).toBeVisible({timeout:20_000});await day.getByRole('button',{name:/Adicionar atividade/}).click();
  await page.locator('#actName').fill(name);await page.locator('#actPeriod').selectOption(period);await page.locator('#modalRoot').getByRole('button',{name:/Adicionar atividade/}).click();
  await expect(page.locator('.activity-card').filter({hasText:name})).toBeVisible({timeout:20_000});
}

test.beforeEach(async()=>{await seedEmulators()});

test('analysis remains editable; requested adjustment can add new drafts and resubmit them together',async({page})=>{
  test.setTimeout(60_000);
  await login(page,'voluntario@oleiro.test','Volunteer123!','portal');await navAction(page,'Planejamento').click();

  // Build a second pre-existing activity so the adjustment can prove that unrelated old
  // activities remain locked after the Admin asks for one session-specific change.
  await addActivity(page,'2026-09-16','Atividade antiga E2E','Manhã');
  await page.getByRole('button',{name:/Enviar planejamento/}).click();
  await expect.poll(()=>page.evaluate(()=>state.currentApplication?.status),{timeout:20_000}).toBe('analysis');
  await expect(page.getByRole('button',{name:/Adicionar atividade/}).first()).toBeVisible();
  await expect(page.locator('.activity-card .activity-actions').first()).toBeVisible();

  await relogin(page,'admin@oleiro.test','Admin123!','admin');const modal=await openVolunteerByStatus(page,'analysis','Voluntário E2E');
  const day=modal.locator('.planning-person-day[data-plan-date="2026-09-15"]');await ensureDayVisible(day);const card=day.locator('.admin-portal-activity-card').filter({hasText:'Oficina candidato E2E'});await expect(card).toBeVisible();
  await card.locator('.planning-activity-trigger').click();await card.getByRole('button',{name:/Pedir ajuste$/}).click();await page.locator('#r31SessionAdjustNote').fill('Trocar o período desta atividade.');await page.locator('#r31SessionAdjustSave').click();
  // The click does not await the async onclick handler. Wait until it has completed successfully
  // (the confirmation button disappears only after the batch write resolves) before navigating.
  await expect(page.locator('#r31SessionAdjustSave')).toHaveCount(0,{timeout:20_000});
  await expect.poll(()=>page.evaluate(async()=>{
    const context=await window.OleiroServices.firebase(),{firestore}=context.modules;
    const read=firestore.getDocFromServer||firestore.getDoc;
    const [app,session]=await Promise.all([
      read(firestore.doc(context.db,'applications','e2e-application')),
      read(firestore.doc(context.db,'activity_sessions','e2e-candidate-session'))
    ]);
    return {
      applicationStatus:app.exists()?app.data()?.status||null:null,
      sessionAdjustment:session.exists()?session.data()?.adminAdjustmentStatus||null:null
    };
  }),{timeout:20_000}).toEqual({applicationStatus:'adjustments',sessionAdjustment:'requested'});

  await relogin(page,'voluntario@oleiro.test','Volunteer123!','portal');
  await expect.poll(()=>page.evaluate(async()=>{
    const context=await window.OleiroServices.firebase(),{firestore}=context.modules;
    const read=firestore.getDocFromServer||firestore.getDoc;
    const [app,session]=await Promise.all([
      read(firestore.doc(context.db,'applications','e2e-application')),
      read(firestore.doc(context.db,'activity_sessions','e2e-candidate-session'))
    ]);
    const clientSession=(state.sessions||[]).find(row=>String(row.id)==='e2e-candidate-session');
    return {
      applicationStatus:state.currentApplication?.status||null,
      planStatus:state.volunteerPlanStatus||null,
      planningLoadedFor:state.volunteerPlanningLoadedFor||null,
      sessionAdjustment:clientSession?.adminAdjustmentStatus||null,
      serverApplicationStatus:app.exists()?app.data()?.status||null:null,
      serverSessionAdjustment:session.exists()?session.data()?.adminAdjustmentStatus||null:null
    };
  }),{timeout:20_000}).toEqual({
    applicationStatus:'adjustments',
    planStatus:'adjustments',
    planningLoadedFor:'e2e-application',
    sessionAdjustment:'requested',
    serverApplicationStatus:'adjustments',
    serverSessionAdjustment:'requested'
  });
  await navAction(page,'Planejamento').click();
  await expect(page.getByRole('button',{name:/Adicionar atividade/}).first()).toBeVisible({timeout:20_000});
  const requested=page.locator('.activity-card').filter({hasText:'Oficina candidato E2E'});await expect(requested.getByRole('button',{name:/Ajustar atividade/})).toBeVisible();await expect(requested.getByRole('button',{name:/Excluir/})).toHaveCount(0);
  const unrelated=page.locator('.activity-card').filter({hasText:'Atividade antiga E2E'});await expect(unrelated).toBeVisible();await expect(unrelated.locator('.activity-actions')).toHaveCount(0);

  await addActivity(page,'2026-09-17','Nova no reajuste E2E','Tarde');
  let fresh=page.locator('.activity-card').filter({hasText:'Nova no reajuste E2E'});await expect(fresh).toContainText('Nova atividade');await expect(fresh.locator('.activity-actions')).toBeVisible();await expect(fresh.getByRole('button',{name:/Editar/})).toBeVisible();await expect(fresh.getByRole('button',{name:/Excluir/})).toBeVisible();

  // Reload proves that the draft remains recognized from persisted timestamps, not only
  // from temporary in-memory state.
  await page.reload({waitUntil:'domcontentloaded'});await expect(page).toHaveURL(/\\/portal\\//,{timeout:30_000});await waitForPortalNavigation(page);await page.waitForFunction(()=>state.role==='volunteer'&&state.currentApplication?.id&&state.volunteerPlanningLoadedFor===String(state.currentApplication.id),undefined,{timeout:30_000});
  // Safari/WebKit can restore the authenticated portal before the planning collection is
  // refreshed. Force a server read so this assertion checks persisted data, not partial UI state.
  await page.evaluate(async()=>{await hydrateVolunteerPlanning(state.currentApplication,{force:true});render()});
  await expect.poll(()=>page.evaluate(()=>state.sessions.some(row=>row.activityName==='Nova no reajuste E2E')),{timeout:20_000}).toBe(true);
  await navAction(page,'Planejamento').click();
  fresh=page.locator('.activity-card').filter({hasText:'Nova no reajuste E2E'});await expect(fresh).toContainText('Nova atividade',{timeout:20_000});await expect(fresh.getByRole('button',{name:/Editar/})).toBeVisible();await expect(page.locator('.activity-card').filter({hasText:'Atividade antiga E2E'}).locator('.activity-actions')).toHaveCount(0);

  await page.locator('.activity-card').filter({hasText:'Oficina candidato E2E'}).getByRole('button',{name:/Ajustar atividade/}).click();await page.locator('#r31ActPeriod').selectOption('Noite');await page.locator('#r31VolunteerAdjustSave').click();
  await page.getByRole('button',{name:/Reenviar planejamento/}).click();
  await expect.poll(()=>page.evaluate(()=>state.currentApplication?.status),{timeout:20_000}).toBe('analysis');
  await expect(page.getByRole('button',{name:/Adicionar atividade/}).first()).toBeVisible();await expect(page.locator('.activity-card').filter({hasText:'Nova no reajuste E2E'}).locator('.activity-actions')).toBeVisible();
  await expect.poll(()=>page.evaluate(async()=>{const rows=await window.OleiroServices.planning.listSessions({applicationId:'e2e-application'});return rows.some(row=>row.activityName==='Nova no reajuste E2E'&&row.status==='proposed')}),{timeout:20_000}).toBe(true);
});

test('new volunteer form preserves native text selection and paste gestures on iOS and desktop',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  test.setTimeout(90_000);
  await login(page,'admin@oleiro.test','Admin123!','admin');
  const volunteerNav=page.getByRole('button',{name:/Voluntariado/}).first();
  await expect(volunteerNav).toBeVisible({timeout:30_000});
  await volunteerNav.click();
  const add=page.getByRole('button',{name:'Novo candidato'});
  await expect(add).toBeVisible({timeout:20_000});
  await add.click();
  const name=page.locator('#ncName1');
  await expect(name).toBeVisible();
  const style=await name.evaluate(el=>{
    const css=getComputedStyle(el);
    return {touchAction:css.touchAction,userSelect:css.userSelect,webkitUserSelect:css.webkitUserSelect,webkitTouchCallout:css.webkitTouchCallout||'default'};
  });
  expect(style).toEqual({touchAction:'auto',userSelect:'text',webkitUserSelect:'text',webkitTouchCallout:'default'});
  const paste=await name.evaluate(el=>{
    const data=new DataTransfer();data.setData('text/plain','Texto de teste colado');
    const event=new ClipboardEvent('paste',{bubbles:true,cancelable:true,clipboardData:data});
    const allowed=el.dispatchEvent(event);
    return {allowed,defaultPrevented:event.defaultPrevented};
  });
  expect(paste).toEqual({allowed:true,defaultPrevented:false});
});

test('volunteer account offers System Light and Dark appearance and persists the selection',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  test.setTimeout(90_000);
  await login(page,'voluntario@oleiro.test','Volunteer123!','portal');
  await page.waitForFunction(()=>state.role==='volunteer'&&state.currentApplication?.id&&state.projectLoading===false&&state.volunteerPlanningLoadedFor===String(state.currentApplication.id),undefined,{timeout:30_000});
  await page.getByRole('button',{name:/Conta/}).first().click();
  await expect(page.locator('#app .volunteer-profile-page')).toBeVisible({timeout:20_000});
  await expect(page.getByRole('button',{name:/Sistema/})).toBeVisible({timeout:20_000});
  const system=page.getByRole('button',{name:/Sistema/});
  await expect(system).toBeVisible();
  await expect(page.getByRole('button',{name:/Claro/})).toBeVisible();
  await expect(page.getByRole('button',{name:/Escuro/})).toBeVisible();
  await page.getByRole('button',{name:/Claro/}).scrollIntoViewIfNeeded();
  await page.getByRole('button',{name:/Claro/}).click({force:true});
  await expect.poll(()=>page.evaluate(()=>localStorage.getItem('oleiro-theme'))).toBe('light');
  await expect(page.locator('html')).toHaveAttribute('data-theme-preference','light');
  await page.getByRole('button',{name:/Sistema/}).click({force:true});
  await expect.poll(()=>page.evaluate(()=>localStorage.getItem('oleiro-theme'))).toBe('system');
  await expect(page.locator('html')).toHaveAttribute('data-theme-preference','system');
});
