/* Login */
(function registerLoginTranslations(){
  if(typeof OLEIRO_TRANSLATIONS==='undefined')return;
  Object.assign(OLEIRO_TRANSLATIONS.en,{
    'Acesso à Casa do Oleiro':'Access to Casa do Oleiro',
    'Voluntariado com propósito':'Volunteering with purpose',
    'SEU ESPAÇO NA CASA':'YOUR PLACE AT THE HOUSE',
    'Servir começa com cuidado.':'Serving starts with care.',
    'Planejamento, estadia e rotina em um único lugar.':'Planning, stay and routine in one place.',
    'Pode entrar. Estou de olho por aqui.':'Come in. I am keeping an eye on things here.',
    'Acompanhando seu e-mail…':'Following your email…',
    'Prometo não olhar.':'I promise I will not look.',
    'Só uma espiadinha.':'Just a quick peek.',
    'Bem-vindo':'Welcome',
    'Bem-vindo de volta':'Welcome back',
    'Entre com seu e-mail e senha para continuar.':'Enter your email and password to continue.',
    'Email':'Email',
    'seuemail@exemplo.com':'youremail@example.com',
    'É segredo':'It is a secret',
    'Esqueci minha senha':'Forgot my password',
    'Acesso protegido':'Protected access',
    'Entrando...':'Signing in...',
    'Carregando informações':'Loading information',
    'Mostrar senha':'Show password',
    'Ocultar senha':'Hide password',
    'Informe seu e-mail para recuperar a senha.':'Enter your email to recover your password.',
    'Recuperação de senha indisponível. Atualize a página e tente novamente.':'Password recovery is unavailable. Refresh the page and try again.',
    'Se este e-mail estiver cadastrado, você receberá uma mensagem para definir uma nova senha.':'If this email is registered, you will receive a message to set a new password.',
    'Não foi possível enviar o e-mail de recuperação.':'The recovery email could not be sent.',
    'Autenticação indisponível. Atualize a página e tente novamente.':'Authentication is unavailable. Refresh the page and try again.',
    'Sessão inválida.':'Invalid session.',
    'Não foi possível entrar.':'Unable to sign in.'
  });
  Object.assign(OLEIRO_TRANSLATIONS.es,{
    'Acesso à Casa do Oleiro':'Acceso a Casa do Oleiro',
    'Voluntariado com propósito':'Voluntariado con propósito',
    'SEU ESPAÇO NA CASA':'TU ESPACIO EN LA CASA',
    'Servir começa com cuidado.':'Servir empieza con cuidado.',
    'Planejamento, estadia e rotina em um único lugar.':'Planificación, estadía y rutina en un solo lugar.',
    'Pode entrar. Estou de olho por aqui.':'Adelante. Estoy pendiente por aquí.',
    'Acompanhando seu e-mail…':'Siguiendo tu correo…',
    'Prometo não olhar.':'Prometo no mirar.',
    'Só uma espiadinha.':'Solo un vistazo.',
    'Bem-vindo':'Bienvenido',
    'Bem-vindo de volta':'Bienvenido de nuevo',
    'Entre com seu e-mail e senha para continuar.':'Ingresa tu correo y contraseña para continuar.',
    'Email':'Correo electrónico',
    'seuemail@exemplo.com':'tucorreo@ejemplo.com',
    'É segredo':'Es secreto',
    'Esqueci minha senha':'Olvidé mi contraseña',
    'Acesso protegido':'Acceso protegido',
    'Entrando...':'Ingresando...',
    'Carregando informações':'Cargando información',
    'Mostrar senha':'Mostrar contraseña',
    'Ocultar senha':'Ocultar contraseña',
    'Informe seu e-mail para recuperar a senha.':'Ingresa tu correo para recuperar la contraseña.',
    'Recuperação de senha indisponível. Atualize a página e tente novamente.':'La recuperación de contraseña no está disponible. Actualiza la página e inténtalo de nuevo.',
    'Se este e-mail estiver cadastrado, você receberá uma mensagem para definir uma nova senha.':'Si este correo está registrado, recibirás un mensaje para definir una nueva contraseña.',
    'Não foi possível enviar o e-mail de recuperação.':'No fue posible enviar el correo de recuperación.',
    'Autenticação indisponível. Atualize a página e tente novamente.':'La autenticación no está disponible. Actualiza la página e inténtalo de nuevo.',
    'Sessão inválida.':'Sesión inválida.',
    'Não foi possível entrar.':'No fue posible ingresar.'
  });
  Object.assign(OLEIRO_TRANSLATIONS.en,{
    'Entre com sua conta autorizada para continuar.':'Sign in with your authorized account to continue.',
    'Continuar com Google':'Continue with Google',
    'Continuar com e-mail':'Continue with email',
    'ou':'or',
    'Preparando seu espaço...':'Getting your space ready...',
    'Conectando ao Google...':'Connecting to Google...',
    'Ocultar acesso por e-mail':'Hide email sign-in',
    'Fechar opções de idioma':'Close language options',
    'Vincular Google com senha':'Link Google with password',
    'Autenticação Google indisponível. Atualize a página e tente novamente.':'Google sign-in is unavailable. Refresh the page and try again.',
    'Não foi possível validar seu acesso.':'We could not verify your access.',
    'Não foi possível concluir o acesso.':'Unable to complete sign-in.',
    'Não foi possível entrar com Google.':'Unable to sign in with Google.'
  });
  Object.assign(OLEIRO_TRANSLATIONS.es,{
    'Entre com sua conta autorizada para continuar.':'Inicia sesión con tu cuenta autorizada para continuar.',
    'Continuar com Google':'Continuar con Google',
    'Continuar com e-mail':'Continuar con correo electrónico',
    'ou':'o',
    'Preparando seu espaço...':'Preparando tu espacio...',
    'Conectando ao Google...':'Conectando con Google...',
    'Ocultar acesso por e-mail':'Ocultar acceso por correo electrónico',
    'Fechar opções de idioma':'Cerrar opciones de idioma',
    'Vincular Google com senha':'Vincular Google con contraseña',
    'Autenticação Google indisponível. Atualize a página e tente novamente.':'El inicio de sesión con Google no está disponible. Actualiza la página e inténtalo de nuevo.',
    'Não foi possível validar seu acesso.':'No pudimos verificar tu acceso.',
    'Não foi possível concluir o acesso.':'No fue posible completar el inicio de sesión.',
    'Não foi possível entrar com Google.':'No fue posible iniciar sesión con Google.'
  });
})();

