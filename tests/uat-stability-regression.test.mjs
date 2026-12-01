import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = path => readFile(new URL(path, import.meta.url), 'utf8');

test('history events persist the authenticated email separately from the display name', async () => {
  const service = await read('../js/services/history-service.js');
  const history = await read('../js/admin/account-history.js');
  const applications = await read('../js/services/application-service.js');
  assert.match(service, /actorEmail:String\(session\?\.email\|\|user\.email\|\|window\.OleiroFirebase\?\.auth\?\.currentUser\?\.email\|\|''\)/);
  assert.match(service, /window\.OleiroFirebase\?\.auth\?\.currentUser\?\.displayName/);
  assert.match(history, /function historyAuthor\(row\)/);
  assert.doesNotMatch(history, /if\(email\)return email/);
  assert.match(applications, /async updateLifecycle/);
  assert.match(applications, /profile_inactivated/);
  assert.match(applications, /profile_reactivated/);
  assert.match(applications, /services\.history\.appendToBatch\(batch,context,id,eventType/);
});

test('volunteer release modal uses the same card-only layout and opens once per new release after login', async () => {
  const portal = await read('../js/portal/release-notes.js');
  const admin = await read('../js/admin/release-notes.js');
  const notes = JSON.parse(await readFile(new URL('../release-notes.json', import.meta.url), 'utf8'));
  assert.match(portal, /const body=\`<div class="release-notes-modal"><div class="release-notes-modal-items">/);
  assert.doesNotMatch(portal, /release-notes-modal-intro/);
  assert.match(admin, /function modalBody\(\)[\s\S]*admin-release-items/);
  assert.match(portal, /state\?\.role!=='volunteer'\|\|!state\?\.currentSession\?\.uid/);
  assert.doesNotMatch(portal, /state\?\.volunteerPage!=='home'\)return/);
  const volunteerRelease = notes.releases.find(item => item.audience?.includes('volunteer'));
  assert.equal(volunteerRelease?.id, '2026-11-27-portal-unified-whats-new-412');
  assert.equal(volunteerRelease?.version, '412');
});

test('volunteer release popup detects the published release on first metadata load and spaces cards consistently', async () => {
  const portal = await read('../js/portal/release-notes.js');
  const css = await read('../css/release-notes.css');
  const notes = JSON.parse(await readFile(new URL('../release-notes.json', import.meta.url), 'utf8'));
  const fallbackId = portal.match(/id:'([^']+)'/)[1];
  assert.notEqual(fallbackId, notes.releases.find(item => item.audience?.includes('volunteer'))?.id);
  assert.match(portal, /if\(previousId!==ANNOUNCEMENT\.id\)\{[\s\S]*pendingReleasePopupId=ANNOUNCEMENT\.id/);
  assert.match(portal, /sessionAnnouncementAttempts<480/);
  assert.match(css, /\.release-notes-modal-items\s*\{[^}]*display:\s*grid;[^}]*gap:\s*8px/s);
});

test('WhatsApp sharing is disabled without active sessions and does not open a blank tab', async () => {
  const planning = await read('../js/portal/planejamento.js');
  assert.match(planning, /const hasActive=activeCandidateSessions\(\)\.length>0/);
  assert.match(planning, /disabled aria-disabled="true"/);
  assert.match(planning, /OleiroPlanningShare\?\.openWhatsApp/);
  assert.match(planning, /reservePopup\?\.\(\)/);
  assert.doesNotMatch(planning, /window\.location\.assign\(url\)/);
  assert.doesNotMatch(planning, /window\.open\(url/);
});

test('inactive volunteer account details stop loading access records and show a skeleton for pending reads', async () => {
  const details = await read('../js/admin/candidate-detail-data.js');
  assert.match(details, /oleiro-skeleton/);
  assert.match(details, /p\.inactive===true\|\|p\.active===false\|\|p\.status==='rejected'/);
  assert.match(details, /finally\{state\.adminAccountReadAt\[key\]=Date\.now\(\)\}/);
  assert.match(details, /Acesso inativo/);
});

test('admin version panel shows version metadata and changes inline', async () => {
  const release = await read('../js/admin/release-notes.js');
  assert.match(release, /O que mudou nesta versão/);
  assert.match(release, /admin-release-version-whatsnew/);
  assert.match(release, /Publicado em:/);
  assert.match(release, /Commit:/);
  assert.match(release, /if\(state\?\.managerPage==='home'\)\{maybeAnnounce\(\)/);
  assert.match(release, /if\(popupOpened\|\|popupScheduled\|\|!loaded\|\|!latest[\s\S]*\|\|seen\(\)\)return/);
  assert.ok(release.includes("const demoProject=String(window.OLEIRO_FIREBASE_CONFIG?.projectId||'').startsWith('demo-')"));
  assert.match(release, /const automatedBrowser=typeof navigator!=='undefined'&&navigator\.webdriver===true/);
  const notes = JSON.parse(await read('../release-notes.json'));
  const adminRelease = notes.releases.find(item => item.audience?.includes('admin'));
  const volunteerRelease = notes.releases.find(item => item.audience?.includes('volunteer'));
  assert.equal(adminRelease?.version, '413');
  assert.match(release, /latest=releases\.find\(release=>audienceOf\(release\)\.includes\('admin'\)\)\|\|null/);
  assert.ok(volunteerRelease);
  assert.equal(volunteerRelease?.version, '412');
});

test('project read permissions remain scoped to active users and their own project IDs', async () => {
  const rules = await read('../firestore.rules');
  assert.match(rules, /match \/legacy_projects\/\{projectId\}/);
  assert.match(rules, /allow get: if isAdmin\(\)/);
  assert.match(rules, /projectId\.matches\('\.\*__' \+ request\.auth\.uid\)/);
  assert.match(rules, /allow list: if isAdmin\(\)[\s\S]*isCoordinator\(\) && managerHasUnit\(resource\.data\.unitId\)/);
  assert.match(rules, /allow delete: if false/);
});


test('profile activation and inactivation persist actor history atomically',async()=>{
  const lifecycle=await read('../js/services/application-service.js');
  const reactivation=await read('../js/services/candidate-reactivation-service.js');
  const history=await read('../js/services/history-service.js');
  const admin=await read('../js/admin/candidate-lifecycle.js');
  assert.match(lifecycle,/services\.history\.appendToBatch\(batch,context,id,eventType/);
  assert.match(lifecycle,/await batch\.commit\(\)/);
  assert.doesNotMatch(lifecycle,/A alteração foi salva, mas o histórico não pôde ser registrado/);
  assert.match(reactivation,/appendToBatch\(batch,context,applicationId,'profile_reactivated'/);
  assert.match(history,/actorEmail:String\(session\?\.email\|\|user\.email\|\|window\.OleiroFirebase\?\.auth\?\.currentUser\?\.email\|\|''\)/);
  assert.match(admin,/participantAccessCache\[String\(p\.id\)\]=Object\.fromEntries/);
  assert.match(admin,/adminAccountReadAt\[String\(p\.id\)\]=Date\.now\(\)/);
  assert.match(admin,/\.\.\.\(previousAccess\[key\]\|\|\{\}\)/,'Lifecycle cache updates must preserve firstPortalAccessAt and other access metadata');
});

test('volunteer planning cannot remain indefinitely in a loading state',async()=>{
  const app=await read('../js/portal/app.js');
  const account=await read('../js/admin/candidate-detail-data.js');
  assert.match(app,/portalPlanningWithDeadline/);
  assert.match(app,/state\.volunteerPlanningFailedFor=applicationId/);
  assert.match(app,/Serviço de planejamento indisponível/);
  assert.match(account,/Promise\.race\(\[window\.OleiroServices\.users\.getByIds\(uids\),timeout\]\)/);
});

test('WhatsApp planning share requires active dated sessions and an active application',async()=>{
  const planning=await read('../js/portal/planejamento.js');
  assert.match(planning,/function portalShareableSession/);
  assert.match(planning,/!String\(row\.activityId\|\|''\)\.trim\(\)/);
  assert.ok(planning.includes('row.date'));
  assert.ok(planning.includes('PORTAL_SHARE_COOLDOWN_MS=60*1000'));
  assert.ok(planning.includes('sessionStorage.setItem'));
  assert.match(planning,/Aguarde um minuto para compartilhar novamente/);
  assert.match(planning,/return application\.status!=='rejected'&&application\.active!==false&&!application\.inactive/);
  assert.match(planning,/const sessions=activeCandidateSessions\(\)/);
  assert.match(planning,/disabled aria-disabled="true"/);
});


test('reactivating a rejected volunteer records the lifecycle event in the same Firestore batch',async()=>{
  const service=await read('../js/services/candidate-reactivation-service.js');
  assert.match(service,/appendToBatch\(batch,context,applicationId,'profile_reactivated'/);
  assert.match(service,/await batch\.commit\(\)/);
});


test('admin WhatsApp sharing accepts valid ISO dates when filtering sessions', async () => {
  const planning = await read('../js/admin/planning-page.js');
  assert.ok(planning.includes("/^\\d{4}-\\d{2}-\\d{2}$/"), 'Date validation must use digit classes, not a literal backslash');
  assert.ok(!planning.includes("/^\\\\d{4}-\\\\d{2}-\\\\d{2}$/"), 'Double-escaped date validation would reject every real date');
});


test('volunteer profile edits are recorded atomically in application history', async () => {
  const profile = await read('../js/admin/candidate-profile-details.js');
  const applicationService = await read('../js/services/application-service.js');
  const history = await read('../js/admin/account-history.js');
  assert.equal((applicationService.match(/appendToBatch\(batch,context,applicationId,'profile_updated'/g)||[]).length, 2);
  assert.equal((profile.match(/invalidateHistoryCache\?\.\(p\.id\)/g)||[]).length, 2);
  assert.match(profile, /applications\.updateParticipantGender/);
  assert.match(profile, /applications\.updateRegistrationLink/);
  assert.match(history, /profile_updated:'Dados do perfil atualizados'/);
  assert.ok(history.includes('fields[m.field]'));
  const emergency = await read('../js/services/volunteer-profile-service.js');
  const emergencyUi = await read('../js/admin/emergency-contact.js');
  assert.match(emergency, /appendToBatch\(batch,context,applicationId,'profile_updated'/);
  assert.match(emergencyUi, /participantIndex:i\+1/);
});


test('admin WhatsApp visibility is verified against all persisted sessions, never a stale sessionCount', async () => {
  const planning = await read('../js/admin/planning-page.js');
  assert.ok(planning.includes('function adminShareableRows(rows)'));
  assert.ok(planning.includes('refreshAdminShareEligibility(p'));
  assert.ok(planning.includes('listSessions({applicationId:id,fresh:true})'));
  assert.ok(planning.includes("wrapAdminShareInvalidation('saveActivity'"));
  assert.ok(!planning.includes('Number(p?.sessionCount||0)>0'));
  assert.ok(planning.includes('eligibility?.valid!==true'));
  assert.ok(planning.includes('button.disabled=status.disabled'));
});


test('Admin share button restores the WhatsApp icon and clears the loading state', async () => {
  const planning = await read('../js/admin/planning-page.js');
  assert.ok(planning.includes("icon.className='fa-brands fa-whatsapp'"));
  assert.ok(planning.includes("button.removeAttribute('aria-busy')"));
  assert.ok(planning.includes("button.classList.toggle('is-complete',status.cooldownActive)"));
});

test('Admin share eligibility bypasses cached planning sessions for a fresh server read', async () => {
  const planning = await read('../js/admin/planning-page.js');
  const service = await read('../js/services/planning-service.js');
  assert.ok(planning.includes('listSessions({applicationId:id,fresh:true})'));
  assert.ok(planning.includes('fresh:true'));
  assert.ok(service.includes('async listSessions({applicationId,from,to,fresh=false}={})'));
  assert.ok(service.includes('?await applicationSessions(context,applicationId,{from,to})'));
  assert.ok(service.includes('getDocsFromServer||firestore.getDocs'));
});

test('Admin lifecycle writes the audit event atomically and invalidates history caches', async () => {
  const application = await read('../js/services/application-service.js');
  assert.ok(application.includes('getDocFromServer||firestore.getDoc'));
  assert.ok(application.includes("services.history.appendToBatch(batch,context,id,eventType"));
  assert.ok(application.includes('window.OleiroUI?.invalidateHistoryCache?.(historyKey)'));
});

test('Authentication startup bounds Firebase and Firestore waits and exposes a retry state', async () => {
  const auth = await read('../js/services/auth-service.js');
  const guard = await read('../js/services/auth-guard.js');
  const login = await read('../js/login.js');
  assert.ok(auth.includes('AUTH_READ_TIMEOUT_MS=12000'));
  assert.ok(auth.includes('withAuthDeadline(()=>window.OleiroFirebase.ready'));
  assert.ok(auth.includes('withAuthDeadline(()=>auth.signInWithEmailAndPassword(context.auth,email,password)'));
  assert.ok(auth.includes('A autenticação da conta'));
  assert.ok(auth.includes('A validação do vínculo de voluntariado'));
  assert.ok(auth.includes('withAuthDeadline(()=>firestore.getDoc(firestore.doc(context.db,\'users\',user.uid))'));
  assert.ok(auth.includes('oleiro/timeout'));
  assert.ok(guard.includes("error?.code==='oleiro/timeout'"));
  const history = await read('../js/admin/account-history.js');
  assert.ok(history.includes('button.onclick=()=>openHistory(id)'),'History tab must own a direct click handler');
  assert.ok(history.includes("button.dataset.r71DirectHandler==='1'"),'History delegated handler must not double invoke direct binding');
  assert.ok(login.includes("error?.code==='oleiro/timeout'"));
});

test('Admin history uses the compatible Firestore reader and surfaces query failures', async () => {
  const history = await read('../js/services/history-service.js');
  assert.ok(history.includes('snapshot=await firestore.getDocs(query)'));
  assert.ok(history.includes('Compatibility fallback'),'History reader must preserve compatibility when ordered Firestore reads fail');
  assert.ok(history.includes('Falha ao consultar o histórico persistido da candidatura'));
  assert.ok(history.includes('fallback:true'),'History must keep a compatibility fallback when the ordered query fails');
});


test('volunteer and emergency WhatsApp icons use normalized international numbers',async()=>{
  const profile=await read('../js/admin/candidate-profile-details.js');
  const emergency=await read('../js/admin/emergency-contact.js');
  assert.ok(profile.includes("raw.replace(/\\D/g,'').replace(/^00/,'')"));
  assert.ok(profile.includes('account-whatsapp-icon-r74'));
  assert.ok(profile.includes("return {digits:'55'+digits,display:raw}"));
  assert.ok(profile.includes("'https://wa.me/'+phone.digits"));
  assert.ok(profile.includes('ensureParticipantWhatsapp(row,phones[index]||\'\')'));
  assert.ok(emergency.includes('https://wa.me/'));
  assert.ok(emergency.includes('account-whatsapp-icon-r74'));
});

test('desktop admin shell keeps native vertical page scrolling enabled',async()=>{
  const shell=await read('../js/admin/admin-shell.js');
  assert.ok(shell.includes('overflow-y:auto!important'));
  assert.ok(shell.includes('overflow-y:visible!important'));
  assert.ok(shell.includes('touch-action:pan-y!important'));
});

test('page navigation uses smooth transitions and respects reduced motion',async()=>{
  const navigation=await read('../js/shared/navigation.js');
  assert.ok(navigation.includes('document.startViewTransition'));
  assert.ok(navigation.includes('260ms cubic-bezier(.2,.7,.2,1)'));
  assert.ok(navigation.includes('oleiro-page-leave'));
  assert.ok(navigation.includes('window.setTimeout(()=>next.classList.remove'));
  assert.ok(navigation.includes('transitionContentRoot'));
  assert.ok(navigation.includes('prefers-reduced-motion:reduce'));
  assert.ok(navigation.includes('renderWithPageTransition()'));
});

test('admin sidebar exposes the complete settings center',async()=>{
  const navigation=await read('../js/admin/admin-navigation.js');
  const settings=await read('../js/admin/admin-settings-center.js');
  assert.ok(navigation.includes("sidebarButton(false,'fa-gear','Configurações','openMyAccount()')"));
  assert.ok(settings.includes("['fa-building','Unidades'"));
  assert.ok(settings.includes("['fa-sliders','Sistema'"));
});

test('Admin Projects uses the Planning empty-state frame and skeleton loading',async()=>{
  const projects=await read('../js/admin/projects.js');
  const styles=await read('../css/projects.css');
  const adminHtml=await read('../admin/index.html');
  assert.ok(projects.includes('oleiro-skeleton-grid'));
  assert.ok(projects.includes('planning-board-empty project-ui-empty'));
  assert.ok(projects.includes('state.projectLoaded=true'));
  assert.ok(styles.includes('.project-ui-empty{width:100%;min-height:188px!important'));
  assert.ok(styles.includes('.legacy-admin-page-clean{max-width:1180px}'));
  assert.ok(adminHtml.includes('projects-heading-size-2'));
  assert.ok(adminHtml.includes('projects-desktop-toolbar-1'));
});


test('Admin refinements include inactive volunteers, consistent empty states and immediate project skeletons',async()=>{
  const planning=await read('../js/admin/planning-page.js');
  const board=await read('../js/admin/planning-board.js');
  const mobileFilters=await read('../js/admin/planning-mobile-filters.js');
  const projects=await read('../js/admin/projects.js');
  const boardCss=await read('../css/planning-board.css');
  assert.ok(planning.includes("function adminPlanningShareAllowed(p){return !!p&&p.status!=='rejected'}"));
  assert.ok(planning.includes('window.adminPlanningShareBar=adminPlanningShareBar'));
  assert.ok(!planning.includes('Adicione uma atividade válida ao planejamento para habilitar o compartilhamento.'));
  assert.ok(!board.includes("p.status==='rejected'||p.inactive"));
  assert.ok(board.includes('state.planningBoardShowSkeleton'));
  assert.ok(board.includes('},220)'));
  assert.ok(!mobileFilters.includes("String(state.planningBoardView||'day')!=='day'"));
  assert.ok(!mobileFilters.includes("person?.status==='rejected'||person?.inactive"));
  assert.ok(projects.includes('state.projectLoading=true;state.projectShowSkeleton=true'));
  assert.ok(!projects.includes('projects-loading-placeholder'));
  assert.ok(boardCss.includes('.planning-board-empty,.project-ui-empty'));
});

test('Admin account risk actions include separate deletion and lifecycle controls',async()=>{
  const details=await read('../js/admin/candidate-detail-data.js');
  assert.ok(details.includes('requestDeleteVolunteerApplication'));
  assert.ok(details.includes('${accountLifecycle(p)}'));
  assert.ok(details.includes('Inativar usuário'));
  assert.ok(details.includes('Reativar usuário'));
  assert.ok(details.includes('requestInactivateVolunteerAccess'));
  assert.ok(details.includes('reactivateVolunteerAccess'));
  assert.ok(details.includes('O status da candidatura e o planejamento serão preservados.'));
});

test('version metadata announces new builds and describes release contents',async()=>{
  const portal=await read('../js/portal/release-notes.js');
  const admin=await read('../js/admin/release-notes.js');
  const account=await read('../js/admin/account-settings.js');
  const home=await read('../js/portal/home.js');
  assert.ok(portal.includes('checkForNewBuild'));
  assert.ok(admin.includes('checkForNewBuild'));
  assert.ok(admin.includes('admin-release-items'),'Admin release modal must present the upcoming changes as cards');
  assert.ok(account.includes('max-height:min(86vh,760px)'));
  assert.ok(!home.includes('>Ver agenda</button>'));
});


test('profile modal history is isolated from the planning-page history and has no account lifecycle actions', async () => {
  const accountHistory = await read('../js/admin/account-history.js');
  const modalHistory = await read('../js/admin/history.js');
  assert.ok(!accountHistory.includes('const baseOpenPerson=typeof window.openPerson'));
  assert.ok(!accountHistory.includes('person-history-tabs'));
  assert.ok(!accountHistory.includes('candidateHistoryLifecycleActions'));
  assert.ok(accountHistory.includes('.planning-detail-page .planning-profile-tabs button'));
  assert.ok(modalHistory.includes('window.openPerson=openPerson'));
});

test('volunteer preparation deadline uses calendar days and is displayed below the name', async () => {
  const lifecycle = await read('../js/admin/candidate-lifecycle.js');
  const inline = await read('../js/admin/volunteer-status-inline.js');
  assert.ok(lifecycle.includes('today.setHours(0,0,0,0)'));
  assert.ok(lifecycle.includes('deadlineDay.setHours(0,0,0,0)'));
  assert.ok(lifecycle.includes('Math.round((deadlineDay.getTime()-today.getTime())/86400000)'));
  assert.ok(inline.includes('<div class="volunteer-deadline-line">'));
  assert.ok(inline.includes('<div class="volunteer-name-status"><h3>'));
});

test('occupancy month navigation is bounded to November 2026 through November 2027', async () => {
  const occupancy = await read('../js/admin/occupancy-page.js');
  assert.ok(occupancy.includes("OCCUPANCY_MIN_MONTH='2026-11'"));
  assert.ok(occupancy.includes("OCCUPANCY_MAX_MONTH='2027-11'"));
  assert.ok(occupancy.includes('next<OCCUPANCY_MIN_MONTH||next>OCCUPANCY_MAX_MONTH'));
});

test('planning filter dot only reflects explicitly selected filters', async () => {
  const filters = await read('../js/admin/planning-mobile-filters.js');
  const board = await read('../js/admin/planning-board.js');
  assert.ok(filters.includes('planningBoardDateFilterActive===true'));
  assert.ok(board.includes('state.planningBoardDateFilterActive=true'));
  assert.ok(board.includes('state.planningBoardDateFilterActive=false'));
});

test('volunteer release details show the actual deployment timestamp and keep the menu minimal', async () => {
  const portal = await read('../js/portal/release-notes.js');
  assert.ok(portal.includes('releaseMeta?.publishedAt||ANNOUNCEMENT.publishedAt'));
  assert.ok(portal.includes('hasTime='));
  assert.ok(portal.includes("hour:'2-digit'"));
  assert.ok(!portal.includes('Última atualização:</strong>'));
});


test('successful logins record lastLoginAt for volunteers and managers and expose it in admin views', async () => {
  const auth = await read('../js/services/auth-service.js');
  const rules = await read('../firestore.rules');
  const account = await read('../js/admin/candidate-detail-data.js');
  const access = await read('../js/admin/access-management.js');
  const admins = await read('../js/admin/admin-settings-center.js');
  assert.match(auth, /async function recordSuccessfulLogin\([\s\S]*lastLoginAt:firestore\.serverTimestamp\(\)/);
  assert.match(auth, /markFirstPortalAccess\(context,user,access\)/);
  assert.match(auth, /recordSuccessfulLogin\(context,user,access\)/);
  assert.match(auth, /iosSafari[\s\S]*auth\.setPersistence\(context\.auth,auth\.browserLocalPersistence\)[\s\S]*auth\.signInWithRedirect\(context\.auth,provider\)/);
  assert.match(rules, /function participantMarksLastLogin\(uid\)[\s\S]*'lastLoginAt'[\s\S]*request\.time/);
  assert.match(rules, /participantMarksLastLogin\(uid\)/);
  assert.match(account, /Último acesso:/);
  assert.doesNotMatch(account, /Primeiro acesso realizado/);
  assert.match(access, /Último acesso:/);
  assert.match(admins, /date\.toLocaleString\('pt-BR'/);
});


test('Account tab links volunteer and emergency phones to WhatsApp using normalized Brazilian numbers', async () => {
  const volunteer = await read('../js/admin/candidate-profile-details.js');
  const emergency = await read('../js/admin/emergency-contact.js');
  assert.match(volunteer, /function whatsappPhone\(value\)/);
  assert.match(volunteer, /digits\.length===10\|\|digits\.length===11\)return \{digits:'55'\+digits/);
  assert.match(volunteer, /ensureParticipantWhatsapp\(row,phones\[index\]\|\|''\)/);
  assert.match(volunteer, /line\.appendChild\(link\)/);
  assert.match(volunteer, /'https:\/\/wa\.me\/'\+phone\.digits/);
  assert.match(emergency, /phone\.replace\(\/\\D\/g,''\)/);
  assert.match(emergency, /\?\s*'55'\+rawDigits:rawDigits/);
  assert.match(emergency, /https:\/\/wa\.me\/\$\{digits\}/);
  assert.match(emergency, /account-whatsapp-icon-r74/);
});
