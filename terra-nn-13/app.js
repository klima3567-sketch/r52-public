const one = (s, root=document) => root.querySelector(s)
const all = (s, root=document) => [...root.querySelectorAll(s)]
const menu = one('#menu'), toggle = one('#toggle')
function expand(open) {
  toggle.setAttribute('aria-expanded', String(open))
  menu.classList.toggle('open', open)
}
toggle.onclick=()=>expand(!menu.classList.contains('open'))
document.addEventListener('keydown',e=>{if(e.key==='Escape' && menu.classList.contains('open')){expand(false);toggle.focus()}})
document.addEventListener('click',e=>{if(!toggle.contains(e.target))expand(false)})
document.addEventListener('focusin',e=>{if(!menu.contains(e.target)&&!toggle.contains(e.target))expand(false)})
toggle.addEventListener('click',()=>{if(menu.classList.contains('open'))one('a',menu).focus()})
for(const el of all('#menu a')){
  if(location.pathname.endsWith(el.getAttribute('href')) || (location.pathname.split('/').pop().startsWith(el.getAttribute('href').split('.')[0]+'-')))el.setAttribute('aria-current','page')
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
if(one('.reasons')){
  const reasons=all('.reasons article'), bar=one('.progress i')
  let pending=false
  function update(){
    const at=Math.min(innerHeight*.33,225)
    let step=0
    reasons.forEach((v,i)=>{if(v.getBoundingClientRect().top<=at)step=i})
    reasons.forEach((v,i)=>v.classList.toggle('active',i===step))
    bar.style.width=(step+1)*100/3+'%'
    pending=false
  }
  function frame(){if(!pending){pending=true;requestAnimationFrame(update)}}
  addEventListener('scroll',frame,{passive:true})
  addEventListener('resize',frame)
  update()
  const items=all('.steps article')
  if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)items.forEach(el=>el.classList.add('active'))
  else{
    const io=new IntersectionObserver(entries=>{
      entries.filter(e=>e.isIntersecting).forEach(({target},index)=>{
        setTimeout(()=>target.classList.add('active'),index*490)
        io.unobserve(target)
      })
    },{threshold:.18})
    items.forEach(el=>io.observe(el))
  }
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
