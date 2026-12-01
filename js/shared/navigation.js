/* Navegação compartilhada: troca de tela usa estado em memória e atualiza dados em segundo plano. */
function scrollPageTop(){
  const reset=()=>{window.scrollTo({top:0,left:0,behavior:'auto'});document.documentElement.scrollTop=0;document.body.scrollTop=0;const page=document.querySelector('.page');if(page){page.scrollTop=0;page.scrollLeft=0;typeof page.scrollTo==='function'&&page.scrollTo({top:0,left:0,behavior:'auto'})}};
  reset();
}
function transitionContentRoot(){
  return document.querySelector('.admin-content-r62 > main.page, #app main.page, #app .page')||document.getElementById('app');
}
function renderWithPageTransition(){
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches===true;
  if(reduced){render();return}
  if(typeof document.startViewTransition==='function'){
    try{document.startViewTransition(()=>render());return}catch(error){console.warn('Transição de tela indisponível; usando fallback.',error)}
  }
  const previous=transitionContentRoot();
  if(!previous){render();return}
  previous.classList.remove('oleiro-page-enter','oleiro-page-leave');
  previous.classList.add('oleiro-page-leave');
  window.setTimeout(()=>{
    render();
    const next=transitionContentRoot();
    if(!next)return;
    next.classList.remove('oleiro-page-leave','oleiro-page-enter');
    void next.offsetWidth;
    next.classList.add('oleiro-page-enter');
    window.setTimeout(()=>next.classList.remove('oleiro-page-enter'),460);
  },140);
}
function installPageTransitionStyles(){
  if(document.getElementById('oleiroPageTransitionStyles'))return;
  const style=document.createElement('style');style.id='oleiroPageTransitionStyles';
  style.textContent=`
    /* Transição global: neutra, sem deslocamentos laterais ou verticais. */
    .oleiro-page-leave{opacity:0!important;transform:scale(.995);transition:opacity 120ms ease,transform 120ms ease;pointer-events:none}
    @keyframes oleiroPageEnter{from{opacity:0;transform:scale(.995)}to{opacity:1;transform:scale(1)}}
    .oleiro-page-enter{animation:oleiroPageEnter 260ms cubic-bezier(.2,.7,.2,1) both}
    ::view-transition-group(root){animation-duration:260ms}
    ::view-transition-old(root){animation:oleiroPageOut 120ms ease both}
    ::view-transition-new(root){animation:oleiroPageIn 260ms cubic-bezier(.2,.7,.2,1) both}
    @keyframes oleiroPageOut{to{opacity:0;transform:scale(.995)}}
    @keyframes oleiroPageIn{from{opacity:0;transform:scale(.995)}to{opacity:1;transform:scale(1)}}
    @media(prefers-reduced-motion:reduce){.oleiro-page-leave,.oleiro-page-enter,::view-transition-group(root),::view-transition-old(root),::view-transition-new(root){animation:none!important;transition:none!important;transform:none!important}}
  `;
  document.head.appendChild(style);
}
installPageTransitionStyles();
function afterNavigation(){if(typeof closeOccupancyDayPopup==='function')closeOccupancyDayPopup();try{document.activeElement?.blur?.()}catch{}scrollPageTop()}
async function goHome(){
  if((state.role==='manager'&&state.managerPage==='home')||(state.role==='volunteer'&&state.volunteerPage==='home'))return;
  if(state.role==='manager')state.managerPage='home';else if(state.role==='volunteer')state.volunteerPage='home';renderWithPageTransition();afterNavigation();
  if(state.role==='manager'){
    if(typeof hydrateManagerSchedule==='function')hydrateManagerSchedule(_oleiroToday,_oleiroToday,{force:false}).then(()=>{if(state.managerPage==='home')render()}).catch(console.error);
    if(typeof hydrateManagerDashboardData==='function')hydrateManagerDashboardData({force:false}).catch(console.error);
    if(typeof window.hydrateManagerHomeOccupancy==='function')window.hydrateManagerHomeOccupancy({force:false}).catch(console.error);
  }
}
function navigateManager(page){
  page=String(page||'home');
  if(String(state.managerPage||'home')===page)return;
  if(page==='home'&&typeof restoreManagerBrowserCache==='function'){
    const restored=restoreManagerBrowserCache();
    state.managerTodayLoading=!restored.schedule;
    state.managerDashboardLoading=!restored.dashboard;
  }
  state.managerPage=page;
  if(page==='agenda'){
    if(!state.agendaFrom||!state.agendaTo){state.agendaFrom=_oleiroToday;state.agendaTo=_oleiroToday;state.agendaAnchor=_oleiroToday;state.selectedDate=_oleiroToday;}
  }
  renderWithPageTransition();afterNavigation();
  if(page==='volunteer'&&typeof refreshManagerApplications==='function')refreshManagerApplications().catch(error=>console.error('Não foi possível atualizar os voluntários:',error));
  if(page==='projects'&&window.OleiroProjects?.loadAll){state.projectLoading=true;state.projectShowSkeleton=false;const skeletonTimer=setTimeout(()=>{if(state.managerPage==='projects'&&state.projectLoading){state.projectShowSkeleton=true;render()}},220);render();window.OleiroProjects.loadAll({force:true}).then(()=>{clearTimeout(skeletonTimer);state.projectLoading=false;state.projectShowSkeleton=false;if(state.managerPage==='projects')render()}).catch(error=>{clearTimeout(skeletonTimer);state.projectLoading=false;state.projectShowSkeleton=false;console.error('Não foi possível carregar os projetos:',error);if(state.managerPage==='projects')render();showToast(error?.message||'Não foi possível carregar os projetos.')})}
  if(page==='groups'&&typeof ensureManagerGroups==='function'&&!state.groupsLoaded)ensureManagerGroups().then(()=>{if(state.managerPage==='groups')render()}).catch(error=>{console.error(error);showToast('Não foi possível carregar os grupos.')});
  if(page==='agenda'&&typeof hydrateManagerSchedule==='function')hydrateManagerSchedule(state.agendaFrom,state.agendaTo,{force:true}).then(()=>{if(state.managerPage==='agenda')render()}).catch(error=>{console.error(error);showToast('Não foi possível atualizar a agenda.')});
  if(page==='home'){
    if(typeof hydrateManagerDashboardData==='function')hydrateManagerDashboardData({force:false}).catch(console.error);
    if(typeof hydrateManagerSchedule==='function')hydrateManagerSchedule(_oleiroToday,_oleiroToday,{force:false}).then(()=>{state.managerTodayLoading=false;if(state.managerPage==='home')render()}).catch(error=>{state.managerTodayLoading=false;console.error(error);if(state.managerPage==='home')render()});
    if(typeof window.hydrateManagerHomeOccupancy==='function')window.hydrateManagerHomeOccupancy({force:false}).catch(console.error);
  }
}
function navigateVolunteer(page){page=String(page||'home');if(String(state.volunteerPage||'home')===page)return;state.volunteerPage=page;if(page==='project'&&window.OleiroProjects?.loadOwn){state.projectLoading=true;renderWithPageTransition();afterNavigation();window.OleiroProjects.loadOwn({force:true}).then(()=>{state.projectLoading=false;if(state.volunteerPage==='project')render()}).catch(error=>{state.projectLoading=false;console.error('Não foi possível atualizar o projeto:',error);if(state.volunteerPage==='project')render();showToast(error?.message||'Não foi possível atualizar o projeto.')});return}renderWithPageTransition();afterNavigation()}
function header(){const volunteer=state.role==='volunteer';return `<header class="app-header simplified-header"><div class="brand-row"><div class="brand" role="button" tabindex="0" aria-label="Ir para a tela inicial" onclick="goHome()" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();goHome()}"><div class="brand-mark"><i class="fa-solid fa-seedling"></i></div><div class="brand-copy"><strong>Casa do Oleiro</strong></div></div><div class="header-actions">${volunteer?'<button class="icon-btn" type="button" onclick="navigateVolunteer(\'info\')" aria-label="Informações da Casa" title="Informações da Casa"><i class="fa-solid fa-circle-info"></i></button>':`<button class="icon-btn language-button" onclick="openLanguageModal()" aria-label="Idioma"><span class="current-language-code">${typeof currentLanguageCode==='function'?currentLanguageCode():'PT'}</span></button><button class="icon-btn" onclick="toggleTheme()" aria-label="Tema"><i class="fa-solid ${state.theme==='dark'?'fa-sun':'fa-moon'}"></i></button>`}</div></div></header>`;}
function managerNav(){const items=[['home','fa-house','Início'],['volunteer','fa-users','Voluntariado'],['agenda','fa-calendar-days','Agenda'],['groups','fa-people-group','Grupos'],['menu','fa-bars','Menu']];return `<nav class="bottom-nav">${items.map(([id,ic,tx])=>`<button class="nav-btn ${state.managerPage===id?'active':''}" onclick="navigateManager('${id}')"><i class="fa-solid ${ic}"></i><span>${tx}</span></button>`).join('')}</nav>`;}
function volunteerNav(){const approved=state.volunteerMode==='approved';const items=approved?[['home','fa-house','Início'],['agenda','fa-calendar-check','Agenda'],['project','fa-seedling','Projeto'],['profile','fa-user','Conta']]:[['home','fa-house','Início'],['plan','fa-calendar-plus','Planejamento'],['project','fa-seedling','Projeto'],['profile','fa-user','Conta']];if(approved&&state.volunteerPage==='plan')state.volunteerPage='agenda';return `<nav class="bottom-nav">${items.map(([id,ic,tx])=>`<button class="nav-btn ${state.volunteerPage===id?'active':''}" onclick="navigateVolunteer('${id}')"><i class="fa-solid ${ic}"></i><span>${tx}</span></button>`).join('')}<button class="nav-btn nav-logout" type="button" onclick="confirmVolunteerLogout()"><i class="fa-solid fa-right-from-bracket"></i><span>Sair</span></button></nav>`;}

if('scrollRestoration' in history)history.scrollRestoration='manual';
/* Keep native text selection and iOS contextual paste available in editable controls. */
function openDatePicker(inputOrId){const input=typeof inputOrId==='string'?document.getElementById(inputOrId):inputOrId;if(!input||input.disabled)return;try{if(typeof input.showPicker==='function')input.showPicker();else input.focus()}catch{input.focus()}}
document.addEventListener('click',event=>{if(event.target.closest?.('input[type="date"]'))return;const input=event.target.closest?.('.date-field')?.querySelector?.('input[type="date"]');if(input)openDatePicker(input);});
