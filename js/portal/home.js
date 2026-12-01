function portalDeadlineDays(){
  const value=state.currentApplication?.planningDeadlineAt;if(!value)return null;
  let date=null;if(typeof value?.toDate==='function')date=value.toDate();else date=new Date(value);
  if(!date||Number.isNaN(date.getTime()))return null;
  return Math.max(0,Math.ceil((date.getTime()-Date.now())/86400000));
}
function volunteerHomeSupportCard(unit){
  return `<a class="card home-unit-support home-unit-support-link" href="https://wa.me/5547999504753" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(t('portal.support.support'))} WhatsApp"><span class="home-unit-copy"><span class="home-unit-icon"><i class="fa-brands fa-whatsapp"></i></span><span class="home-unit-link-copy"><strong class="home-unit-label">${escapeHtml(t('portal.support.unit'))}: ${escapeHtml(unit)}</strong><span>${escapeHtml(t('portal.support.support'))}: +55 47 99950-4753</span></span></span><i class="fa-solid fa-chevron-right home-unit-chevron" aria-hidden="true"></i></a>`;
}
function volunteerHome(){
  const application=state.currentApplication||{},approved=state.volunteerMode==='approved',meeting=!approved&&application.status==='meeting',planStatus=meeting?'submitted':(state.volunteerPlanStatus||'draft'),showPlanStatus=!approved&&planStatus!=='draft';
  const from=typeof portalIsoDate==='function'?portalIsoDate(application.stayStart):null,to=typeof portalIsoDate==='function'?portalIsoDate(application.stayEnd):null;
  const unit=application.unitName||String(application.unitId||'Rodeio').replace(/^./,c=>c.toUpperCase()),period=from&&to?`${fmtDate(from)} a ${fmtDate(to)}`:'Período a confirmar';
  const days=portalDeadlineDays(),heroPeriod=!approved&&planStatus==='draft'&&days!==null?`${t('portal.profile.preparing')} · ${days===1?t('portal.profile.remainingOne'):t('portal.profile.remainingMany',{days})}`:(approved?'Estadia confirmada':'Período proposto');
  const planMeta={submitted:['Enviado para análise','success','A equipe da Casa recebeu seu planejamento. Enquanto ele estiver em análise, você pode continuar adicionando e ajustando atividades até a aprovação.'],adjustments:['Ajustes solicitados','warning','A equipe pediu alterações. Revise somente os dias sinalizados e reenvie quando estiver pronto.'],approved:['Planejamento aprovado','success','Seu planejamento foi aprovado pela equipe da Casa.']}[planStatus]||['Planejamento pendente','warning','Monte seu planejamento e envie para análise.'];if(meeting){planMeta[0]=t('portal.meeting.planApproved');planMeta[2]=t('portal.meeting.planApprovedBody')}
  const heroAction=approved?`<button class="btn btn-light" onclick="navigateVolunteer('agenda')"><i class="fa-regular fa-calendar-check"></i>Minha agenda</button>`:`<button class="btn btn-light" onclick="navigateVolunteer('plan')"><i class="fa-solid ${planStatus==='adjustments'?'fa-pen-to-square':planStatus==='submitted'?'fa-eye':'fa-calendar-plus'}"></i>${planStatus==='adjustments'?'Ajustar planejamento':planStatus==='submitted'?'Ver planejamento':'Montar planejamento'}</button>`;
  const nextDay=approved?getNextVolunteerDay():null,meetingCard=meeting&&typeof window.portalMeetingHomeCard==='function'?window.portalMeetingHomeCard(application):'',releaseNotice=typeof window.portalReleaseHomeNoticeHtml==='function'?window.portalReleaseHomeNoticeHtml():'';

  const hero=`<section class="hero volunteer-home-hero"><div class="eyebrow" style="color:#d9eadf">${escapeHtml(heroPeriod)}</div><h1>${approved?'Bem-vindo à sua experiência':'Prepare sua experiência'}</h1><p class="muted">${escapeHtml(unit)} • ${period}</p><div class="hero-actions">${heroAction}</div></section>`;
  const activitySection=approved?`<section class="section volunteer-home-activities"><div class="section-head"><div><h2>${nextDay?.date===portalToday()?'Atividades de hoje':'Próximas atividades'}</h2><p>${nextDay?`${dayName(nextDay.date)} • ${fmtDate(nextDay.date)}`:'O que vem a seguir'}</p></div></div>${nextDay?`<div class="list">${nextDay.sessions.map(volunteerHomeActivityCard).join('')}</div>`:'<div class="empty"><i class="fa-regular fa-calendar-check"></i>Nenhuma próxima atividade programada.</div>'}</section>`:'';
  const planSection=showPlanStatus?`<section class="section volunteer-home-plan"><div class="section-head"><div><h2>Seu planejamento</h2><p>Status do planejamento</p></div><button class="btn btn-soft" onclick="navigateVolunteer('plan')">Ver</button></div><div class="card"><div class="status-line"><span class="dot ${planMeta[1]==='success'?'success':'warning'}"></span><strong style="font-size:.76rem">${escapeHtml(planMeta[0])}</strong></div><p style="font-size:.66rem;color:var(--muted);margin-top:7px">${escapeHtml(planMeta[2])}</p><div class="stat-row"><span class="stat-pill">${volunteerActivities().length} atividades</span><span class="stat-pill">${volunteerActivities().reduce((s,a)=>s+(a.dates||[]).length,0)} sessões</span></div></div></section>`:'';
  const staySection=`<section class="section volunteer-home-stay"><div class="section-head"><div><h2>Minha estadia</h2><p>Informações principais</p></div></div><div class="grid-2"><div class="card"><span class="eyebrow">Chegada</span><strong style="display:block;margin-top:8px;font-size:.85rem">${from?fmtDate(from,true):'—'}</strong><span style="font-size:.62rem;color:var(--muted)">Dia sem atividade</span></div><div class="card"><span class="eyebrow">Saída</span><strong style="display:block;margin-top:8px;font-size:.85rem">${to?fmtDate(to,true):'—'}</strong><span style="font-size:.62rem;color:var(--muted)">Dia sem atividade</span></div></div></section>`;
  const infoSection=approved?'':`<section class="section volunteer-home-information"><div class="section-head"><div><h2>Informações importantes</h2><p>Tudo para sua chegada</p></div></div><div class="list"><button class="menu-link" onclick="window.open('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent('R. São Pedro Novo, 1999, Rodeio - SC, 89136-000'),'_blank')"><i class="fa-solid fa-route"></i><span>Como chegar<small>Transporte, endereço e horários</small></span><i class="fa-solid fa-chevron-right"></i></button><button class="menu-link" onclick="navigateVolunteer('info')"><i class="fa-solid fa-house"></i><span>Acomodação e refeições<small>O que está incluído na experiência</small></span><i class="fa-solid fa-chevron-right"></i></button></div></section>`;
  const supportCard=volunteerHomeSupportCard(unit);
  const isDesktop=window.matchMedia?.('(min-width: 1024px)').matches===true;

  if(isDesktop){
    return `<div class="volunteer-home-layout volunteer-home-desktop">
      <div class="volunteer-home-desktop-top">${hero}${releaseNotice}</div>
      <div class="volunteer-home-desktop-columns">
        <div class="volunteer-home-desktop-primary">${activitySection}${planSection}${meetingCard}</div>
        <aside class="volunteer-home-desktop-secondary">${staySection}${infoSection}${supportCard}</aside>
      </div>
    </div>`;
  }

  return `<div class="volunteer-home-layout volunteer-home-mobile">${hero}${releaseNotice}${activitySection}${planSection}${meetingCard}${staySection}${approved?'':infoSection}${supportCard}</div>`;
}

