
const all=s=>[...document.querySelectorAll(s)],one=s=>document.querySelector(s),toggle=(b,v)=>{b.setAttribute('aria-expanded',v);b.nextElementSibling.hidden=!v};
const menu=one('#menu'),nav=one('nav');function show(v){nav.classList.toggle('open',v);menu.setAttribute('aria-expanded',v);menu.textContent=v?'×':'≡'}menu.onclick=()=>show(!nav.classList.contains('open'));nav.onclick=()=>show(false);
document.addEventListener('click',e=>{all('.spot button').forEach(b=>toggle(b,e.target===b&&b.nextElementSibling.hidden));if(!e.target.closest('header'))show(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){show(false);all('.spot button').forEach(b=>toggle(b,false))}});
all('.item button').forEach((b,i)=>b.onclick=()=>{let open=b.nextElementSibling.hidden;all('.item button').forEach((a,j)=>{toggle(a,i===j&&open);all('.sheet')[2-j].classList.toggle('on',i===j&&open)})});
if(one('form')){
const topic=one('select'),u=new URLSearchParams(location.search);
if(['1','2','3'].includes(u.get('topic')))topic.selectedIndex=+u.get('topic');
if(['Сыр','Рыба','Мясные изделия'].includes(u.get('product')))one('form textarea').value=u.get('product')+'. ';
const modal=one('dialog'),out=one('dialog textarea'),copy=one('#copy');one('form').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);out.value='Здравствуйте! Меня интересует тема «'+f.get('topic')+'».\n\n'+f.get('details')+'\n\n'+f.get('person')+'\n'+f.get('reply');copy.textContent='Скопировать';modal.showModal()};one('#close').onclick=()=>modal.close();copy.onclick=async()=>{try{await navigator.clipboard.writeText(out.value);copy.textContent='Скопировано'}catch{out.select();copy.textContent=document.execCommand('copy')?'Скопировано':'Выделено для копирования'}};
}
