/* Preferência de aparência compartilhada: Sistema, Claro ou Escuro. */
(function(){
 const valid=['system','light','dark'];let preference=valid.includes(state.themePreference)?state.themePreference:'system';
 const media=window.matchMedia?.('(prefers-color-scheme: dark)');
 function apply(){const dark=preference==='dark'||(preference==='system'&&!!media?.matches);state.themePreference=preference;state.theme=dark?'dark':'light';document.documentElement.classList.toggle('dark',dark);document.documentElement.dataset.themePreference=preference;}
 window.setThemePreference=function(value){if(!valid.includes(value))return;preference=value;try{localStorage.setItem('oleiro-theme',value)}catch{}apply();};
 /* Listener centralizado e registrado antes da montagem das telas: não depende
    do carregamento tardio do módulo do Portal nem de handlers inline. */
 document.addEventListener('click',event=>{
   const button=event.target?.closest?.('.portal-theme-switch [data-theme-choice]');
   if(!button)return;
   event.preventDefault();
   window.setThemePreference(button.dataset.themeChoice);
   document.querySelectorAll('.portal-theme-switch [data-theme-choice]').forEach(item=>{
     const selected=item.dataset.themeChoice===button.dataset.themeChoice;
     item.classList.toggle('active',selected);
     item.setAttribute('aria-pressed',String(selected));
   });
 },true);
 media?.addEventListener?.('change',()=>{if(preference==='system')apply()});
 apply();
})();