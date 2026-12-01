/* Responsive presentation for Portal planning.
   Reuses the existing session-card markup and handlers; no persistence rules live here. */
(function portalDesktopPlanningEnhancements(){
  if(window.__portalDesktopPlanningEnhancementsInstalled)return;
  window.__portalDesktopPlanningEnhancementsInstalled=true;

  const candidateMode=()=>state?.role==='volunteer';
  const safe=value=>encodeURIComponent(String(value??''));

  function actionIcon(label){
    const value=String(label||'').toLocaleLowerCase('pt-BR');
    if(/exclu|delete|remov/.test(value))return {icon:'fa-trash',tone:'danger'};
    if(/mover|move/.test(value))return {icon:'fa-arrows-up-down-left-right',tone:''};
    if(/ajust|revis/.test(value))return {icon:'fa-pen-to-square',tone:'warning'};
    return {icon:'fa-pen',tone:''};
  }

  function actionMenuFromExistingButtons(card){
    const actionRow=card.querySelector(':scope > .candidate-session-actions, :scope > .activity-actions')
      ||card.querySelector('.candidate-session-actions, .activity-actions');
    if(!actionRow||card.querySelector('.candidate-session-desktop-tools'))return;
    const sourceButtons=[...actionRow.querySelectorAll('button')];
    /* Status-only controls (ex.: relógio desabilitado de mudança pendente)
       não são ações de menu e precisam continuar visíveis no cartão. */
    if(!sourceButtons.length||sourceButtons.some(button=>button.disabled||button.getAttribute('aria-disabled')==='true'))return;
    actionRow.classList.add('candidate-session-actions');

    const tools=document.createElement('div');
    tools.className='planning-activity-tools candidate-session-desktop-tools';
    const trigger=document.createElement('button');
    trigger.type='button';
    trigger.className='planning-activity-trigger';
    trigger.title='Ações da atividade';
    trigger.setAttribute('aria-label','Ações da atividade');
    trigger.setAttribute('aria-expanded','false');
    trigger.innerHTML='<i class="fa-solid fa-plus" aria-hidden="true"></i>';
    trigger.setAttribute('onclick','toggleCandidatePlanningActions(this,event)');

    const menu=document.createElement('div');
    menu.className='planning-activity-menu';
    menu.setAttribute('role','menu');
    menu.setAttribute('aria-hidden','true');

    sourceButtons.forEach(source=>{
      const action=source.cloneNode(true);
      const label=(source.getAttribute('aria-label')||source.textContent||'Ação').trim();
      const {icon,tone}=actionIcon(label);
      const originalHandler=source.getAttribute('onclick')||'';
      action.type='button';
      action.className='planning-activity-action'+(tone?' '+tone:'');
      action.title=label;
      action.setAttribute('aria-label',label);
      action.setAttribute('role','menuitem');
      action.innerHTML='<i class="fa-solid '+icon+'" aria-hidden="true"></i>';
      if(originalHandler)action.setAttribute('onclick','closeCandidatePlanningActions();'+originalHandler);
      else action.setAttribute('onclick','closeCandidatePlanningActions()');
      menu.appendChild(action);
    });

    tools.append(trigger,menu);
    const row=card.querySelector('.activity-row');
    if(!row)return;
    const status=row.querySelector(':scope > .badge');
    let right=row.querySelector(':scope > .candidate-session-desktop-right');
    if(!right){
      right=document.createElement('div');
      right.className='candidate-session-desktop-right';
      if(status)right.appendChild(status);
      row.appendChild(right);
    }
    right.appendChild(tools);
  }

  function enhanceSessionCard(html){
    if(!candidateMode()||typeof html!=='string'||!html.includes('activity-actions'))return html;
    const template=document.createElement('template');
    template.innerHTML=html.trim();
    const card=template.content.firstElementChild;
    if(!card)return html;
    actionMenuFromExistingButtons(card);
    return template.innerHTML;
  }

  const baseSessionCard=window.sessionCardVolunteer||globalThis.sessionCardVolunteer;
  if(typeof baseSessionCard==='function'){
    const wrappedSessionCard=function(...args){return enhanceSessionCard(baseSessionCard.apply(this,args))};
    window.sessionCardVolunteer=wrappedSessionCard;
    globalThis.sessionCardVolunteer=wrappedSessionCard;
  }

  function mondayOf(value){
    const date=new Date(String(value)+'T12:00:00');
    const day=date.getDay();
    date.setDate(date.getDate()-((day+6)%7));
    return date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0')+'-'+String(date.getDate()).padStart(2,'0');
  }
  function addDays(value,amount){
    const date=new Date(String(value)+'T12:00:00');
    date.setDate(date.getDate()+amount);
    return date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0')+'-'+String(date.getDate()).padStart(2,'0');
  }
  function shortDate(value){
    const parts=String(value).split('-');
    return parts.length===3?parts[2]+'/'+parts[1]:String(value);
  }
  function decorateAgenda(html,editable){
    if(!candidateMode()||typeof html!=='string'||!html.includes('day-block'))return html;
    const template=document.createElement('template');
    template.innerHTML=html;
    const days=[...template.content.querySelectorAll('.volunteer-plan-days > .day-block')];
    if(!days.length)return html;

    /* Reproduz a composição semanal da agenda individual do Admin:
       duas semanas lado a lado no desktop, dias empilhados dentro de cada semana. */
    const firstStayDate=volunteerStayDates()?.[0]||days[0].id.slice(5);
    const firstMonday=mondayOf(firstStayDate);
    const weeks=new Map();
    days.forEach(day=>{
      const date=String(day.id||'').slice(5);
      if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return;
      const monday=mondayOf(date);
      if(!weeks.has(monday))weeks.set(monday,[]);
      weeks.get(monday).push(day);

      const titleActions=day.querySelector(':scope > .day-title .day-title-actions');
      const oldAdd=[...day.children].find(node=>node.matches?.('button.btn-block'));
      if(oldAdd)oldAdd.remove();
      const canAdd=editable&&typeof openActivityModal==='function'&&
        !(typeof blockedDayReason==='function'&&blockedDayReason(date));
      if(canAdd&&titleActions&&!titleActions.querySelector('.candidate-plan-add')){
        const add=document.createElement('button');
        add.type='button';
        add.className='planning-person-add candidate-plan-add';
        add.title='Adicionar atividade em '+shortDate(date);
        add.setAttribute('aria-label',add.title);
        add.innerHTML='<i class="fa-solid fa-plus" aria-hidden="true"></i>';
        add.setAttribute('onclick',"event.preventDefault();event.stopPropagation();closeCandidatePlanningActions();openActivityModal('"+safe(date)+"')");
        titleActions.appendChild(add);
      }
    });

    const list=template.content.querySelector('.volunteer-plan-days');
    if(!list)return html;
    list.classList.add('candidate-plan-weeks');
    list.replaceChildren();
    [...weeks.entries()].sort(([a],[b])=>a.localeCompare(b)).forEach(([monday,weekDays])=>{
      const week=document.createElement('section');
      week.className='candidate-plan-week';
      const heading=document.createElement('header');
      heading.className='candidate-plan-week-head';
      const copy=document.createElement('div');
      const label=document.createElement('span');
      label.textContent='SEMANA '+(Math.floor((new Date(monday+'T12:00:00')-new Date(firstMonday+'T12:00:00'))/604800000)+1);
      const range=document.createElement('strong');
      range.textContent=shortDate(monday)+' → '+shortDate(addDays(monday,4));
      copy.append(label,range);
      heading.appendChild(copy);
      const weekDaysRoot=document.createElement('div');
      weekDaysRoot.className='candidate-plan-week-days';
      weekDays.sort((a,b)=>a.id.localeCompare(b.id)).forEach(day=>weekDaysRoot.appendChild(day));
      week.append(heading,weekDaysRoot);
      list.appendChild(week);
    });
    return template.innerHTML;
  }
  const baseAgenda=window.volunteerAgendaContent||globalThis.volunteerAgendaContent;
  if(typeof baseAgenda==='function'){
    const wrappedAgenda=function(editable=false){
      return decorateAgenda(baseAgenda.call(this,editable),editable);
    };
    window.volunteerAgendaContent=wrappedAgenda;
    globalThis.volunteerAgendaContent=wrappedAgenda;
  }

  function closeCandidatePlanningActions(exceptMenu=null){
    document.querySelectorAll('.candidate-session-desktop-tools .planning-activity-menu.is-open').forEach(menu=>{
      if(menu===exceptMenu)return;
      menu.classList.remove('is-open');
      menu.setAttribute('aria-hidden','true');
      const trigger=menu.parentElement?.querySelector('.planning-activity-trigger');
      if(trigger)trigger.setAttribute('aria-expanded','false');
    });
  }
  function toggleCandidatePlanningActions(trigger,event){
    event?.preventDefault?.();
    event?.stopPropagation?.();
    const menu=trigger?.parentElement?.querySelector('.planning-activity-menu');
    if(!menu)return;
    const opening=!menu.classList.contains('is-open');
    closeCandidatePlanningActions(opening?menu:null);
    menu.classList.toggle('is-open',opening);
    menu.setAttribute('aria-hidden',String(!opening));
    trigger.setAttribute('aria-expanded',String(opening));
  }
  window.closeCandidatePlanningActions=closeCandidatePlanningActions;
  window.toggleCandidatePlanningActions=toggleCandidatePlanningActions;

  if(!window.__candidatePlanningActionsListeners){
    window.__candidatePlanningActionsListeners=true;
    document.addEventListener('click',event=>{
      if(!event.target.closest?.('.candidate-session-desktop-tools'))closeCandidatePlanningActions();
    },true);
    document.addEventListener('keydown',event=>{
      if(event.key==='Escape')closeCandidatePlanningActions();
    });
    window.addEventListener('scroll',()=>closeCandidatePlanningActions(),{capture:true,passive:true});
    window.addEventListener('resize',()=>closeCandidatePlanningActions(),{passive:true});
  }

  /* Fallback de renderização: algumas telas do Portal reconstroem a agenda por
     caminhos que não passam pelos wrappers acima. Observe o DOM real para que
     candidato e voluntário aprovado recebam a mesma composição semanal. */
  function enhanceRenderedPlanning(){
    if(!candidateMode())return;
    const root=document.querySelector('#app')||document.body;
    root.querySelectorAll('.volunteer-plan-days:not(.candidate-plan-weeks)').forEach(list=>{
      const editable=!!list.querySelector(':scope > .day-block > button.btn-block');
      const template=document.createElement('template');
      template.innerHTML=decorateAgenda(list.outerHTML,editable);
      const replacement=template.content.firstElementChild;
      if(replacement?.classList.contains('candidate-plan-weeks'))list.replaceWith(replacement);
    });
    root.querySelectorAll('.activity-card').forEach(actionMenuFromExistingButtons);
  }

  if(!window.__portalPlanningDomObserverInstalled&&typeof MutationObserver==='function'){
    window.__portalPlanningDomObserverInstalled=true;
    let queued=false;
    const scheduleEnhancement=()=>{
      if(queued)return;
      queued=true;
      queueMicrotask(()=>{
        queued=false;
        enhanceRenderedPlanning();
      });
    };
    const observer=new MutationObserver(scheduleEnhancement);
    observer.observe(document.documentElement,{childList:true,subtree:true});
    scheduleEnhancement();
  }

})();