(function initOleiroLoading(){
  let active=0;
  let startupHeld=true;
  let holds=1;
  function element(){return document.getElementById('globalLoading')}
  function show(){const el=element();if(el)el.hidden=false}
  function hide(){if(holds>0)return;const el=element();if(el)el.hidden=true}
  function hold(){holds+=1;show();let released=false;return ()=>{if(released)return;released=true;holds=Math.max(0,holds-1);if(holds===0&&active===0)hide()}}
  function releaseStartup(){if(!startupHeld)return;startupHeld=false;holds=Math.max(0,holds-1);if(holds===0&&active===0)hide()}
  async function run(task,delay=600){
    active+=1;
    let shown=false;
    const timer=setTimeout(()=>{if(active>0){shown=true;show()}},Math.max(0,Number(delay)||0));
    try{return await Promise.resolve().then(()=>typeof task==='function'?task():task)}
    finally{
      clearTimeout(timer);active=Math.max(0,active-1);
      if(active===0){if(shown)hide();else hide()}
    }
  }
  window.OleiroLoading={run,show,hide,hold,releaseStartup};
})();