setLanguage=function(lang){const next=typeof normalizeOleiroLanguage==='function'?(normalizeOleiroLanguage(lang)||'pt'):lang;localStorage.setItem('oleiro-language',next);if(typeof closeLanguageModal==='function')closeLanguageModal();location.reload();};

let loginTransitionTimer=null;
function destinationFor(role){if(role==='manager')return 'admin/';if(role==='volunteer')return 'portal/';return 'index.html'}
function startLoginTransition(role){if(loginTransitionTimer)return;const overlay=document.getElementById('loginLoading');const button=document.getElementById('loginButton');if(button)button.disabled=true;if(overlay)overlay.hidden=false;loginTransitionTimer=setTimeout(()=>{location.href=destinationFor(role)},850)}
async function handleLogin(){
  const email=document.getElementById('email')?.value.trim()||'';
  const password=document.getElementById('password')?.value||'';
  if(!window.OleiroAuth||typeof window.OleiroAuth.signIn!=='function')return showLoginMessage('Autenticação indisponível. Atualize a página e tente novamente.');
  try{
    const session=await window.OleiroAuth.signIn({email,password});
    if(!session?.role)throw new Error('Sessão inválida.');
    return startLoginTransition(session.role);
  }catch(error){return showLoginMessage(error?.message||'Não foi possível entrar.')}
}
async function handleForgotPassword(){
  const email=document.getElementById('email')?.value.trim()||'';const button=document.getElementById('forgotPasswordButton');
  if(!email)return showLoginMessage('Informe seu e-mail para recuperar a senha.');
  if(!window.OleiroAuth||typeof window.OleiroAuth.sendPasswordReset!=='function')return showLoginMessage('Recuperação de senha indisponível. Atualize a página e tente novamente.');
  try{
    if(button)button.disabled=true;
    await window.OleiroAuth.sendPasswordReset(email);
    showLoginMessage('Se este e-mail estiver cadastrado, você receberá uma mensagem para definir uma nova senha.');
  }catch(error){showLoginMessage(error?.message||'Não foi possível enviar o e-mail de recuperação.')}finally{if(button)button.disabled=false}
}
function showLoginMessage(text){const el=document.getElementById('loginMessage');if(!el)return;el.textContent=typeof translateText==='function'?translateText(text):text;el.hidden=false}

