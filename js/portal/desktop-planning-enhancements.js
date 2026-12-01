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
    const actionRow=card.querySelector(':scope > .candidate-session-actions')
      ||(state?.volunteerMode==='approved'?card.querySelector(':scope > .activity-actions'):null);
    if(!actionRow||card.querySelector('.candidate-session-desktop-tools'))return;
    actionRow.classList.add('candidate-session-actions');
    const sourceButtons=[...actionRow.querySelectorAll('button')];
    if(!sourceButtons.length)return;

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

  function decorateAgenda(html,editable){
    if(!candidateMode()||!editable||typeof html!=='string'||!html.includes('day-block'))return html;
    const template=document.createElement('template');
    template.innerHTML=html;
    template.content.querySelectorAll('.day-block[id^="vday-"]').forEach(day=>{
      const date=String(day.id||'').slice(5);
      if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return;

      const cards=[...day.children].filter(node=>node.classList?.contains('activity-card'));
      if(cards.length&&!day.querySelector(':scope > .candidate-day-activity-grid')){
        const grid=document.createElement('div');
        grid.className='candidate-day-activity-grid';
        cards.forEach(card=>grid.appendChild(card));
        const title=day.querySelector(':scope > .day-title');
        if(title)title.after(grid);else day.prepend(grid);
      }

      const mobileAdd=[...day.children].find(node=>node.matches?.('button.btn-block'));
      if(mobileAdd){
        mobileAdd.classList.add('candidate-plan-add-mobile');
        const titleActions=day.querySelector(':scope > .day-title .day-title-actions');
        if(titleActions&&!titleActions.querySelector('.candidate-plan-add-desktop')){
          const add=document.createElement('button');
          add.type='button';
          add.className='planning-person-add candidate-plan-add-desktop';
          add.title='Adicionar atividade em '+date;
          add.setAttribute('aria-label',add.title);
          add.innerHTML='<i class="fa-solid fa-plus" aria-hidden="true"></i>';
          add.setAttribute('onclick',"event.preventDefault();event.stopPropagation();closeCandidatePlanningActions();openActivityModal('"+safe(date)+"')");
          titleActions.appendChild(add);
        }
      }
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
})();