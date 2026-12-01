(function initOleiroLoading(){
  let active=0;
  let startupHeld=true;
  let startupTimer=null;
  let holds=1;
  function element(){return document.getElementById('globalLoading')}
  function show(){const el=element();if(el)el.hidden=false}
  function hide(){if(holds>0)return;const el=element();if(el)el.hidden=true}
  function hold(){holds+=1;show();let released=false;return ()=>{if(released)return;released=true;holds=Math.max(0,holds-1);if(holds===0&&active===0)hide()}}
  function releaseStartup(){
    if(!startupHeld)return;
    startupHeld=false;
    if(startupTimer!==null){clearTimeout(startupTimer);startupTimer=null}
    holds=Math.max(0,holds-1);
    if(holds===0&&active===0)hide();
  }
  async function run(task,delay=600){
    active+=1;
    let shown=false;
    const timer=setTimeout(()=>{if(active>0){shown=true;show()}},Math.max(0,Number(delay)||0));
    try{return await Promise.resolve().then(()=>typeof task==='function'?task():task)}
    finally{
      clearTimeout(timer);active=Math.max(0,active-1);
      if(active===0)hide();
    }
  }
  /* A tela autenticada tem seus próprios estados de conteúdo. Só exibe o overlay
     global se a inicialização realmente demorar; evita dois skeletons em sequência. */
  startupTimer=setTimeout(()=>{startupTimer=null;if(startupHeld&&holds>0)show()},280);
  window.OleiroLoading={run,show,hide,hold,releaseStartup};
})();