/* Se o Firebase já possui uma sessão válida, a raiz funciona como entrada do app
   e não obriga o usuário a atravessar a tela de login novamente. */
(async function resumeAuthenticatedSession(){
  if(!window.OleiroAuth||typeof window.OleiroAuth.currentSession!=='function')return;
  try{
    const redirected=typeof window.OleiroAuth.completeGoogleRedirect==='function'
      ?await window.OleiroAuth.completeGoogleRedirect():null;
    if(redirected?.role){startLoginTransition(redirected.role);return}
    const session=await window.OleiroAuth.currentSession();
    if(!session?.role)return;
    location.replace(destinationFor(session.role));
  }catch(error){
    if(error?.code==='oleiro/google-link-required')prepareGoogleLinkFallback(error.email);
    if(error?.code==='oleiro/offline'||error?.code==='oleiro/timeout'||String(error?.code||'').startsWith('auth/')||['oleiro/not-released','oleiro/inactive','oleiro/homologation-domain','oleiro/google-link-required'].includes(error?.code))
      showLoginMessage(error?.message||'Não foi possível concluir o acesso.',{error:true});
  }
})();

/* Vaso de barro: olhos seguem o ponteiro no desktop e os campos no touch. */
(function interactiveClayLogin(){
  const mascot=document.getElementById('loginMascot');
  const caption=document.getElementById('loginMascotCaption');
  const email=document.getElementById('email');
  const password=document.getElementById('password');
  if(!mascot||!email||!password)return;

  const finePointer=!!window.matchMedia?.('(hover:hover) and (pointer:fine)').matches;
  const tr=value=>typeof translateText==='function'?translateText(value):value;
  const captions={idle:'Pode entrar. Estou de olho por aqui.',email:'Acompanhando seu e-mail…',secret:'Prometo não olhar.',peek:'Só uma espiadinha.'};

  function setCaption(key){if(caption)caption.textContent=tr(captions[key]||captions.idle)}
  function setEyes(x=0,y=0){mascot.style.setProperty('--look-x',`${x.toFixed(2)}px`);mascot.style.setProperty('--look-y',`${y.toFixed(2)}px`)}
  function resetEyes(){setEyes(0,0)}
  function clearModes(){mascot.classList.remove('is-email','is-secret','is-peeking')}

  function trackPointer(event){
    if(!finePointer||mascot.classList.contains('is-secret'))return;
    const face=mascot.querySelector('.pot-face')||mascot;
    const rect=face.getBoundingClientRect();
    const cx=rect.left+rect.width/2,cy=rect.top+rect.height/2;
    const dx=event.clientX-cx,dy=event.clientY-cy;
    const distance=Math.max(1,Math.hypot(dx,dy));
    const strength=Math.min(1,distance/230);
    setEyes((dx/distance)*5.5*strength,(dy/distance)*4*strength);
  }

  function trackEmailTouch(){
    if(finePointer)return;
    const value=String(email.value||'');
    const caret=Number.isFinite(email.selectionStart)?email.selectionStart:value.length;
    const denominator=Math.max(8,Math.min(30,value.length+6));
    const ratio=Math.max(0,Math.min(1,caret/denominator));
    setEyes(-4+(ratio*8),value.length>18?1:0);
  }

  function emailMode(){
    clearModes();mascot.classList.add('is-email');
    if(!finePointer)trackEmailTouch();
    setCaption('email');
  }
  function passwordMode(){
    clearModes();
    const visible=password.type==='text';
    mascot.classList.add(visible?'is-peeking':'is-secret');
    if(!visible)resetEyes();
    setCaption(visible?'peek':'secret');
  }
  function idleMode(){
    clearModes();
    if(!finePointer)resetEyes();
    setCaption('idle');
  }
  function syncFocus(){
    if(document.activeElement===email)return emailMode();
    if(document.activeElement===password)return passwordMode();
    idleMode();
  }

  if(finePointer)window.addEventListener('pointermove',trackPointer,{passive:true});
  email.addEventListener('focus',emailMode);
  email.addEventListener('input',()=>{emailMode();trackEmailTouch()});
  email.addEventListener('keyup',trackEmailTouch);
  email.addEventListener('click',trackEmailTouch);
  email.addEventListener('blur',()=>setTimeout(syncFocus,0));
  password.addEventListener('focus',passwordMode);
  password.addEventListener('input',passwordMode);
  password.addEventListener('blur',()=>setTimeout(syncFocus,0));

  document.addEventListener('click',event=>{if(event.target.closest?.('.password-visibility'))requestAnimationFrame(passwordMode)});
  [email,password].forEach(input=>input.addEventListener('keydown',event=>{if(event.key!=='Enter')return;event.preventDefault();document.getElementById('loginButton')?.click()}));

  idleMode();
})();

