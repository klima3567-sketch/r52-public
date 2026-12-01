(function(){
  'use strict';
  const t=document.getElementById('access-context');
  const settings=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.content.textContent.trim()),c=>c.charCodeAt(0))));
  t.remove();
  const callbacks=new Map();let sequence=0;
  const tell=(type,data={})=>parent.postMessage({app:'etalon-view',type,...data},settings.parentOrigin);
  window.etalonAccess={
    view:settings.view,
    notes:settings.notes,
    navigate(view){this.view=view;tell('navigate',{view});},
    lock(){tell('lock');},
    download(){tell('download');},
    save(id,edit){
      const request=++sequence;
      return new Promise(resolve=>{
        const timer=setTimeout(()=>{callbacks.delete(request);resolve(false);},5000);
        callbacks.set(request,ok=>{clearTimeout(timer);resolve(ok);});tell('save',{request,id,edit});
      });
    }
  };
  window.addEventListener('message',e=>{
    const msg=e.data;
    if(e.source!==parent||e.origin!==settings.parentOrigin||!msg||msg.app!=='etalon-view')return;
    if(msg.type==='view'){window.etalonAccess.view=msg.view;window.dispatchEvent(new Event('etalon-view-change'));}
    if(msg.type==='saved'){const callback=callbacks.get(msg.request);callbacks.delete(msg.request);if(callback)callback(!!msg.ok);}
  });
})();