(function bindVolunteerHomeResponsiveLayout(){
  const breakpoint=window.matchMedia?.('(min-width: 1024px)');
  if(!breakpoint)return;
  const rerender=()=>{
    if(typeof state==='undefined'||state.role!=='volunteer'||state.volunteerPage!=='home')return;
    if(typeof window.renderVolunteer==='function')window.renderVolunteer();
    else if(typeof renderVolunteer==='function')renderVolunteer();
  };
  if(typeof breakpoint.addEventListener==='function')breakpoint.addEventListener('change',rerender);
  else breakpoint.addListener?.(rerender);
})();

function portalToday(){const d=new Date(),y=d.getFullYear(),m=String(d.getMonth()+1).padStart(2,'0'),day=String(d.getDate()).padStart(2,'0');return `${y}-${m}-${day}`}
function getNextVolunteerDay(){
  const today=portalToday();const sessions=getAllVolunteerSessions().filter(s=>s.status==='confirmed'&&s.date>=today).sort(activityScheduleCompare);if(!sessions.length)return null;const date=sessions[0].date;return {date,sessions:sessions.filter(s=>s.date===date).sort(activityScheduleCompare)};
}
function getAllVolunteerSessions(){
  const rows=(state.sessions||[]).map(session=>{const activity=(state.activities||[]).find(a=>String(a.id)===String(session.activityId))||{id:session.activityId,name:session.activityName||'Atividade',duration:session.duration||60};return {sessionId:session.id,activity:{...activity,period:activityPeriodValue(session,activity)},date:session.date,status:session.status||'proposed',group:session.groupId||'A definir'};});
  if(rows.length)return rows;const fallback=[];volunteerActivities().forEach(a=>(a.dates||[]).forEach(date=>fallback.push({activity:a,date,status:state.sessionStatus?.[`${a.id}-${date}`]||'proposed',group:state.sessionGroups?.[`${a.id}-${date}`]||'A definir'})));return fallback;
}
function volunteerHomeActivityCard(s){return `<button class="list-item clickable volunteer-home-activity" onclick="navigateVolunteer('agenda')"><div class="item-main"><h3 data-no-i18n>${escapeHtml(s.activity.name||'Atividade')}</h3><p>${Number(s.activity.duration)||0} min • ${escapeHtml(tValue(activityPeriodValue(s,s.activity)))}${s.group&&s.group!=='A definir'?` • ${escapeHtml(t('portal.session.group',{group:s.group}))}`:''}</p></div><i class="fa-solid fa-chevron-right" style="color:var(--muted);align-self:center"></i></button>`;}
function volunteerActivities(){return state.activities||[]}