/* Login validation, password visibility and busy-state behavior. */
(function round3Login(){
  const tr=value=>typeof translateText==='function'?translateText(value):value;
  function fieldFor(id){return document.getElementById(id)?.closest('.field')||null}
  function clearInvalid(){['email','password'].forEach(id=>fieldFor(id)?.classList.remove('is-invalid'));const message=document.getElementById('loginMessage');message?.classList.remove('login-error')}
  function markInvalid(ids){ids.forEach(id=>fieldFor(id)?.classList.add('is-invalid'))}

  const password=document.getElementById('password');
  if(password&&!password.parentElement?.classList.contains('password-input-wrap')){
    const wrap=document.createElement('div');wrap.className='password-input-wrap';password.parentNode.insertBefore(wrap,password);wrap.appendChild(password);
    const toggle=document.createElement('button');toggle.type='button';toggle.className='password-visibility';toggle.setAttribute('aria-label',tr('Mostrar senha'));toggle.innerHTML='<i class="fa-regular fa-eye"></i>';
    toggle.addEventListener('click',()=>{const visible=password.type==='text';password.type=visible?'password':'text';toggle.setAttribute('aria-label',tr(visible?'Mostrar senha':'Ocultar senha'));toggle.innerHTML=`<i class="fa-regular ${visible?'fa-eye':'fa-eye-slash'}"></i>`;password.focus()});wrap.appendChild(toggle);
  }
  document.getElementById('email')?.addEventListener('input',clearInvalid);
  document.getElementById('password')?.addEventListener('input',clearInvalid);

  destinationFor=function(role){if(role==='manager')return 'admin/';if(role==='volunteer')return 'portal/';return 'index.html'};
  startLoginTransition=function(role){if(loginTransitionTimer)return;const overlay=document.getElementById('loginLoading'),button=document.getElementById('loginButton');if(button)button.disabled=true;if(overlay)overlay.hidden=false;loginTransitionTimer=setTimeout(()=>{location.href=destinationFor(role)},520)};

  showLoginMessage=function(text,options={}){const el=document.getElementById('loginMessage');if(!el)return;el.textContent=tr(text);el.hidden=false;el.classList.toggle('login-error',options.error===true)};

  handleLogin=async function(){
    clearInvalid();const email=document.getElementById('email')?.value.trim()||'',passwordValue=document.getElementById('password')?.value||'';
    if(!email||!passwordValue){const missing=[];if(!email)missing.push('email');if(!passwordValue)missing.push('password');markInvalid(missing);return showLoginMessage('Informe e-mail e senha.',{error:true})}
    if(!window.OleiroAuth||typeof window.OleiroAuth.signIn!=='function')return showLoginMessage('Autenticação indisponível. Atualize a página e tente novamente.',{error:true});
    try{const session=await window.OleiroAuth.signIn({email,password:passwordValue});if(!session?.role)throw new Error('Sessão inválida.');return startLoginTransition(session.role)}catch(error){if(error?.code==='oleiro/invalid-credential')markInvalid(['email','password']);return showLoginMessage(error?.message||'Não foi possível entrar.',{error:true})}
  };

  handleForgotPassword=async function(){
    clearInvalid();const email=document.getElementById('email')?.value.trim()||'',button=document.getElementById('forgotPasswordButton');
    if(!email){markInvalid(['email']);return showLoginMessage('Informe seu e-mail para recuperar a senha.',{error:true})}
    if(!window.OleiroAuth||typeof window.OleiroAuth.sendPasswordReset!=='function')return showLoginMessage('Recuperação de senha indisponível. Atualize a página e tente novamente.',{error:true});
    try{if(button)button.disabled=true;await window.OleiroAuth.sendPasswordReset(email);showLoginMessage('Se este e-mail estiver cadastrado, você receberá uma mensagem para definir uma nova senha.')}catch(error){showLoginMessage(error?.message||'Não foi possível enviar o e-mail de recuperação.',{error:true})}finally{if(button)button.disabled=false}
  };
})();

