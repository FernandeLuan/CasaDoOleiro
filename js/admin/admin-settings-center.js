/* Central de configurações e gestão real de administradores. */
(function adminSettingsCenter(){
  if(!/\/admin\//.test(location.pathname)||window.__OLEIRO_ADMIN_SETTINGS_CENTER__)return;
  window.__OLEIRO_ADMIN_SETTINGS_CENTER__=true;
  const $=s=>document.querySelector(s);
  const esc=v=>typeof escapeHtml==='function'?escapeHtml(v):String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const isAdmin=()=>String(state.currentSession?.user?.role||'')==='admin';
  const services=()=>window.OleiroServices;
  const roleLabel=role=>({admin:'Administrador',coordinator:'Coordenador',activity_assistant:'Assistente de atividades'}[role]||'Acesso');
  function styles(){
    if($('#adminSettingsCenterStyles'))return;
    const s=document.createElement('style');s.id='adminSettingsCenterStyles';
    s.textContent=`
      .modal.admin-settings-center{width:min(820px,calc(100vw - 20px))!important;max-width:820px!important;max-height:min(90vh,820px)!important}
      .admin-settings-center .modal-body>.asc-wrap,.admin-settings-center .asc-category-grid,.admin-settings-center .asc-section,.admin-settings-center .asc-card,.admin-settings-center .asc-tile{width:100%;min-width:0;box-sizing:border-box}
      .admin-settings-center .modal-body{padding:20px 24px 24px!important}
      .admin-settings-center .asc-category-grid .asc-tile{min-height:88px;padding:18px 20px;border-radius:16px}
      .admin-settings-center .asc-category-grid .asc-tile strong{font-size:.76rem}
      .admin-settings-center .asc-category-grid .asc-tile small{font-size:.62rem}
      .admin-settings-center .modal-head{padding:20px 22px 14px!important;text-align:left!important}
      .admin-settings-center .modal-head h2{font-size:1.12rem!important;text-align:left!important}
      .admin-settings-center .modal-body{padding:18px 22px 22px!important}
      .asc-wrap{display:grid;gap:16px;color:var(--text)}
      .asc-intro{display:flex;align-items:center;gap:13px;padding:15px;border:1px solid var(--border);border-radius:16px;background:var(--surface)}
      .asc-intro-icon{width:44px;height:44px;flex:none;display:grid;place-items:center;border-radius:14px;background:var(--primary-soft);color:var(--primary);font-size:1rem}
      .asc-intro h3{font-size:.82rem;margin:0 0 3px}.asc-intro p{font-size:.62rem;line-height:1.45;color:var(--muted);margin:0}
      .asc-section{display:grid;gap:9px}.asc-section-head{display:flex;justify-content:space-between;align-items:center;gap:12px}.asc-section-head h3{font-size:.76rem;margin:0}.asc-section-head p{font-size:.58rem;color:var(--muted);margin:3px 0 0}
      .asc-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
      .asc-tile{border:1px solid var(--border);background:var(--surface);border-radius:14px;padding:13px;text-align:left;color:var(--text);display:flex;align-items:center;gap:10px;min-height:66px;cursor:pointer}
      .asc-tile i{color:var(--primary);font-size:.9rem;width:20px;text-align:center}.asc-tile span{display:grid;gap:3px}.asc-tile strong{font-size:.65rem}.asc-tile small{font-size:.53rem;color:var(--muted)}
      .asc-card{border:1px solid var(--border);border-radius:14px;background:var(--surface);padding:12px;display:grid;gap:10px}
      .asc-person{display:flex;align-items:center;gap:10px;min-width:0}.asc-avatar{width:36px;height:36px;flex:none;border-radius:12px;background:var(--surface-2);display:grid;place-items:center;color:var(--primary)}
      .asc-person-copy{min-width:0;display:grid;gap:3px;flex:1}.asc-person-copy strong{font-size:.65rem;overflow-wrap:anywhere}.asc-person-copy small{font-size:.54rem;color:var(--muted);overflow-wrap:anywhere}
      .asc-meta{display:flex;gap:6px;flex-wrap:wrap}.asc-pill{font-size:.5rem;font-weight:700;padding:5px 8px;border-radius:99px;background:var(--surface-2);color:var(--muted)}.asc-pill.active{background:var(--primary-soft);color:var(--primary)}.asc-pill.inactive{background:color-mix(in srgb,var(--danger) 10%,var(--surface));color:var(--danger)}
      .asc-row-actions{display:flex;flex-wrap:wrap;align-items:center;gap:8px}.asc-row-actions button,.asc-row-actions select{width:auto;min-width:0;min-height:36px;box-sizing:border-box;border:1px solid var(--border);border-radius:12px;background:var(--surface);color:var(--text);font-size:.68rem;font-weight:600;padding:8px 11px;line-height:1.2;white-space:nowrap;cursor:pointer}.asc-row-actions select{width:auto}.asc-row-actions button.danger{color:var(--danger)}
      .asc-form{display:grid;gap:11px}.asc-field{display:grid;gap:5px}.asc-field label{font-size:.58rem;font-weight:700;color:var(--text)}.asc-field input,.asc-field select{width:100%;min-height:42px;border:1px solid var(--border);border-radius:10px;background:var(--surface);color:var(--text);padding:9px 11px;font:inherit;font-size:.65rem}.asc-help{font-size:.53rem;line-height:1.45;color:var(--muted)}
      .asc-unit-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.asc-unit-check input{appearance:none;position:relative;width:44px;height:26px;flex:none;border-radius:99px;background:var(--border);margin:0;cursor:pointer;transition:background .18s}.asc-unit-check input:checked{background:var(--primary)}.asc-unit-check input:after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:transform .18s}.asc-unit-check input:checked:after{transform:translateX(18px)}.asc-role-switch{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;border:1px solid var(--border);border-radius:14px;background:var(--surface-2)}.asc-role-switch button{min-height:44px;border:0;border-radius:10px;background:transparent;color:var(--muted);font:inherit;font-size:.72rem;font-weight:700;cursor:pointer}.asc-role-switch button.active{background:var(--primary);color:#fff}.asc-unit-check{display:flex;gap:10px;align-items:center;min-height:54px;padding:12px 14px;border:1px solid var(--border);border-radius:13px;font-size:.82rem;font-weight:650}.asc-unit-check input{appearance:none;position:relative;width:44px;height:26px;flex:none;border-radius:99px;background:var(--border);margin:0;cursor:pointer;transition:background .18s}.asc-unit-check input:checked{background:var(--primary)}.asc-unit-check input:after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:transform .18s}.asc-unit-check input:checked:after{transform:translateX(18px)}.asc-role-switch{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;border:1px solid var(--border);border-radius:14px;background:var(--surface-2)}.asc-role-switch button{min-height:44px;border:0;border-radius:10px;background:transparent;color:var(--muted);font:inherit;font-size:.72rem;font-weight:700;cursor:pointer}.asc-role-switch button.active{background:var(--primary);color:#fff}
      .asc-footer{display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap}.asc-empty{border:1px dashed var(--border);border-radius:13px;padding:18px;text-align:center;color:var(--muted);font-size:.6rem}
      .asc-danger-note{display:none!important}.asc-admin-form .asc-help{display:none!important}.asc-house-routine-row{display:grid;grid-template-columns:125px minmax(0,1fr);gap:12px;padding:10px 0;border-bottom:1px solid var(--border);font-size:.78rem}.asc-house-routine-row:last-child{border-bottom:0}.asc-house-routine-row strong{color:var(--primary)}

      .admin-settings-center .modal-head{display:flex;align-items:center;gap:10px}
      .asc-header-back,.asc-header-action{width:40px;height:40px;flex:none;border:0;border-radius:12px;background:var(--primary-soft);color:var(--primary);display:grid;place-items:center;font-size:1rem;cursor:pointer}
      .asc-header-back{order:0}.admin-settings-center .modal-head>div{order:1;flex:1;min-width:0}.admin-settings-center .modal-head .modal-close{order:3}
      .asc-header-action{order:2;background:var(--primary);color:#fff}
      .asc-admin-list{display:grid;gap:12px}.asc-admin-card{padding:14px}
      .asc-admin-form{display:grid;gap:16px;padding:2px 0 8px}.asc-admin-form .field{display:grid;gap:6px}
      .asc-admin-form .field label{font-size:.76rem;font-weight:700;color:var(--text)}
      .asc-admin-form .input,.asc-admin-form .select{width:100%;min-height:56px;border:1px solid var(--border);border-radius:15px;padding:13px 15px;background:var(--surface);color:var(--text);font:inherit;font-size:.9rem}
      .asc-admin-form-footer .btn{width:100%;min-height:50px;border-radius:13px;font-size:.78rem}
      .asc-theme-switch{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;padding:4px;border:1px solid var(--border);border-radius:13px;background:var(--surface)}
      .asc-theme-switch button{min-height:42px;border:0;border-radius:9px;background:transparent;color:var(--muted);font-size:.68rem;font-weight:700;display:flex;align-items:center;justify-content:center;gap:6px;cursor:pointer}
      .asc-theme-switch button.active{background:var(--primary);color:#fff}
      .asc-release-card .admin-release-version-whatsnew{display:grid;gap:8px;grid-column:1/-1}.asc-release-card .admin-release-items{display:grid;gap:8px;grid-column:1/-1}
      .asc-release-card .admin-release-item{display:grid;grid-template-columns:34px minmax(0,1fr);gap:10px;padding:10px;border:1px solid var(--border);border-radius:12px;background:var(--surface)}
      .asc-release-card .admin-release-item>span{width:34px;height:34px;border-radius:10px;background:var(--primary-soft);color:var(--primary);display:grid;place-items:center}
      .asc-release-card .admin-release-item strong{font-size:.65rem}
      .asc-release-card .admin-release-item p{margin:3px 0 0;font-size:.58rem;line-height:1.45;color:var(--muted)}
      .asc-release-card .admin-release-details{display:none!important}
      .asc-category-grid{display:grid;grid-template-columns:1fr;gap:10px}
      .asc-category-grid .asc-tile{min-height:76px;padding:16px;border-radius:16px}
      .asc-category-grid .asc-tile strong{font-size:.72rem}
      .asc-category-grid .asc-tile small{font-size:.58rem}
      .asc-tile .asc-tile-chevron{margin-left:auto;width:auto;color:var(--muted);font-size:.72rem}
      .asc-back{display:inline-flex;align-items:center;gap:8px;width:max-content;border:0;background:transparent;color:var(--primary);font:inherit;font-size:.62rem;font-weight:700;padding:8px 2px;cursor:pointer}
      .asc-release-card .release-info{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 14px}
      .asc-release-card .release-info p{margin:0!important;padding:10px 11px;border:1px solid var(--border);border-radius:11px;background:var(--surface-2);font-size:.58rem!important;line-height:1.4;color:var(--muted)}
      .asc-release-card .release-info strong{color:var(--text)}
      .asc-release-card .admin-release-details{grid-column:1/-1}
      .asc-release-card .admin-release-version-whatsnew{grid-column:1/-1}
      .admin-content-r62>.app-header .header-actions .icon-btn{width:44px;height:44px;border-radius:14px}
      #navRoot .bottom-nav .nav-btn.nav-logout{color:var(--danger)!important}
      #navRoot .bottom-nav .nav-btn.nav-logout i{color:var(--danger)!important}
      #navRoot .bottom-nav .nav-btn.nav-logout span{color:var(--danger)!important}
      @media(max-width:520px){.asc-release-card .release-info{grid-template-columns:1fr}}

      @media(max-width:520px){.admin-settings-center .modal-head{padding:16px 16px 12px!important}.admin-settings-center .modal-body{padding:16px 18px 20px!important}.admin-settings-center .asc-category-grid .asc-tile{min-height:84px;padding:16px 18px}.asc-actions{grid-template-columns:1fr}.asc-unit-list{grid-template-columns:1fr}.asc-section-head{align-items:flex-start}}
    `;document.head.appendChild(s);
  }
  function unitOptions(selected=[]){return (state.units||[]).map(u=>'<label class="asc-unit-check"><input type="checkbox" name="adminUnit" value="'+esc(u.id)+'" '+(selected.includes(String(u.id))?'checked':'')+'> '+esc(u.name||u.id)+'</label>').join('')||'<small class="asc-help">Nenhuma unidade ativa cadastrada.</small>'}
  function openShell(title,html,footer='',withBack=false,withAdd=false){openModal(title,'',html,footer);const modal=$('.modal');modal?.classList.add('admin-settings-center');const head=modal?.querySelector('.modal-head');if(!head)return;if(withBack){const b=document.createElement('button');b.type='button';b.className='asc-header-back';b.setAttribute('aria-label','Voltar');b.innerHTML='<i class="fa-solid fa-arrow-left"></i>';b.onclick=()=>typeof withBack==='function'?withBack():window.openMyAccount();head.prepend(b)}if(withAdd){const b=document.createElement('button');b.type='button';b.className='asc-header-action';b.setAttribute('aria-label','Cadastrar administrador');b.innerHTML='<i class="fa-solid fa-plus"></i>';b.onclick=()=>window.openAdminCreateForm();head.insertBefore(b,head.querySelector('.modal-close'))}}
  function settingsTile(icon,title,description,action){
    return `<button class="asc-tile" type="button" onclick="${action}"><i class="fa-solid ${icon}"></i><span><strong>${title}</strong><small>${description}</small></span><i class="fa-solid fa-chevron-right asc-tile-chevron"></i></button>`;
  }
  function settingsIntro(title,description,icon='fa-gear'){
    return `<div class="asc-intro"><span class="asc-intro-icon"><i class="fa-solid ${icon}"></i></span><div><h3>${title}</h3><p>${description}</p></div></div>`;
  }
  function settingsHtml(){
    const categories=[
      ['fa-building','Unidades','Gerenciar unidades cadastradas','openUnits()'],
      ['fa-people-group','Grupos','Gerenciar grupos e integrantes por unidade','openAdminGroups()'],
      ...(isAdmin()?[['fa-users-gear','Administração','Administradores e permissões de acesso','openSettingsCategory(\'admin\')']]:[]),
      ['fa-sliders','Sistema','Aparência, versão e informações técnicas','openSettingsCategory(\'system\')']
    ];
    return `<div class="modal-body"><div class="asc-wrap">
      <div class="asc-category-grid">${categories.map(([icon,title,description,action])=>settingsTile(icon,title,description,action)).join('')}</div>
    </div></div>`;
  }
  function settingsCategoryHtml(key){
    const session=state.currentSession||{},user=session.user||{},pref=state.themePreference||'system';
    if(key==='account')return `<div class="modal-body"><div class="asc-wrap">
      <section class="asc-card"><div class="asc-person"><span class="asc-avatar"><i class="fa-solid fa-user"></i></span><div class="asc-person-copy"><strong>${esc(user.displayName||user.name||'Conta administrativa')}</strong><small>${esc(session.email||'—')}</small></div></div></section>
    </div></div>`;
    if(key==='admin')return '';
    return `<div class="modal-body"><div class="asc-wrap">
            <section class="asc-section"><div class="asc-section-head"><div><h3>Aparência</h3><p>Escolha como o painel será exibido neste dispositivo.</p></div></div>
        <div class="asc-card"><div class="asc-theme-switch" role="group" aria-label="Aparência"><button class="${pref==='system'?'active':''}" type="button" aria-pressed="${pref==='system'}" onclick="setAdminTheme('system')"><i class="fa-solid fa-circle-half-stroke"></i>Automático</button><button class="${pref==='light'?'active':''}" type="button" aria-pressed="${pref==='light'}" onclick="setAdminTheme('light')"><i class="fa-solid fa-sun"></i>Claro</button><button class="${pref==='dark'?'active':''}" type="button" aria-pressed="${pref==='dark'}" onclick="setAdminTheme('dark')"><i class="fa-solid fa-moon"></i>Escuro</button></div></div>
      </section>
      <section class="asc-section"><div class="asc-section-head"><div><h3>Versão do sistema</h3><p>Ambiente, publicação e histórico de atualizações.</p></div></div>
        <div class="asc-card asc-release-card">${typeof releaseInformationHtml==='function'?releaseInformationHtml():'<div class="asc-empty">Informações de versão indisponíveis.</div>'}</div>
      </section>
    </div></div>`;
  }
  window.openSettingsCategory=function(key){
    const labels={account:'Minha conta',admin:'Administração',system:'Sistema'};
    if(key==='admin'&&!isAdmin()){showToast?.('Somente administradores podem acessar esta área.');return}
    if(key==='admin'){window.openAdminAccessManagement();return}openShell(labels[key]||'Configurações',settingsCategoryHtml(key),'',true);
  };
  window.openAdminGroups=function(){if(typeof closeModal==='function')closeModal();if(typeof navigateManager==='function')navigateManager('groups')};
  window.openHouseInfo=function(){
    const rows=[['06:00','Despertar e higiene'],['06:15–07:30','Devocional'],['07:30–08:15','Café da manhã'],['08:15–11:15','Atividades práticas'],['11:15–12:00','Reunião de sentimentos'],['12:00–13:30','Almoço e descanso'],['13:45–15:00','Atividades'],['15:00–15:15','Café da tarde'],['15:15–16:30','Atividades'],['16:30 em diante','Banho, lazer e jantar'],['19:30–21:00','Filme, palestra, documentário ou outras atividades'],['21:00','Alojamento'],['21:30','Silêncio total']];
    const routine='<div class="asc-card">'+rows.map(([time,label])=>'<div class="asc-house-routine-row"><strong>'+esc(time)+'</strong><span>'+esc(label)+'</span></div>').join('')+'</div>';
    const portal=typeof infoAccordion==='function'?infoAccordion():'<div class="asc-empty">Informações do portal indisponíveis.</div>';
    openShell('Informações da Casa','<div class="modal-body"><div class="asc-wrap"><section class="asc-section"><h3>Portal do voluntário</h3>'+portal+'</section><section class="asc-section"><h3>Rotina da Casa</h3>'+routine+'</section></div></div>','',()=>window.openMyAccount());
  };
  window.openMyAccount=function(){openShell('Configurações',settingsHtml(),'',()=>closeModal())};
  window.setAdminTheme=function(target){window.setThemePreference?.(target);setTimeout(()=>window.openSettingsCategory('system'),0)};
  window.openAdminAccessManagement=async function(){
    if(!isAdmin()){showToast?.('Somente administradores podem gerenciar acessos.');return}
    openShell('Administradores e acessos','<div class="modal-body"><div class="asc-wrap"><div id="ascManagerList" class="asc-admin-list"><div class="asc-empty"><i class="fa-solid fa-circle-notch fa-spin"></i> Carregando administradores...</div></div></div></div>','',true,true);
    await loadManagers();
  };
  async function loadManagers(){
    const host=$('#ascManagerList');if(!host)return;
    try{
      const rows=await services().users.listManagers({force:true,includeInactive:true});
      host.innerHTML=rows.length?rows.map(row=>{const suspend=row.id!==state.currentSession?.uid?`<button type="button" class="danger" onclick="confirmAdminAccessToggle('${esc(row.id)}',${row.active===true?'false':'true'})">${row.active===true?'Suspender':'Reativar'}</button>`:'';const last=row.lastLoginAt,date=last?.toDate?last.toDate():last?.seconds?new Date(last.seconds*1000):last?new Date(last):null,lastLabel=date&&!Number.isNaN(date.getTime())?` - ${date.toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:false}).replace(',','')}`:'';return `<article class="asc-card"><div class="asc-person"><span class="asc-avatar"><i class="fa-solid fa-user-shield"></i></span><div class="asc-person-copy"><strong>${esc(row.displayName||row.name||'Nome não informado')}${esc(lastLabel)}</strong><small>${esc(row.email||'E-mail não informado')}</small></div><span class="asc-pill ${row.active===true?'active':'inactive'}">${row.active===true?'Ativo':'Inativo'}</span></div><div class="asc-row-actions"><button type="button" onclick="editAdminAccess('${esc(row.id)}')">Editar perfil</button><button type="button" onclick="sendAdminReset('${esc(row.id)}')">Reenviar acesso</button>${suspend}</div></article>`}).join(''):'<div class="asc-empty">Nenhuma conta administrativa encontrada.</div>';
      window.__oleiroManagerRows=rows;
    }catch(error){console.error(error);host.innerHTML='<div class="asc-empty">Não foi possível consultar os acessos. Verifique sua conexão e suas permissões.</div>'}
  }
  window.openAdminCreateForm=function(){
    if(!isAdmin())return;
    openShell('Cadastrar administrador',`<div class="modal-body"><form id="ascCreateForm" class="asc-admin-form">
      <div class="field"><label for="ascName">Nome completo</label><input id="ascName" class="input" name="name" required maxlength="100" autocomplete="name" placeholder="Nome do administrador"></div>
      <div class="field"><label for="ascEmail">E-mail de acesso</label><input id="ascEmail" class="input" name="email" type="email" required maxlength="160" autocomplete="email" placeholder="nome@exemplo.com"></div>
      <div class="field"><label>Nível de acesso</label><div class="asc-role-switch"><button type="button" class="active" data-role="admin" onclick="setAdminRole(&#39;ascCreateForm&#39;,&#39;admin&#39;)">Geral</button><button type="button" data-role="coordinator" onclick="setAdminRole(&#39;ascCreateForm&#39;,&#39;coordinator&#39;)">Por unidade</button></div><select id="ascRole" class="select" name="role" hidden><option value="admin">Administrador</option><option value="coordinator">Coordenador</option></select></div>
      <div id="ascUnitScope" class="field" hidden><label>Unidades autorizadas</label><div class="asc-unit-list">${unitOptions()}</div></div>
      
      <div class="asc-admin-form-footer"><button type="submit" class="btn btn-primary"><i class="fa-solid fa-plus"></i> Criar administrador e enviar acesso</button></div>
    </form></div>`,'',()=>window.openAdminAccessManagement());
    $('#ascCreateForm')?.addEventListener('submit',createAdminAccount);
  };
  window.setAdminRole=function(formId,role){const form=document.getElementById(formId);if(!form)return;const select=form.querySelector("[name=role]")||form.querySelector("#ascEditRole");if(!select)return;select.value=role;form.querySelectorAll(".asc-role-switch button").forEach(button=>{const active=button.dataset.role===role;button.classList.toggle("active",active);button.setAttribute("aria-pressed",String(active))});const scope=form.querySelector("#ascUnitScope")||form.querySelector("#ascEditUnits");if(scope)scope.hidden=role!=="coordinator"};
  async function createAdminAccount(event){
    event.preventDefault();if(!isAdmin())return;
    const form=event.currentTarget,button=form.querySelector('[type="submit"]');button.disabled=true;button.textContent='Criando conta...';
    const name=form.elements.namedItem('name').value.trim(),email=form.elements.namedItem('email').value.trim().toLowerCase(),role=form.elements.namedItem('role').value,unitIds=[...form.querySelectorAll('[name="adminUnit"]:checked')].map(x=>x.value);
    try{
      if(role==='coordinator'&&!unitIds.length)throw new Error('Selecione ao menos uma unidade para o coordenador.');
      const result=await services().adminAccess.createAccount({name,email,role,unitIds,createdBy:state.currentSession.uid});
      if(!result.emailSent)showToast?.('Conta criada, mas o e-mail falhou. Use Reenviar acesso na lista.');
      services().users.invalidateManagers?.();showToast?.('Conta administrativa criada.');await window.openAdminAccessManagement();
    }catch(error){console.error('Falha ao criar administrador:',error);showToast?.(error.message||'Não foi possível criar a conta.');button.disabled=false;button.textContent='Criar conta e enviar acesso'}
  }
  window.handleAdminAction=function(uid,action){if(action==='edit')return window.editAdminAccess(uid);if(action==='resend')return window.sendAdminReset(uid);if(action==='toggle'){const row=(window.__oleiroManagerRows||[]).find(x=>x.id===uid);if(row)window.confirmAdminAccessToggle(uid,row.active!==true)}};
  window.confirmAdminAccessToggle=function(uid,active){const row=(window.__oleiroManagerRows||[]).find(x=>x.id===uid);if(!row)return;const label=active?'reativar':'suspender';openModal(active?'Reativar acesso':'Suspender acesso',`Deseja realmente ${label} o acesso de ${esc(row.displayName||row.name||'este administrador')}?`,'<div class="notice warning"><i class="fa-solid fa-triangle-exclamation"></i><div>A alteração será aplicada à conta administrativa.</div></div>',`<div class="confirm-actions"><button class="btn btn-outline" type="button" onclick="openAdminAccessManagement()">Cancelar</button><button class="btn ${active?'btn-primary':'btn-danger'}" type="button" onclick="toggleAdminAccess('${esc(uid)}',${active})">Confirmar</button></div>`)};
  window.editAdminAccess=function(uid){
    if(!isAdmin())return;const row=(window.__oleiroManagerRows||[]).find(x=>x.id===uid);if(!row)return;
    openShell('Editar permissões',`<div class="modal-body"><form id="ascEditForm" class="asc-admin-form"><div class="asc-person"><span class="asc-avatar"><i class="fa-solid fa-user-shield"></i></span><div class="asc-person-copy"><strong>${esc(row.displayName||row.name||'Administrador')}</strong><small>${esc(row.email||'')}</small></div></div><div class="field"><label>Nível de acesso</label><div class="asc-role-switch"><button type="button" data-role="admin" class="${row.role==='admin'?'active':''}" aria-pressed="${row.role==='admin'}" onclick="setAdminRole(&#39;ascEditForm&#39;,&#39;admin&#39;)">Geral</button><button type="button" data-role="coordinator" class="${row.role==='coordinator'?'active':''}" aria-pressed="${row.role==='coordinator'}" onclick="setAdminRole(&#39;ascEditForm&#39;,&#39;coordinator&#39;)">Por unidade</button></div><select id="ascEditRole" hidden><option value="admin" ${row.role==='admin'?'selected':''}>Administrador</option><option value="coordinator" ${row.role==='coordinator'?'selected':''}>Coordenador</option></select></div><div class="field" id="ascEditUnits" ${row.role==='coordinator'?'':'hidden'}><label>Unidades autorizadas</label><div class="asc-unit-list">${unitOptions(row.unitIds||[])}</div></div><div class="asc-admin-form-footer"><button type="submit" class="btn btn-primary">Salvar permissões</button></div></form></div>`);

    $('#ascEditForm').addEventListener('submit',async e=>{e.preventDefault();const role=$('#ascEditRole').value,unitIds=[...document.querySelectorAll('[name="adminUnit"]:checked')].map(x=>x.value);const admins=(window.__oleiroManagerRows||[]).filter(r=>r.role==='admin'&&r.active===true);if(row.role==='admin'&&role!=='admin'&&admins.length<=1){showToast?.('Não é possível rebaixar o último administrador ativo.');return}if(role==='coordinator'&&!unitIds.length){showToast?.('Selecione ao menos uma unidade.');return}try{await services().adminAccess.updatePermissions(uid,{role,unitIds});showToast?.('Permissões atualizadas.');await window.openAdminAccessManagement()}catch(error){console.error(error);showToast?.('Não foi possível atualizar as permissões.')}});
  };
  window.toggleAdminAccess=async function(uid,active){
    if(!isAdmin()||uid===state.currentSession?.uid)return;
    const rows=window.__oleiroManagerRows||[],activeAdmins=rows.filter(r=>r.role==='admin'&&r.active===true);
    const target=rows.find(r=>r.id===uid);if(!target)return;
    if(target.role==='admin'&&!active&&activeAdmins.length<=1){showToast?.('Não é possível suspender o último administrador ativo.');return}
    try{await services().adminAccess.setActive(uid,active);showToast?.(active?'Acesso reativado.':'Acesso suspenso.');await loadManagers()}catch(error){console.error(error);showToast?.('Não foi possível alterar o acesso.')}
  };
  window.sendAdminReset=async function(uid){
    if(!isAdmin())return;const row=(window.__oleiroManagerRows||[]).find(x=>x.id===uid);if(!row?.email)return;
    try{await window.OleiroAuth.sendPasswordReset(row.email);showToast?.('E-mail para definir a senha enviado.')}catch(error){console.error(error);showToast?.(error.message||'Não foi possível enviar o e-mail.')}
  };
  styles();
})();