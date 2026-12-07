'use strict';

const menu = document.querySelector('.menu-toggle');
const nav = document.getElementById('site-nav');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.dataset.open = String(open);
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click', (event) => { if (event.target.closest('a')) setMenu(false); });
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});

const filters = [...document.querySelectorAll('[data-hall-filter]')];
if (filters.length) {
  const cards = [...document.querySelectorAll('[data-hall-types]')];
  const count = document.querySelector('#hall-count');
  function selectFilter(value) {
    filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.hallFilter === value)));
    cards.forEach(card => {
      card.hidden = value !== 'all' && !card.dataset.hallTypes.split(' ').includes(value);
    });
    count.textContent = `Вариантов: ${cards.filter(card => !card.hidden).length}`;
  }
  filters.forEach(button => button.addEventListener('click', () => selectFilter(button.dataset.hallFilter)));
  const preset = new URLSearchParams(location.search).get('type');
  if (filters.some(button => button.dataset.hallFilter === preset)) selectFilter(preset);
}

const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const site=new URL(document.body.dataset.root,location.href);
const [kind,slug]=document.body.dataset.path.split('/');
const search=new URLSearchParams(location.search);
const eventId=kind==='events'&&slug?slug:search.get('event');
const hallId=kind==='halls'&&slug?slug:search.get('hall');
const header=$('.site-header'),hero=$('.cinema');
function navScroll(){
  header.classList.toggle('solid',hero ? hero.getBoundingClientRect().top < -30 : scrollY>34);
  document.body.classList.toggle('past',!hero||hero.getBoundingClientRect().bottom<innerHeight-170);
}
navScroll();addEventListener('scroll',navScroll,{passive:true});addEventListener('resize',navScroll);
document.addEventListener('click',e=>{if(!header.contains(e.target))setMenu(false)});
function contextual(){
 const group=filters.find(el=>el.getAttribute('aria-pressed')==='true')?.dataset.hallFilter;
 const ev=group?(group==='all'?'':group):eventId;
 for(const a of $$('a[href]')){
  const url=new URL(a.dataset.original||a.href,location.href);
  if(!url.href.startsWith(site.href)||a.closest('.journey-next')||a.getAttribute('href').startsWith('#'))continue;
  const dest=url.pathname.slice(site.pathname.length),req=dest==='request/';
  if(!req&&!dest.startsWith('halls/'))continue;
  if(!a.dataset.original)a.dataset.original=a.href;
  const q=url.searchParams;
  if(ev&&/^(corporate|wedding|conference|banquet|graduation|birthday)$/.test(ev)&&!q.has('event'))q.set('event',ev);
  if(req&&hallId&&!q.has('hall')&&!q.has('halls'))q.set('hall',hallId);
  if(dest==='halls/'&&ev&&!q.has('type'))q.set('type',ev);
  for(const key of ['guests','date','seat','extras'])if(search.has(key)&&!q.has(key))q.set(key,search.get(key));
  a.href=url.href;
 }
}
if(kind!=='request')contextual();
filters.forEach(el=>el.addEventListener('click',()=>{
 const next=new URL(location.href),val=el.dataset.hallFilter;
 next.searchParams.delete('event');
 if(val==='all')next.searchParams.delete('type');else next.searchParams.set('type',val);
 history.replaceState(null,'',next);contextual()
}));
function swipe(element,show){
 let first;
 element.addEventListener('touchstart',e=>{first=e.touches.length===1?e.touches[0]:null},{passive:true});
 element.addEventListener('touchend',e=>{if(!first)return;
  const dx=e.changedTouches[0].clientX-first.clientX,dy=e.changedTouches[0].clientY-first.clientY;
  if(Math.abs(dx)>48&&Math.abs(dx)>1.4*Math.abs(dy))show(dx<0?1:-1);
  first=null;
 },{passive:true});
}
if(hero){
 const reel=$('.reel'),slides=$$('.still'),thumbs=$$('.sprockets button'),last=slides.length-1;
 const title=$('.cine-text h1'),desc=$('.cine-text p'),label=$('.slide-label'),number=$('.frame-num'),cta=$('.cine-actions .button'),visit=$('.cine-actions .visit');
 const baseText=[title.innerHTML,desc.innerHTML];
 const rooms=[
  baseText,
  ['Большой<br><em>белый зал</em>','До 300 гостей при рассадке рядами. Сцена, LED-экран и свет для конференций и церемоний.'],
  ['Ресторан<br><em>«Элемент»</em>','Банкет со своей программой. В зале есть сцена для выступлений, бар и танцпол.'],
  ['Панорамный<br><em>лаундж</em>','Мягкие диваны у панорамных окон. Здесь можно устроить кофе-брейк или отметить день рождения в компании до 25 человек.'],
  ['Караоке-<br><em>холл</em>','Микрофоны Shure, концертный свет и меню ресторана для продолжения праздника.'],
  ['Зал для<br><em>обучения</em>','Отдельная аудитория со столами и флипчартом для тренинга или работы в группах.'],
  ['Бильярдный<br><em>зал</em>','Панорамный вид и 12-футовый стол для русского бильярда. Здесь можно собраться своей компанией после ужина.']
 ];
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'),short=matchMedia('(max-height:559px)');
 const clamp=(v,m=1)=>Math.max(0,Math.min(m,v));
 const smooth=x=>x*x*(3-2*x);
 let current=-1,visual=0,goal=0,span=0,start=0,pending=0,previous=0,idle=0,active=false,manual=null;
 function details(i){
   if(current===i)return;
   const before=current;current=i;
   const pic=slides[i],room=pic.dataset.room;
   title.classList.toggle('room-long',i===3||i===6);
   title.innerHTML=rooms[i][0];desc.innerHTML=rooms[i][1];
   number.textContent=String(i+1).padStart(2,'0');
   label.querySelector('span').textContent=pic.dataset.title;
   label.href='./halls/'+room+'/';
   cta.href=i?'./request/?hall='+room:'./request/';
   cta.firstChild.nodeValue=i?'Уточнить дату ':'Подобрать зал ';
   visit.href='./request/?visit=1'+(i?'&hall='+room:'');
   thumbs.forEach((b,n)=>b.setAttribute('aria-pressed',String(i===n)));
   if(before>=0&&!reduce.matches){
     for(const el of [title,desc,label]){
       el.getAnimations().forEach(a=>a.cancel());
       el.animate([{opacity:.28,transform:'translate3d('+(i>before?17:-17)+'px,0,0)'},{opacity:1,transform:'translate3d(0,0,0)'}],{duration:340,easing:'cubic-bezier(.18,.62,.25,1)'});
     }
   }
 }
 function paint(a,b,k){
   const mix=smooth(clamp((k-.075)/.85)),toRight=b>a;
   const move=toRight?1:-1;
   for(let i=0;i<slides.length;i++){
     const pic=slides[i],s=pic.style;
     const visible=(i===a&&mix<1)||(i===b&&mix>0)||i===a&&a===b;
     if(pic.classList.contains('showing')!==visible){
       pic.classList.toggle('showing',visible);
       pic.setAttribute('aria-hidden',String(!visible));
       if(!visible){pic.removeAttribute('style');continue}
     }
     if(!visible)continue;
     const arriving=i===b&&a!==b;
     s.zIndex=arriving?'2':'1';
     const offset=arriving?(1-mix)*move:-mix*move;
     const scale=1+Math.abs(offset)*.075;
     s.transform='translate3d('+(offset*16)+'%,0,0) scale('+scale+')';
     if(arriving&&mix<1){
       const crop=(1-mix)*(100-16+3.75)/scale;
       s.clipPath=toRight?'inset(0 0 0 '+crop+'%)':'inset(0 '+crop+'% 0 0)';
     }else s.clipPath='none';
   }
   const index=mix>=.5?b:a;
   details(index);
   reel.classList.toggle('underway',index>0||visual>.12);
   reel.style.setProperty('--progress',(1+a+(b-a)*mix)/slides.length);
 }
 function render(v){const n=Math.floor(v);paint(n,Math.min(n+1,last),v-n)}
 function run(){if(!pending)pending=requestAnimationFrame(frame)}
 function frame(t){
   pending=0;
   if(manual){
     const k=clamp((t-manual.t)/manual.duration);
     paint(manual.from,manual.to,k);
     if(k<1){run();return}
     visual=goal=manual.to;manual=null;
     render(visual);return;
   }
   const dt=previous?Math.min(54,t-previous):17;previous=t;
   visual+= (goal-visual)*(1-Math.exp(-dt/70));
   if(Math.abs(goal-visual)<.002)visual=goal;
   render(visual);if(visual!==goal)run();else previous=0;
 }
 const progress=()=>span?clamp((scrollY-start)/span)*last:0;
 function moved(){
   if(!active)return;
   if(manual&&Math.abs(scrollY-manual.y)<2)return;
   if(manual){visual=current;manual=null}
   const p=progress();
   if(p===goal)return;
   clearTimeout(idle);
   goal=p;
   if(Math.abs(goal-visual)>1.3)visual=goal>visual?Math.floor(goal):Math.ceil(goal);
   run();
   // Finish the picture only. Never move the user's scroll position.
   idle=setTimeout(()=>{goal=Math.round(p);run()},140);
 }
 function select(i){
   i=(i+slides.length)%slides.length;
   clearTimeout(idle);
   const y=active?Math.round(start+span*i/last):scrollY;
   const from=current;
   goal=visual=i;
   if(reduce.matches||from===i){manual=null;render(i)}
   else{manual={from,to:i,y,t:performance.now(),duration:480};run()}
   if(active)window.scrollTo({top:y,behavior:'instant'});
 }
 function measure(){
   const enabled=!reduce.matches&&!short.matches;
   const oldSpan=span,oldIndex=current;
   const wasIn=active&&scrollY>=start&&scrollY<=start+span;
   active=enabled;
   reel.classList.toggle('active',active);
   if(active&&hero.scrollHeight>hero.clientHeight+3){active=false;reel.classList.remove('active')}
   start=reel.getBoundingClientRect().top+scrollY;
   span=active?reel.offsetHeight-hero.offsetHeight:0;
   if(oldSpan!==span&&oldIndex>=0){
     if(wasIn)window.scrollTo({top:start+span*current/last,behavior:'instant'});
   }
   clearTimeout(idle);manual=null;
   goal=visual=active?Math.round(progress()):Math.max(current,0);
   render(visual);navScroll()
 }
 let timer;
 const resize=()=>{clearTimeout(timer);timer=setTimeout(measure,100)};
 measure();
 document.fonts.ready.then(measure);
 addEventListener('pageshow',measure);
 addEventListener('resize',resize);reduce.addEventListener('change',measure);
 addEventListener('scroll',moved,{passive:true});
 const next=delta=>select((manual?manual.to:current)+delta);
 $$('[data-dir]').forEach(b=>b.onclick=()=>next(Number(b.dataset.dir)));
 thumbs.forEach((b,i)=>b.onclick=()=>select(i));
 hero.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault();next(e.key==='ArrowRight'?1:-1);
   if(e.target.closest('.sprockets'))thumbs[manual?manual.to:current].focus({preventScroll:true});
 }});
 swipe(hero,next);
 $('.scroll-link').addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();clearTimeout(idle);manual=null;
    history.pushState(null,'','#formats');
    const formats=$('#formats');formats.setAttribute('tabindex','-1');
    formats.focus({preventScroll:true});formats.scrollIntoView({block:'start',behavior:'instant'});
 });

 const img=$('.occasions img');
 $$('.occasion-list a').forEach(a=>{
  const update=()=>{img.src='./assets/'+a.dataset.pic;img.alt=a.dataset.alt;
    if(!matchMedia('(prefers-reduced-motion:reduce)').matches)img.animate([{opacity:.66,transform:'scale(1.025)'},{opacity:1,transform:'scale(1)'}],{duration:430})};
  a.addEventListener('mouseenter',update);a.addEventListener('focus',update);
 });
 const line=$('.tour-strip');
 $$('[data-step]').forEach(btn=>btn.onclick=()=>{
   const dir=Number(btn.dataset.step),limit=line.scrollWidth-line.clientWidth;
   const offset=line.firstElementChild.getBoundingClientRect().width+16;
   line.scrollTo({left:dir>0&&line.scrollLeft>=limit-3?0:dir<0&&line.scrollLeft<=3?limit:line.scrollLeft+dir*offset});
 });
}
const lightbox=$('#photo-viewer');
if(lightbox){
 const cards=$$('.gallery-card'),full=lightbox.querySelector('img'),caption=lightbox.querySelector('figcaption');
 const tools=document.createElement('div');tools.className='lb-tools';tools.innerHTML='<button class="round" aria-label="Предыдущее фото">←</button><button class="round" aria-label="Следующее фото">→</button><a class="textlink">О зале ↗</a>';
 lightbox.append(tools);caption.setAttribute('aria-live','polite');
 let i=0;
 const show=delta=>{
  i=(i+delta+cards.length)%cards.length;
  const image=cards[i].querySelector('img');
  full.src=image.src;full.alt=image.alt;caption.textContent=(i+1)+' / '+cards.length+' · '+cards[i].querySelector('span').textContent;
  const dest=['white','restaurant','vip','lounge','karaoke','training','billiard','white','restaurant','','restaurant',''][i];
  const more=tools.querySelector('a');more.href=dest?'../halls/'+dest+'/':i===9?'../contacts/':'../events/corporate/';
  more.textContent=dest?'О зале ↗':i===9?'Как добраться ↗':'О корпоративах ↗';
 };
 cards.forEach((card,idx)=>card.onclick=()=>{i=idx;show(0);lightbox.showModal()});
 tools.querySelectorAll('button').forEach((btn,k)=>btn.onclick=()=>show(k?1:-1));
 lightbox.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key))show(e.key==='ArrowRight'?1:-1)});
 lightbox.addEventListener('click',e=>{if(e.target===lightbox)lightbox.close()});swipe(full,show);
}
