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
  header.classList.toggle('solid',scrollY>34);
  document.body.classList.toggle('past',!hero||scrollY>hero.offsetHeight-200);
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
  if(ev&&/^(corporate|wedding|conference|business|banquet|graduation|birthday)$/.test(ev)&&!q.has('event'))q.set('event',ev);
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
 const slides=$$('.still');let current=0;
 const show=delta=>{
   slides[current].classList.remove('showing');
   current=(current+delta+slides.length)%slides.length;
   const pic=slides[current];pic.classList.add('showing');
   $('.frame-num').textContent=String(current+1).padStart(2,'0');
   $('.track i').style.width=((current+1)/slides.length*100)+'%';
   $('.slide-label span').textContent=pic.dataset.title;
   $('.slide-label').href=pic.dataset.href||pic.dataset.target||('./halls/'+pic.dataset.room+'/');
 };
 $$('[data-dir]').forEach(b=>b.onclick=()=>show(Number(b.dataset.dir)));
 hero.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key))show(e.key==='ArrowRight'?1:-1)});
 swipe(hero,show);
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
  const target=cards[i].dataset.href||cards[i].dataset.target;
  const more=tools.querySelector('a');
  more.hidden=!target;
  if(target) {
   more.href=target;
   more.textContent=cards[i].dataset.label||cards[i].dataset.linkLabel||'О зале ↗';
  } else more.removeAttribute('href');
 };
 cards.forEach((card,idx)=>card.onclick=()=>{i=idx;show(0);lightbox.showModal()});
 tools.querySelectorAll('button').forEach((btn,k)=>btn.onclick=()=>show(k?1:-1));
 lightbox.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key))show(e.key==='ArrowRight'?1:-1)});
 lightbox.addEventListener('click',e=>{if(e.target===lightbox)lightbox.close()});swipe(full,show);
}