(function round4Login(){
  let messageTimer=null;
  const tr=value=>typeof translateText==='function'?translateText(value):value;

  function fieldFor(id){return document.getElementById(id)?.closest('.field')||null}
  function hideLoginMessage(){
    clearTimeout(messageTimer);messageTimer=null;
    const el=document.getElementById('loginMessage');if(!el)return;
    el.hidden=true;el.textContent='';el.classList.remove('login-error');
  }
  function clearInvalidAndMessage(){
    ['email','password'].forEach(id=>fieldFor(id)?.classList.remove('is-invalid'));
    hideLoginMessage();
  }
  function markInvalid(ids){ids.forEach(id=>fieldFor(id)?.classList.add('is-invalid'))}
  function setLoginBusy(busy){
    const button=document.getElementById('loginButton');if(!button)return;
    button.disabled=!!busy;button.classList.toggle('is-loading',!!busy);
    button.innerHTML=busy
      ?`<i class="fa-solid fa-circle-notch"></i><span>${tr('Entrando...')}</span>`
      :`<span>${tr('Entrar')}</span><i class="fa-solid fa-arrow-right"></i>`;
  }

  ['email','password'].forEach(id=>{
    const input=document.getElementById(id);input?.addEventListener('input',clearInvalidAndMessage);input?.addEventListener('focus',()=>{if(fieldFor(id)?.classList.contains('is-invalid'))clearInvalidAndMessage()});
  });

  showLoginMessage=function(text,options={}){
    const el=document.getElementById('loginMessage');if(!el)return;
    clearTimeout(messageTimer);
    el.textContent=tr(text);
    el.hidden=false;el.classList.toggle('login-error',options.error===true);
    if(options.error===true)messageTimer=setTimeout(hideLoginMessage,3000);
  };

  handleLogin=async function(){
    clearInvalidAndMessage();
    const email=document.getElementById('email')?.value.trim()||'';
    const passwordValue=document.getElementById('password')?.value||'';
    if(!email||!passwordValue){const missing=[];if(!email)missing.push('email');if(!passwordValue)missing.push('password');markInvalid(missing);return showLoginMessage('Informe e-mail e senha.',{error:true})}
    if(!window.OleiroAuth||typeof window.OleiroAuth.signIn!=='function')return showLoginMessage('Autenticação indisponível. Atualize a página e tente novamente.',{error:true});
    setLoginBusy(true);
    try{
      const session=await window.OleiroAuth.signIn({email,password:passwordValue});
      if(!session?.role)throw new Error('Sessão inválida.');
      return startLoginTransition(session.role);
    }catch(error){
      setLoginBusy(false);
      if(error?.code==='oleiro/invalid-credential')markInvalid(['email','password']);
      return showLoginMessage(error?.message||'Não foi possível entrar.',{error:true});
    }
  };
})();

