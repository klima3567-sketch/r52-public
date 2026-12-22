const one=(s,r=document)=>r.querySelector(s),all=(s,r=document)=>[...r.querySelectorAll(s)]
const menu=one('#menu'),toggle=one('.menu-toggle'),header=one('header'),groups=all('details',menu)
function shut(){
 menu.classList.remove('is-open')
 toggle.setAttribute('aria-expanded','false')
 groups.forEach(d=>d.open=false)
}
toggle.onclick=()=>{if(menu.classList.contains('is-open'))shut()
 else{menu.classList.add('is-open');toggle.setAttribute('aria-expanded','true')}}
groups.forEach(d=>d.ontoggle=()=>{if(d.open)groups.forEach(t=>{if(t!==d)t.open=false})})
document.addEventListener('keydown',e=>{if(e.key==='Escape'){
 const open=one('details[open]',menu)
 if(menu.classList.contains('is-open'))toggle.focus()
 else if(open)one('summary',open).focus()
 shut()
}})
for(const k of ['click','focusin'])document.addEventListener(k,e=>{if(!header.contains(e.target)||(k==='click'&&e.target.closest('a')))shut()})
const size=()=>document.documentElement.style.setProperty('--terra-header-height',header.offsetHeight+'px')
size();addEventListener('resize',size)
const up=one('.up')
function scrolltop(){up.classList.toggle('show',scrollY>600)}
addEventListener('scroll',scrolltop,{passive:true});scrolltop()
for(const r of all('.rail')){
 const t=one('.track',r),[prev,next]=all('button',r)
 const move=dir=>t.scrollBy({left:dir*(t.children[1].offsetLeft-t.children[0].offsetLeft)})
 prev.onclick=()=>move(-1);next.onclick=()=>move(1)
 const check=()=>{prev.disabled=t.scrollLeft<2;next.disabled=t.scrollLeft+t.clientWidth>=t.scrollWidth-2}
 t.addEventListener('scroll',check,{passive:true});addEventListener('resize',check);check()
}
for(const button of all('[data-video]'))button.onclick=()=>{
  const frame=document.createElement('iframe')
  frame.src=button.dataset.video
  frame.allow='autoplay; encrypted-media; fullscreen; picture-in-picture'
  frame.allowFullscreen=true
  frame.title=button.getAttribute('aria-label')
  button.replaceWith(frame)
  frame.focus()
}
if(one('#results')){
  const cards=all('#results a'), input=one('main input:not([type=checkbox])'), select=one('main select'), check=one('#confirmed'), reset=one('#reset')
  const norm=t=>t.toLowerCase().replaceAll('ё','е').trim()
  function filter(){
    const query=norm(input.value),cat=select?.selectedIndex?select.value:''
    let count=0
    for(const a of cards){
      a.hidden=!!((check?.checked&&!a.dataset.active)||(cat&&a.dataset.cat!==cat)||!norm(a.textContent+' '+(a.dataset.cat||'')).includes(query))
      if(!a.hidden) count++
    }
    one('#total').textContent='Найдено — '+count
    reset.hidden=!!count
  }
  select?.addEventListener('change',filter)
  check?.addEventListener('change',filter)
  input.addEventListener('input',filter)
  reset.onclick=()=>{input.value='';if(select)select.selectedIndex=0;if(check)check.checked=false;filter();input.focus()}
  addEventListener('pageshow',filter)
  filter()
}
if('IntersectionObserver' in window){
 const watch=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('appear');watch.unobserve(e.target)}}))
 for(const el of all('.steps article'))watch.observe(el)
}
