(function(){
  'use strict';
  const $=id=>document.getElementById(id);
  const entry=$('entry'),form=$('login'),account=$('account'),pass=$('pass'),enter=$('enter'),message=$('message'),workspace=$('workspace');
  const enc=new TextEncoder(),dec=new TextDecoder();
  const vault=JSON.parse($('sealed').textContent);
  const routes=new Set(['overview','marketing','sales','directions','control','assistant','archive','system']);
  const storageId='etalon-pages-demo-edits-v1:'+vault.salt;
  const bundleContext=enc.encode('etalon/report-package/v1');
  const notesContext=enc.encode('etalon/local-demo-notes/v1');
  let session=null,opening=0,pending=Promise.resolve();
  function base64(bytes){
    let binary='';
    for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
    return btoa(binary);
  }
  function bytes(text){return Uint8Array.from(atob(text),c=>c.charCodeAt(0));}
  function revealPassword(on){
    pass.type=on?'text':'password';
    $('show').setAttribute('aria-label',on?'Скрыть пароль':'Показать пароль');
    $('show').setAttribute('aria-pressed',String(on));
  }
  function lock(focus=true){
    opening++;
    const prior=session;session=null;
    if(prior?.frame)prior.frame.remove();
    workspace.replaceChildren();workspace.hidden=true;entry.hidden=false;
    form.reset();revealPassword(false);enter.disabled=false;enter.textContent='Войти';message.textContent='';
    document.title='Вход в отчётность · Эталон';
    if(focus){try{history.replaceState(null,'',location.pathname+location.search);}catch{}account.focus();}
  }
  async function derive(username,secret){
    const material=enc.encode(username.trim().normalize('NFKC').toLowerCase()+'\0'+secret);
    const input=await crypto.subtle.importKey('raw',material,'PBKDF2',false,['deriveKey']);
    material.fill(0);
    return crypto.subtle.deriveKey({name:'PBKDF2',salt:bytes(vault.salt),iterations:vault.iterations,hash:'SHA-256'},input,{name:'AES-GCM',length:256},false,['decrypt','encrypt']);
  }
  async function readNotes(key){
    const raw=localStorage.getItem(storageId);
    if(!raw)return {};
    const saved=JSON.parse(raw);
    const text=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(saved.iv),additionalData:notesContext},key,bytes(saved.body));
    return JSON.parse(dec.decode(text));
  }
  async function saveNote(active,id,edit){
    // Each write merges the last on-disk snapshot. Web Locks serialize open tabs.
    const save=async()=>{
      if(active!==session)return false;
      const state=await readNotes(active.key);
      state[id]=edit;
      const iv=crypto.getRandomValues(new Uint8Array(12));
      const body=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:notesContext},active.key,enc.encode(JSON.stringify(state)));
      if(active!==session)return false;
      localStorage.setItem(storageId,JSON.stringify({iv:base64(iv),body:base64(new Uint8Array(body))}));
      return true;
    };
    return navigator.locks? navigator.locks.request(storageId,save):save();
  }
  function route(){const value=location.hash.slice(1);return routes.has(value)?value:'overview';}
  function send(active,msg){
    // The sandboxed child has an opaque origin. No keys or credentials are sent.
    if(active===session)active.frame.contentWindow?.postMessage({app:'etalon-view',...msg},'*');
  }
  function mount(pack,key,notes){
    const frame=document.createElement('iframe');
    frame.title='Управленческая отчётность Эталона';
    frame.setAttribute('sandbox','allow-scripts allow-downloads allow-popups allow-popups-to-escape-sandbox');
    frame.referrerPolicy='no-referrer';
    const initial=base64(enc.encode(JSON.stringify({parentOrigin:location.origin,view:route(),notes})));
    const markup=pack.page.replace('@@ETALON_SESSION_CONFIG@@',initial);
    session={key,frame,demo:pack.demo};
    frame.srcdoc=markup;
    workspace.replaceChildren(frame);entry.hidden=true;workspace.hidden=false;
    form.reset();revealPassword(false);
    document.title='Управленческая отчётность · Эталон';
  }
  $('show').addEventListener('click',()=>revealPassword(pass.type==='password'));
  form.addEventListener('submit',async e=>{
    e.preventDefault();if(enter.disabled||session)return;
    const run=++opening;enter.disabled=true;enter.textContent='Открываем отчётность…';message.textContent='';
    let key,plain;
    try{
      key=await derive(account.value,pass.value);
      plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(vault.iv),additionalData:bundleContext},key,bytes(vault.body));
    }catch{
      if(run!==opening)return;
      pass.value='';revealPassword(false);message.textContent='Неверный логин или пароль.';enter.disabled=false;enter.textContent='Войти';pass.focus();return;
    }
    try{
      const data=new Blob([plain]).stream().pipeThrough(new DecompressionStream('gzip'));
      const pack=await new Response(data).json();
      let notes={};try{notes=await readNotes(key);}catch{}
      if(run===opening)mount(pack,key,notes);
    }catch{
      if(run===opening)message.textContent='Не удалось открыть отчёт. Обновите страницу или используйте современный браузер.';
    }finally{
      if(plain)new Uint8Array(plain).fill(0);
      if(run===opening){enter.disabled=false;enter.textContent='Войти';}
    }
  });
  window.addEventListener('message',e=>{
    const active=session,m=e.data;
    if(!active||e.source!==active.frame.contentWindow||e.origin!=='null'||!m||m.app!=='etalon-view')return;
    if(m.type==='lock'){lock();return;}
    if(m.type==='navigate'&&routes.has(m.view)){
      if(route()!==m.view)history.pushState(null,'','#'+m.view);
      return;
    }
    if(m.type==='download'){
      const url=URL.createObjectURL(new Blob([active.demo],{type:'text/html;charset=utf-8'}));
      const a=document.createElement('a');a.href=url;a.download='Etalon_Management_Demo.html';document.body.appendChild(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(url),15000);return;
    }
    if(m.type==='save'&&Number.isSafeInteger(m.request)&&/^С-\d{1,8}$/u.test(m.id)&&m.edit&&typeof m.edit.note==='string'&&m.edit.note.length<=180&&Number.isInteger(m.edit.due)){
      pending=pending.then(()=>saveNote(active,m.id,{note:m.edit.note,due:m.edit.due})).then(ok=>send(active,{type:'saved',request:m.request,ok})).catch(()=>send(active,{type:'saved',request:m.request,ok:false}));
    }
  });
  window.addEventListener('popstate',()=>{if(session)send(session,{type:'view',view:route()});});
  window.addEventListener('pagehide',()=>lock(false));
  window.addEventListener('pageshow',e=>{if(e.persisted)lock(false);});
  if(window.top!==window.self){
    form.hidden=true;const link=$('open-alone');link.href=location.href;link.hidden=false;
  }else if(!window.isSecureContext||!crypto.subtle||typeof DecompressionStream==='undefined'){
    enter.disabled=true;message.textContent='Для входа нужен современный браузер и адрес HTTPS.';
  }
})();