function prepareGoogleLinkFallback(email){
  const tr=value=>typeof translateText==='function'?translateText(value):value;
  const form=document.getElementById('emailLoginForm'),toggle=document.getElementById('emailLoginToggle'),input=document.getElementById('email');
  if(form)form.hidden=false;
  if(toggle){toggle.setAttribute('aria-expanded','true');toggle.textContent=tr('Vincular Google com senha')}
  if(input&&email){input.value=email;input.readOnly=true}
  document.getElementById('password')?.focus({preventScroll:true});
}

/* Login Google e expansão do acesso por e-mail. */
(function googleFirstLogin(){
  const tr=value=>typeof translateText==='function'?translateText(value):value;
  const googleButton=document.getElementById('googleLoginButton');
  const emailToggle=document.getElementById('emailLoginToggle');
  const emailForm=document.getElementById('emailLoginForm');
  emailForm?.addEventListener('submit',event=>{event.preventDefault();handleLogin()});
  if(emailToggle&&emailForm){
    emailToggle.addEventListener('click',()=>{
      const opening=emailForm.hidden;
      emailForm.hidden=!opening;
      emailToggle.setAttribute('aria-expanded',String(opening));
      emailToggle.textContent=tr(opening?'Ocultar acesso por e-mail':'Continuar com e-mail');
      if(opening)document.getElementById('email')?.focus({preventScroll:true});
    });
  }
  window.handleGoogleLogin=async function(){
    if(!window.OleiroAuth||typeof window.OleiroAuth.signInWithGoogle!=='function')
      return showLoginMessage('Autenticação Google indisponível. Atualize a página e tente novamente.',{error:true});
    if(googleButton){googleButton.disabled=true;googleButton.classList.add('is-loading');googleButton.innerHTML=`<i class="fa-solid fa-circle-notch fa-spin"></i><span>${tr('Conectando ao Google...')}</span>`}
    try{
      const session=await window.OleiroAuth.signInWithGoogle();
      if(session?.redirecting)return;
      if(!session?.role)throw new Error('Não foi possível validar seu acesso.');
      return startLoginTransition(session.role);
    }catch(error){
      if(error?.code==='oleiro/google-link-required')prepareGoogleLinkFallback(error.email);
      showLoginMessage(error?.message||'Não foi possível entrar com Google.',{error:true});
    }finally{
      if(googleButton&&!loginTransitionTimer){
        googleButton.disabled=false;googleButton.classList.remove('is-loading');
        googleButton.innerHTML=`<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.91c-.58 2.96-2.26 5.48-4.76 7.18l7.73 6C44.39 37.93 46.98 31.8 46.98 24.55z"/><path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.15 1.45-4.91 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg><span>${tr('Continuar com Google')}</span>`;
      }
    }
  };
})();

setTimeout(()=>document.getElementById('loginSplash')?.classList.add('is-hidden'),650);
