"use strict";
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)];
const ic={
overview:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
sources:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
funnel:'<path d="M3 4h18l-7 9v6l-4 2v-8z"/>',
attribution:'<rect x="9" y="2" width="6" height="6" rx="1.5"/><rect x="2" y="16" width="6" height="6" rx="1.5"/><rect x="16" y="16" width="6" height="6" rx="1.5"/><path d="M12 8v4m-7 4v-4h14v4"/>',
cohorts:'<path d="M4 20V10m5 10V4m5 16v-6m5 6V7" stroke-width="2.7"/>',
people:'<circle cx="9" cy="7" r="4"/><path d="M2 21v-2a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v2m1-18a4 4 0 0 1 0 8m1 3q4 1 4 6v1"/>',
help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 5 2c-2 1-2 2-2 3m0 3h.01"/>',
calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4m8-4v4"/>',
visit:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4m8-4v4M9 15l2 2 4-4"/>',
down:'<path d="m6 9 6 6 6-6"/>',right:'<path d="m9 6 6 6-6 6"/>',left:'<path d="m15 6-6 6 6 6"/>',
export:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
layers:'<path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
page:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 9h20M6 6.5h.2M9 6.5h.2"/>',
filters:'<path d="M3 7h3m5 0h10M3 17h10m5 0h3"/><circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>',
tooth:'<path d="M12 4c-2 0-5-3-8 0-2 2-1 6 0 8 1 3 1 9 4 9 2 0 1-7 4-7s2 7 4 7c3 0 3-6 4-9 1-2 2-6 0-8-3-3-6 0-8 0Z"/>',
cash:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h3"/>',
menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',x:'<path d="M5 5l14 14m0-14L5 19"/>',
tick:'<path d="M4 12l5 5L20 6"/>',gain:'<path d="M5 18 18 5M6 5h12v12"/>',fall:'<path d="M5 6l13 13M6 19h12V7"/>',
time:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9h.01"/>',
search:'<circle cx="10" cy="10" r="7"/><path d="m16 16 5 5"/>',
reset:'<path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/>',
sort:'<path d="m5 9 4-4 4 4M9 5v14m2-4 4 4 4-4m-4 4V5"/>',
pin:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="2.5"/>',
radio:'<circle cx="12" cy="12" r="1.5"/><path d="M8 8q-4 4 0 8m8-8q4 4 0 8M5 5q-7 7 0 14M19 5q7 7 0 14"/>',
ig:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".5"/>',
dot:'<circle cx="12" cy="12" r="4" fill="currentColor"/>'};
const I=(k,w=18)=>`<svg aria-hidden="true" width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ic[k]||ic.dot}</svg>`;
const nf=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:0});
const num=v=>v==null||!Number.isFinite(v)?'—':nf.format(v).replace(/^(\d)(\d{3})$/,'$1 $2');
const dec=(n,k=1)=>n.toLocaleString('ru-RU',{maximumFractionDigits:k});
const pct=(v,k=1)=>v==null?'—':dec(100*v,k)+'%';
const rub=v=>v==null?'—':num(v)+' ₽';
const brief=(v,k=2)=>v==null?'—':Math.abs(v)>=1e6?dec(v/1e6,k)+' млн':Math.abs(v)>=1e4?dec(v/1000,1)+' тыс.':num(v);
const money=v=>v==null?'—':Math.abs(v)>=1e6?brief(v)+' ₽':rub(v);
const signed=(v,fn=num)=>v>0?'+'+fn(v):fn(v);
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const pages={overview:'Обзор',sources:'Источники',funnel:'Воронка',attribution:'Атрибуция',cohorts:'Когорты и LTV',people:'Пациенты'};
const titles={overview:'Обзор маркетинга',sources:'Источники трафика',funnel:'Воронка пациентов',attribution:'Атрибуция',cohorts:'Когорты и LTV',people:'Лиды и пациенты'};
const models={first:'Первое касание',last:'Последний значимый'};
const fmt=(v,k)=>['show','cr','roi'].includes(k)?pct(v):k==='roas'?v==null?'—':dec(v,2)+'×':['pay','budget','cpv','cpl','ltv','cost'].includes(k)?rub(v):num(v);
const logo=`<svg width="35" height="35" viewBox="0 0 38 38" fill="#d2f594">${times(4,i=>`<path transform="rotate(${i*90} 19 19)" d="M1 3Q1 1 3 1H9Q17.5 1 17.5 10V17.5H10Q1 17.5 1 9Z"/>`).join('')}</svg>`;
const so=i=>sources[i].name;
const badge=i=>`<span class="iconlogo l${i}">${['Я',I('pin',17),'ᴠᴋ','2','П','32','Д','ᴠᴋ',I('ig',18),I('radio'),I('page'),I('search'),I('page'),'?'][i]}</span>`;
const named=i=>`<span class="name">${badge(i)}${so(i)}</span>`;
const tabs=(key,arr,value=state[key])=>`<div class="tabs">${arr.map((t,i)=>`<button data-set="${key}" data-v="${i}" aria-pressed="${value===i}">${t}</button>`).join('')}</div>`;
const opt=(k,v,t,ico='',active=false)=>`<button class="btn ${active?'active':''}" data-pop="${k}" aria-label="${v} · ${t}" title="${v}">${I(ico||k,17)}<span>${t}</span>${I('down',15)}</button>`;
const btn=(a,t,cl='btn')=>`<button data-do="${a}" class="${cl}">${t}</button>`;
const empty=()=>`<div class="empty"><b>По этим условиям нет обращений</b>${btn('reset','Сбросить фильтры')}</div>`;
const info=(t)=>`<button class="quiet" data-tip="${esc(t)}" aria-label="${esc(t)}">${I('info',16)}</button>`;
const status=r=>`<span class="status s${r.step}">${r.step<0?labels[5]:labels[r.step]}</span>`;
let rows=[],all=[],cur={},past={},sets=[],exportsList=[],tipSeries=[],seriesId=0,sourceBreak=[];
const poolRef=(pool,title)=>{sets.push({pool,title});return sets.length-1};
const toList=(pool,title)=>`data-do="list:${poolRef(pool,title)}"`;
const count=(pool,title)=>`<button class="textlink" ${toList(pool,title)}>${num(pool.length)}</button>`;
const panel=(title,body,action='',cl='')=>`<section class="panel ${cl}"><div class="phead"><h2>${title}</h2>${action}</div>${body}</section>`;
const stageKeys=['n','q','b','v','t'];
const brand=`<div class="brand">${logo}<strong>NNOV</strong></div>`;
function rail(){
 $('#rail').innerHTML=brand+`<div class="clinic"><div class="tooth">${I('tooth',23)}</div><div><b>Мир улыбок</b><small>Пермь</small></div></div>
 <div class="caption">Аналитика</div><nav>${Object.entries(pages).map(([k,v])=>`<button data-do="page:${k}" class="${k===state.page?'sel':''}" ${k===state.page?'aria-current="page"':''}>${I(k,20)}${v}</button>`).join('')}</nav>
 <div class="railfoot"><button data-do="help">${I('help',20)}Как считаем</button><div class="asof">${I('time',19)}<div><small>Данные на</small><span>15 декабря 2026</span></div></div></div>`;
}
function header(){
 let s=state,f=Number(s.entry>=0)+Number(s.service>=0);
 return `<div class="mobile">${brand}${'<button data-do="menu" aria-label="Меню" class="ico">'+I('menu',24)+'</button>'}</div><div class="head"><h1>${titles[s.page]}</h1><div class="actions">${opt('date','Дата первого обращения',range(s.a,s.b),'calendar')}${btn('csv',I('export')+'Экспорт','btn solid')}</div></div>
 <div class="filters">${opt('model','Атрибуция',models[s.model],'layers',s.model==='last')}${opt('src','Источник',s.src<0?'Все источники':so(s.src),'sources',s.src>=0)}
 ${opt('land','Посадочная страница',s.land<0?'Все страницы':lands[s.land],'page',s.land>=0)}
 <button class="btn ${f?'active':''}" data-pop="more">${I('filters',17)}Фильтры${f?' ('+f+')':''}</button>
 ${f||s.src>=0||s.land>=0||s.model!=='first'||(s.page==='cohorts'?(s.a!==0||s.b!==cut):(s.a!==defaults.a||s.b!==defaults.b))?btn('reset',I('reset',16)+'Сбросить','textlink'):''}
 </div>${f?`<div class="chips">${s.entry>=0?btn('entry',entrys[s.entry]+I('x',15),'btn'):''}${s.service>=0?btn('service',services[s.service]+I('x',15),'btn'):''}</div>`:''}`;
}
function options(arr,k,base){return [base,...arr].map((x,i)=>`<option value="${i-1}" ${state[k]===i-1?'selected':''}>${x}</option>`).join('')}
function showPop(b){
 const k=b.dataset.pop,p=$('#pop');if(!p.hidden&&p.dataset.k===k)return hidePop();
 p.dataset.k=k;
 let item=(id,t,sub='')=>`<button class="option ${state[k]==id?'checked':''}" data-set="${k}" data-v="${id}"><span>${t}${sub?`<small>${sub}</small>`:''}</span>${state[k]==id?I('tick',16):''}</button>`;
 const period=(a,b,t)=>`<button class="option ${a===state.a&&b===state.b?'checked':''}" data-do="range:${a}:${b}">${t}${a===state.a&&b===state.b?I('tick'):''}</button>`;
 p.innerHTML=k==='date'?`<b>Первое обращение</b>${period(day(11),cut,'Декабрь по 15 число')+period(day(10),day(11)-1,'Ноябрь')+period(day(9),day(10)-1,'Октябрь')+period(day(8),day(11)-1,'Сентябрь — ноябрь')+period(0,cut,'Весь 2026 год по 15 декабря')}
 <form id="dates"><div class="pair">${['a','b'].map((l,i)=>`<label>${i?'По':'С'}<input type="date" name="${l}" lang="ru" min="2026-01-01" max="2026-12-15" required value="${iso(state[l])}"></label>`).join('')}</div><small id="warn"></small><button class="btn solid">Применить</button></form>`:
 k==='model'?`<b>Модель атрибуции</b>`+item('first',models.first,'Вся сумма у первого источника')+item('last',models.last,'Прямой возврат не меняет источник'):
 k==='src'?item(-1,'Все источники')+sources.map(c=>item(c.i,named(c.i))).join(''):
 k==='land'?`<b>Посадочная страница</b>`+item(-1,'Все страницы')+lands.map((v,i)=>item(i,v)).join(''):
 `<form id="filters"><label>Способ обращения<select name="entry">${options(entrys,'entry','Все способы')}</select></label><label>Направление<select name="service">${options(services,'service','Все направления')}</select></label><button class="btn solid">Применить</button></form>`;
 p.hidden=false;let r=b.getBoundingClientRect();p.style.left=Math.max(8,Math.min(innerWidth-p.offsetWidth-10,r.left))+'px';p.style.top=Math.min(r.bottom+6,Math.max(10,innerHeight-p.offsetHeight-10))+'px';
}
function hidePop(){$('#pop').hidden=true}
function delta(n,pr){
 const [a,b]=prev(),amount=pr?((n-pr)/pr):null;
 if(amount==null)return `<span class="muted">Нет сравнения</span>`;
 const same=month(a)===month(b)&&dom(a)===1&&dom(b+1)===1;
 return `<span class="delta ${amount<0?'neg':''}">${amount?I(amount<0?'fall':'gain',14):''}${pct(Math.abs(amount))}</span><span class="compare">${same?'к '+['январю','февралю','марту','апрелю','маю','июню','июлю','августу','сентябрю','октябрю','ноябрю','декабрю'][month(a)]:'к прошлому периоду'}</span>`;
}
function kpis(){
 return `<div class="kpis">${[['n','Лиды','people',0],['v','Пришли на приём','visit',3],['t','Начали лечение','tooth',4],['pay','Оплаты пациентов','cash',5]].map(([k,name,icon,st],i)=>{
 const title=st===5?'Пациенты с оплатами':name,value=cur[k];
 const helpText=k==='pay'?('Оплаты '+rub(value)+' / '+num(cur.v)+' пришедших. LTV на пациента — '+rub(cur.ltv)+'.'):(name+' · '+fmt(value,k)+(past[k]!=null?' за выбранную группу, '+fmt(past[k],k)+' за '+range(...prev()):''));
 let pool=rows.filter(r=>st===5?r.value>0:!st||r.step>=st);
 return `<button class="kpi k${i}" ${toList(pool,title)} data-tip="${helpText}"><span class="klabel"><i>${I(icon,19)}</i>${name}</span><strong>${k==='pay'?money(value):num(value)}</strong><span class="deltas">${k==='pay'?'<span class="ltvlabel">LTV</span>'+rub(cur.ltv):delta(value,past[k])}</span>${spark(k,i)}</button>`;
 }).join('')}</div>`;
}
function buckets(pool=rows,small=false){
 const {a,b}=state,span=b-a+1,unit=small?Math.max(1,Math.ceil(span/16)):span>145?0:span>40?7:1;
 let bins=times(unit?Math.ceil(span/unit):month(b)-month(a)+1,i=>({x:unit?a+i*unit:Math.max(a,day(month(a)+i)),pool:[]}));
 pool.forEach(r=>bins[unit?Math.floor((r.d-a)/unit):month(r.d)-month(a)].pool.push(r));
 return bins.map((o,i)=>({...metrics(o.pool),date:unit===0?full[month(o.x)]:unit===1?dt(o.x):dt(o.x)+' – '+dt(Math.min(o.x+6,b)),pool:o.pool}));
}
function curve(a,y,w){
 let dx=w/Math.max(a.length-1,1);
 return a.map((n,i)=>i===0?'M0 '+y(n):`C${(i-.56)*dx} ${y(a[i-1])} ${(i-.44)*dx} ${y(n)} ${i*dx} ${y(n)}`).join(' ');
}
function spark(k,i){
 let a=buckets(rows,true).map(m=>m[k]),hi=Math.max(...a),lo=Math.min(...a);
 if(a.length<3||!hi)return '';
 let c=curve(a,z=>32-28*(z-lo)/Math.max(hi-lo,1),90);
 return `<svg class="spark" preserveAspectRatio="none" viewBox="-1 0 92 42" aria-hidden="true"><defs><linearGradient id="sp${i}" x1="0" x2="0" y1="0" y2="1"><stop stop-color="currentColor" stop-opacity=".2"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><path d="${c}V42H0Z" fill="url(#sp${i})"/><path d="${c}" stroke="currentColor" stroke-width="1.9" fill="none" stroke-linecap="round"/></svg>`;
}

function chart(){
 const points=buckets(),isCash=state.chart===1;
 const cols=isCash?[['pay','Оплаты','#098968']]:[['n','Лиды','#0a9771'],['q','Квалы','#8570e0'],['v','Пришли','#e8a43c']];
 const peak=Math.max(4,...cols.flatMap(([k])=>points.map(r=>r[k]))),base=10**Math.floor(Math.log10(peak/4)),step=Math.ceil(peak/(base*4))*base,max=step*4;
 const y=v=>200-(v/max)*200,id=tipSeries.length;tipSeries.push({points,cols});
 const n=Math.min(points.length,innerWidth<620?4:7),abbr=v=>v>=1e6?dec(v/1e6)+'М':v>=1000?dec(v/1000)+'к':num(v);
 let html=`<div class="legend">${cols.map(([,t,c])=>`<span><i style="background:${c}"></i>${t}${isCash?', ₽':''}</span>`).join('')}</div>
 <div class="graph" data-graph="${id}">${times(5,i=>`<div class="gridline" style="top:${i*25}%"><span>${abbr((4-i)*step)}</span></div>`).join('')}
 <svg viewBox="0 0 640 200" preserveAspectRatio="none" aria-hidden="true">${cols.map(([k,t,c],j)=>{
 const a=points.map(m=>m[k]),d=curve(a,y,640);
 return `<defs><linearGradient id="gr${id}-${j}" x1="0" x2="0" y1="0" y2="1"><stop stop-color="${c}" stop-opacity="${j===0?.19:.09}"/><stop offset="1" stop-color="${c}" stop-opacity=".005"/></linearGradient></defs>${a.length===1?`<path d="M0 ${y(a[0])}H640" stroke="${c}" stroke-width="2.5"/>`:`<path d="${d}V200H0Z" fill="url(#gr${id}-${j})"/><path d="${d}" fill="none" stroke="${c}" stroke-width="2.5" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`}`
 }).join('')}</svg>
 ${times(n,i=>{let ix=n===1?0:Math.round((points.length-1)*i/(n-1));return `<span class="xlabel x${i===0?0:i===n-1?2:1}" style="left:${100*ix/Math.max(1,points.length-1)}%">${points[ix].date.split(' – ')[0].slice(0,6)}</span>`}).join('')}
 <div class="cursor" hidden></div></div>`;
 return panel(isCash?'Динамика оплат':'Динамика обращений',html,tabs('chart',['Воронка','Деньги']),'trends');
}
function shape(){
 const vals=stageKeys.map(k=>cur[k]),colors=['#0c785e','#18a578','#49c394','#8ed8ac','#c3eb92'];
 const widths=vals.map((n,i)=>vals[0]?Math.sqrt(n/vals[0])*98:0);
 widths.push(Math.max(0,widths[4]*.92));
 return `<div class="flow">${vals.map((v,i)=>{
 let w=widths[i],z=widths[i+1],top=100-w,bot=100-z;
 let d=`M${top+3} 1 H${200-top-3} Q${200-top+1} 1 ${200-top-1} 5 C${200-top-(w-z)*.2} 15 ${200-bot+1} 29 ${200-bot} 42 Q${200-bot} 45 ${200-bot-3} 45 H${bot+3} Q${bot} 45 ${bot} 42 C${bot-1} 29 ${top+(w-z)*.2} 15 ${top+1} 5 Q${top-1} 1 ${top+3} 1Z`;
 return `<button ${toList(i?rows.filter(r=>r.step>=i):rows,stages[i])} class="flowrow" data-tip="${stages[i]} · ${num(v)}${i?' из '+num(vals[i-1])+' на предыдущем этапе · '+pct(ratio(v,vals[i-1])):''}"><svg viewBox="0 0 200 46" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" fill="${v?colors[i]:'none'}"/></svg><span>${i===1?'Квалы':stages[i]}</span><b>${num(v)}</b><small>${pct(ratio(v,vals[0]))}</small></button>`;
 }).join('')}</div>`;
}
function funnelCard(){
 return panel('Воронка',shape(),btn('page:funnel','Подробнее','textlink'),'fun');
}
const colNames={n:'Лиды',q:'Квалы',bad:'Неквалы',open:'В работе',b:'Записи',v:'Пришли',t:'Лечение',pay:'Оплаты',ltv:'LTV',cr:'В лечение',show:'Явка',budget:'Рекламный бюджет',cpl:'Цена лида',cpv:'Цена визита',roi:'ROI',roas:'ROAS',unbook:'Без записи',unvisit:'Без визита',untreat:'Без лечения',payers:'Плательщики',cost:'Прямые затраты'};
const tableKeys=[['n','q','bad','b','v','t','pay','ltv'],['budget','cpl','cpv','pay','roas','roi','ltv'],['bad','open','unbook','unvisit','untreat','show','cr']];
const ths=arr=>'<thead><tr>'+arr.map(t=>'<th>'+t+'</th>').join('')+'</tr></thead>';
const wrapTable=(content,cl='')=>`<div class="scroll"><table class="${cl}">${content}</table></div>`;
const tr=(a,act='',cl='')=>`<tr class="${cl}" ${act?'tabindex="0" role="button" '+act:''}>${a.map(t=>`<td>${t}</td>`).join('')}</tr>`;
function byGroup(arr,fn){let map=new Map();for(let x of arr){let k=fn(x);if(!map.has(k))map.set(k,[]);map.get(k).push(x)}return [...map]}
function sourceTable(type='src',pool=rows,title='Эффективность источников'){
 const main=type==='src',key=state.sort,keys=state.tab===1&&!['src','group'].includes(type)?['n','v','t','payers','pay','cost','ltv']:tableKeys[state.tab];
 const c=state.src,field=main?x=>x[state.model]:type==='sub'?r=>(state.model==='first'?r.touches[0]:r.touches.findLast(t=>t.c===r.last)).sub:type==='group'?r=>sources[r[state.model]].group:r=>r[type];
 const label=i=>main?so(i):type==='sub'?sources[c].subs[i]:type==='group'?i:type==='land'?lands[i]:type==='service'?services[i]:entrys[i];
 const firstTitle={src:'Источник',land:'Страница',entry:'Способ обращения',service:'Направление',sub:'Размещение',group:'Канал'}[type];
 let group=byGroup(pool,field);
 if(main&&state.src<0&&state.tab===1)for(let s of sources)if(s.price&&!group.some(x=>x[0]===s.i))group.push([s.i,[]]);
 let data=group.map(([i,rr])=>{
 let budget=main?fee(i):type==='group'?sum(sources.filter(x=>x.group===i),x=>fee(x.i)||0)||null:null;
 return {i,rr,name:label(i),...metrics(rr,budget)}
 }).sort((a,b)=>a[key]==null&&b[key]==null?0:a[key]==null?1:b[key]==null?-1:(typeof a[key]==='string'?a[key].localeCompare(b[key]):a[key]-b[key])*state.dir);
 const sorted=(k,v)=>`<button data-do="sort:${k}" class="sort ${key===k?'sorted':''}">${v}${key===k?`<i style="transform:rotate(${state.dir===1?'180':'0'}deg)">${I('down',14)}</i>`:''}</button>`;
 const headers=[sorted('name',firstTitle),...keys.map(k=>sorted(k,colNames[k]))];
 const paid=data.filter(d=>d.budget),summary=metrics(pool,sum(paid,d=>d.budget)||null);
 const paidMetrics=metrics(paid.flatMap(d=>d.rr),summary.budget);
 for(let k of ['cpl','cpv','roi','roas'])summary[k]=paidMetrics[k];
 const cells=d=>keys.map(k=>`<span class="${k==='pay'?'emph':k==='bad'?'bad':''}" ${k==='pay'?`data-tip="${rub(d[k])}"`:''}>${k==='pay'?money(d[k]):fmt(d[k],k)}</span>`);
 const body=data.map(d=>tr([main?named(d.i):d.name,...cells(d)],main?`data-do="source:${d.i}"`:toList(d.rr,d.name))).join('');
 if(main||type==='group'||!exportsList.length)exportsList=[[firstTitle,...keys.map(k=>colNames[k])],...data.map(d=>[d.name,...keys.map(k=>['show','cr','roi','roas'].includes(k)?fmt(d[k],k):d[k]==null?'':Math.round(d[k]))])];
 let line=state.tab===1?(!['src','group'].includes(type)?'В этом разрезе показаны фактические оплаты и прямые затраты. Рекламный бюджет учитывается на уровне источника.':summary.budget?'Стоимость привлечения, ROAS и ROI в итогах учитывают только источники с рекламным бюджетом.':'Для этого среза бюджет не распределён. Прочерк означает, что показатель не рассчитан.'):state.tab===2?'В столбцы «Без визита» и «Без лечения» входят также пациенты, которые ещё ждут приёма или начала лечения.':'';
 let tbl=wrapTable(ths(headers)+'<tbody>'+body+(data.length>1?tr(['Итого',...cells(summary)],'','total'):'')+'</tbody>','source-table');
 return panel(title,tbl+(line?`<p class="note">${line}</p>`:''),tabs('tab',['Воронка','Деньги','Потери']),'dataPanel');
}
function overview(){
 if(!rows.length)return empty();
 return kpis()+`<div class="split">${chart()}${funnelCard()}</div>`+sourceTable(state.src<0?'src':'sub',rows,state.src<0?'Эффективность источников':so(state.src)+' · размещения');
}
function strip(items){return `<div class="strip">${items.map(([t,v,sub])=>`<div><span>${t}</span><b>${v}</b>${sub?`<small>${sub}</small>`:''}</div>`).join('')}</div>`}
function bars(pool,key,names){
 if(!pool.length)return '<p class="note">Нет обращений</p>';
 return `<div class="bars">${byGroup(pool,r=>r[key]).sort((a,b)=>b[1].length-a[1].length).map(([v,rr])=>{
 let text=names?names[v]:v;return `<button ${toList(rr,text)}><span>${text}</span><b>${num(rr.length)}</b><small>${pct(rr.length/pool.length)}</small><i><em style="width:${100*rr.length/pool.length}%"></em></i></button>`
 }).join('')}</div>`;
}
function sourceView(){
 let c=state.src,one=c>=0;
 let segment=one?['Размещения','Страницы','Обращения','Услуги']:['Источники','Каналы','Страницы','Обращения','Услуги'];
 let key=(one?['sub','land','entry','service']:['src','group','land','entry','service'])[state.level]||'src';
 let top=`<div class="subline">${one?`<h2>${named(c)}</h2>${btn('sources','Все источники','textlink')}`:''}${tabs('level',segment)}</div>`;
 if(!rows.length)return top+empty();
 let slice=one?strip([['Лиды',num(cur.n),pct(cur.q/cur.n)+' квалифицировано'],['Пришли',num(cur.v),pct(cur.show)+' от записей'],['Оплаты',money(cur.pay),num(cur.payers)+' с оплатой'],['LTV',rub(cur.ltv),'На одного пришедшего']]):'';
 let detail=one?`<div class="split">${chart()}${funnelCard()}</div>`:'';
 let note=one&&[9,10].includes(c)?'<p class="notice">Для радио и ТВ учитываем ответы пациентов. По этим данным нельзя установить, кто действительно слышал или видел рекламу.</p>':'';
 let finance=one?strip([['Рекламный бюджет',rub(fee(c))],['Цена визита',fmt(cur.cpv,'cpv')],['ROAS',fmt(cur.roas,'roas')],['ROI',fmt(cur.roi,'roi')]]):'';
 return top+note+slice+detail+finance+sourceTable(key,rows,segment[state.level]||'Источники')+(one?panel('Обращения',miniRows(rows,6),btn('page:people','Открыть реестр','textlink'),'dataPanel'):'');
}
function funnelView(){
 if(!rows.length)return empty();
 const levels=stageKeys.map(k=>cur[k]),qbad=rows.filter(r=>r.step===0);
 const steps=stages.map((s,i)=>{
 const pool=i?rows.filter(r=>r.step>=i):rows,drop=rows.filter(r=>i===1?r.step<=0:r.step===i-1);
 return tr([s,num(levels[i]),i?pct(ratio(levels[i],levels[i-1])):'—',pct(ratio(levels[i],levels[0])),i&&drop.length?count(drop,'Не перешли на этап «'+s+'»'):'—'],toList(pool,s))
 });
 exportsList=[['Этап','Количество','От всех лидов'],...stages.map((s,i)=>[s,levels[i],pct(ratio(levels[i],levels[0]))]),['Неквалы',cur.bad,pct(cur.bad/cur.n)],['В обработке',cur.open,pct(cur.open/cur.n)]];
 return `<div class="split equal">${panel('От обращения до лечения',shape(),info('Доля от всех лидов. Нажмите на этап, чтобы открыть его обращения.'),'fun')}${panel('Причины неквалификации',bars(qbad,'loss'),count(qbad,'Неквалы'))}</div>`+
 panel('Переходы по этапам',wrapTable(ths(['Этап','Количество','От предыдущего','От всех лидов','Не перешли'])+'<tbody>'+steps.join('')+'</tbody>')+`<p class="note">Из ${num(cur.n)} лидов квалифицированы ${num(cur.q)}, неквалифицированы ${count(qbad,'Неквалы')}, в обработке ${count(rows.filter(x=>x.step<0),'В обработке')}. Нажмите на число в последнем столбце, чтобы разобрать причины.</p>`,'','dataPanel')+
 `<div class="split equal">${panel('После квалификации',bars(rows.filter(r=>r.step===1||r.step===2),'loss'))}${panel('Пришли без начала лечения',bars(rows.filter(r=>r.step===3),'loss'))}</div>`;
}

function attribView(){
 let {src,goal,model}=state,targets=goal===0?all:all.filter(r=>r.step>=goal),work=src<0?targets:targets.filter(r=>r.touches.some(t=>t.c===src));
 const aim={0:'Лид',3:'Визит',4:'Лечение'},n=targets.length;
 const items=sources.filter(c=>src<0||src===c.i).map(c=>{
 const a=targets.filter(x=>x.first===c.i),b=targets.filter(x=>x.last===c.i),as=targets.filter(x=>x.assists.includes(c.i)),p=sum(a,r=>r.value),q=sum(b,r=>r.value);
 return {c:c.i,a,b,as,p,q,d:q-p}
 }).filter(o=>o.a.length+o.b.length+o.as.length).sort((a,b)=>b[model==='first'?'p':'q']-a[model==='first'?'p':'q']);
 const heads=['Источник','Первое касание','Посл. значимый','Ассисты','Оплаты · первый','Оплаты · последний','Разница, ₽'];
 const header=`<div class="subline"><span>Целевое действие</span>${tabs('target',Object.values(aim),[0,3,4].indexOf(goal))}</div>`;
 if(!work.length)return header+empty();
 const mult=work.filter(r=>r.assists.length),switched=work.filter(r=>r.first!==r.last);
 const h=items.map(({c,a,b,as,p,q,d})=>tr([named(c),count(a,so(c)+' · первое касание'),count(b,so(c)+' · последний значимый'),count(as,so(c)+' · ассоциированные конверсии'),rub(p),rub(q),`<span class="${d<0?'red':d>0?'green':''}">${signed(d)}</span>`],`data-do="source:${c}"`)).join('');
 const total=sum(targets,x=>x.value);
 exportsList=[heads,...items.map(o=>[so(o.c),o.a.length,o.b.length,o.as.length,o.p,o.q,o.d])];
 const paths=byGroup(mult,r=>r.touches.map(t=>t.c).join(',')).sort((a,b)=>b[1].length-a[1].length);
 const example=work.includes(sample)?sample:mult.find(x=>x.value&&x.first!==x.last)||mult[0]||work[0];
 return header+strip([['Целевые действия',num(work.length),src<0?'По всем источникам':'С касанием '+so(src)],['С ассистами',num(mult.length),pct(mult.length/work.length)+' от целей'],['Смена источника',num(switched.length),'При смене модели'],['Оплаты группы',money(sum(work,x=>x.value)),'Без двойного учёта']])+
 `<div class="example"><div><b>Пациент №${example.id}</b><span>${example.touches.map(t=>so(t.c)).join(' → ')}</span></div><div><b>${rub(example.value)}</b><span>${so(example[model])}</span></div>${btn('patient:'+example.id,'Путь пациента')}</div>`+
 panel('Сравнение моделей',wrapTable(ths(heads)+'<tbody>'+h+(src<0?tr(['Всего',num(n),num(n),num(sum(items,o=>o.as.length)),rub(total),rub(total),'0'],'','total'):'')+'</tbody>',model==='first'?'first':'last')+`<p class="note">Ассист получает каждый уникальный источник до последнего значимого, кроме самого последнего. У одной цели может быть несколько ассистов. Они не добавляют оплат. Нажмите на число, чтобы увидеть обращения.</p>`,info('В обеих моделях учитываем касания до первого обращения. Выбор цели меняет состав группы. Разница показывает оплаты при последнем значимом минус оплаты при первом.'),'dataPanel')+
 panel('Ассоциированные конверсии',paths.length?wrapTable(ths(['Путь до обращения','Цели','Оплаты'])+'<tbody>'+paths.slice(0,12).map(([v,rr])=>tr([v.split(',').map(i=>so(+i)).join(' → '),num(rr.length),rub(sum(rr,r=>r.value))],toList(rr,'Путь по источникам'))).join('')+'</tbody>'):'<p class="note">Нет путей с несколькими источниками.</p>','Частые пути · до 12','dataPanel');
}
function cohortView(){
 const data=cohortData(rows);
 if(!data.length)return empty();
 const metric=state.cohMetric;
 const maxLen=Math.max(...data.map(x=>x.cash.length));
 const cols=['Месяц лида','Пришли',...times(maxLen,i=>'М'+i)];
 const vals=data.map(x=>x.cash.map(n=>metric?n:ratio(n,x.s.v))),hi=Math.max(1,...vals.flat());
 exportsList=[cols,...data.map((x,i)=>[full[x.m],x.s.v,...vals[i].map(v=>v==null?'':Math.round(v))])];
 const body=data.map(({m,pool,s,cash},j)=>tr([`<button class="textlink" ${toList(pool,full[m]+' · обращения')}>${full[m]}</button>`,num(s.v),...times(maxLen,i=>{
 const n=vals[j][i];if(n==null)return '—';
 return `<button style="--level:${.04+.93*n/hi};color:${n/hi>.71?'#fff':'#0a3329'}" data-do="cell:${m}:${i}" data-tip="${full[m]} · М${i} · ${rub(n)} по ${m+i===11?'15 дек':dt(day(m+i+1)-1)}">${metric?brief(n):num(n)}</button>`
 })])).join('');
 const patients=rows.filter(r=>r.step>=3),repeat=patients.filter(r=>r.payments.filter(p=>p.value>0).length>1);
 return strip([['Пришли',num(cur.v)],['Накопленные оплаты',money(cur.pay)],['LTV на пациента',rub(cur.ltv)],['Повторные оплаты',num(repeat.length),'Пациенты с 2+ оплатами']])+
 panel('Накопление по когортам',wrapTable(ths(cols)+'<tbody>'+body+'</tbody>','heat')+`<p class="note">М0 — месяц первого обращения, М1 — следующий календарный месяц. В каждой ячейке сумма с начала наблюдения. Декабрь учтён по 15 число. Сравнивайте столбцы одного возраста. Нажмите на ячейку, чтобы увидеть расчёт.</p>`,tabs('cohMetric',['LTV, ₽','Оплаты, ₽']),'dataPanel')+
 panel('Пациенты по источникам',wrapTable(ths(['Источник','Лиды','Пришли','Оплатили','2+ оплаты','Сумма','LTV'])+'<tbody>'+byGroup(rows,r=>r[state.model]).sort((a,b)=>b[1].length-a[1].length).map(([c,rr])=>{
 let m=metrics(rr);return tr([named(c),num(m.n),num(m.v),num(m.payers),num(rr.filter(r=>r.payments.filter(p=>p.value>0).length>1).length),rub(m.pay),rub(m.ltv)],`data-do="setsource:${c}"`)
 }).join('')+'</tbody>')+'<p class="note">LTV равен накопленным оплатам за вычетом возвратов, делённым на всех пришедших в группе к 15 декабря. Выберите строку, чтобы сравнить когорты одного источника.</p>','','dataPanel');
}
function miniRows(pool,limit=20,offset=0){
 return wrapTable(ths(['Обращение','Дата','Источник','Способ связи','Статус','Оплаты'])+'<tbody>'+pool.slice(offset,offset+limit).map(r=>tr([`<b>№${r.id}</b>`,dt(r.d),named(r[state.model]),entrys[r.entry],status(r),rub(r.value)],`data-do="patient:${r.id}"`)).join('')+'</tbody>','patients');
}
const stageOptions={all:'Все этапы',new:'В обработке',q:'Квалифицированы',bad:'Неквалы',b:'Записались',v:'Пришли',t:'Начали лечение',paid:'Есть оплаты',multi:'Несколько источников',unbook:'Без записи',unvisit:'Без визита',untreat:'Без лечения'};
function atStage(r){
 let s=state.stage;
 return s==='all'||({new:r.step<0,bad:r.step===0,q:r.step>0,b:r.step>=2,v:r.step>=3,t:r.step>=4,paid:r.value>0,multi:r.assists.length>0,unbook:r.step===1,unvisit:r.step===2,untreat:r.step===3})[s];
}
function pager(n,off,lim,key='offset'){
 return `<div class="pagination"><span>${n?num(off+1)+'–'+num(Math.min(off+lim,n))+' из '+num(n):'Нет записей'}</span><div><button class="ico" data-do="${key}:${off-lim}" aria-label="Назад" ${off===0?'disabled':''}>${I('left')}</button><button class="ico" data-do="${key}:${off+lim}" aria-label="Вперёд" ${off+lim>=n?'disabled':''}>${I('right')}</button></div></div>`;
}
function peopleView(){
 let pool=state.scope?state.scope.pool:rows;
 const filtered=pool.filter(atStage),reasons=unique(filtered.map(r=>r.loss).filter(Boolean));
 const result=filtered.filter(r=>(!state.reason||r.loss===state.reason)&&(''+r.id).includes(state.query.replace(/[^0-9]/g,''))).sort((a,b)=>b.d-a.d||b.id-a.id);
 exportsList=[['ID','Дата лида','Первый','Последний значимый','Путь','Страница','Способ связи','Направление','Статус','Причина','Приход','Начало лечения','Оплаты, ₽'],...result.map(r=>[r.id,iso(r.d),so(r.first),so(r.last),r.touches.map(t=>so(t.c)).join(' → '),lands[r.land],entrys[r.entry],services[r.service],r.step<0?labels[5]:labels[r.step],r.loss,r.step>=3?iso(r.visit):'',r.step>=4?iso(r.start):'',r.value])];
 const controls=`<div class="regtools"><label class="find">${I('search',17)}<input id="query" type="search" inputmode="numeric" placeholder="Найти по номеру" aria-label="Номер обращения" value="${esc(state.query)}"></label><select aria-label="Этап" id="stage">${Object.entries(stageOptions).map(([id,t])=>`<option value="${id}" ${state.stage===id?'selected':''}>${t}</option>`).join('')}</select><select id="reason" aria-label="Причина"><option value="">Все причины</option>${reasons.map(t=>`<option ${state.reason===t?'selected':''}>${t}</option>`).join('')}</select></div>`;
 return (state.scope?`<div class="subline"><b>${state.scope.title} · ${num(pool.length)}</b>${btn('backlist','Вернуться к отчёту','textlink')}</div>`:'')+`<section class="panel dataPanel">${controls}${result.length?miniRows(result,20,state.offset):'<div class="empty">Нет подходящих обращений. Измените условия поиска.</div>'}${pager(result.length,state.offset,20)}</section>`;
}
function render(){
 hidePop();hideTip();sets=[];exportsList=[];tipSeries=[];
 all=rowsIn(state.a,state.b,-1);rows=state.src<0?all:all.filter(r=>r[state.model]===state.src);
 cur=metrics(rows,fee(state.src));
 const [a,b]=prev();past=a>=0?metrics(rowsIn(a,b)):{};
 rail();
 const content=({overview,sources:sourceView,funnel:funnelView,attribution:attribView,cohorts:cohortView,people:peopleView})[state.page]();
 $('#app').innerHTML=header()+content+`<footer><span>${I('time',15)} По дате первого обращения. Лечение и оплаты учтены по 15 декабря 2026.</span>${btn('help','Как считаем','textlink')}</footer>`;
 document.title=titles[state.page]+' · Мир улыбок | NNOV';
}
function dialog(title,content,cl=''){
 hideTip();
 let m=$('#modal');m.className=cl;
 m.innerHTML=`<div class="dialoghead"><h2>${title}</h2><button class="ico" aria-label="Закрыть" data-do="close">${I('x',21)}</button></div><div class="dialogbody">${content}</div>`;
 if(!m.open)m.showModal();m.scrollTop=0;document.body.classList.add('locked')
}
function closeModal(){if($('#modal').open)$('#modal').close();document.body.classList.remove('locked')}
function patient(id){
 const r=byId.get(id),v=r.value;
 if(!r)return;
 let events=r.touches.map((t,i)=>{
 let c=sources[t.c],reason=t.c===12?'Прямой переход':t.c===13?'Нет данных об источнике':[9,10].includes(t.c)?'Со слов пациента':c.subs[t.sub];
 let role=[i===0?'Первое касание':'',r.assists.includes(t.c)?'Ассист':'',t===r.touches.findLast(x=>x.c===r.last)?'Последний значимый':''].filter(Boolean).join(' · ');
 return [t.d,so(t.c),[reason,role].filter(Boolean).join(' · '),badge(t.c)]
 });
 const add=(d,title,sub,ico='tick')=>events.push([d,title,sub,`<i class="tiny">${I(ico,16)}</i>`]);
 add(r.d,entrys[r.entry],lands[r.land]+' · '+(r.entry===0?'Коллтрекинг':r.entry===1?'Форма заявки':r.entry===4?'Агрегатор':'Личные сообщения'),'people');
 if(r.step>=0)add(r.check,r.step===0?'Неквалифицирован':'Квалифицирован',r.step===0?r.loss:'Обращение №'+r.id+' · Битрикс24');
 if(r.step>=2)add(r.book,'Запись на приём','На '+dt(r.visit),'calendar');
 if(r.step>=3)add(r.visit,'Приём состоялся',services[r.service],'visit');
 if(r.step>=4)add(r.start,'Начало лечения',services[r.service],'tooth');
 for(let p of r.payments)add(p.d,p.what,`<strong>${signed(p.value,rub)}</strong> · Битрикс24`,'cash');
 let net=0,ps=[...r.payments].sort((a,b)=>a.d-b.d).map(p=>{net+=p.value;return tr([dt(p.d),rub(p.value),rub(net)])});
 const body=`<div class="subline">${status(r)}<span>${services[r.service]}</span></div>
 <div class="patienttotal"><span>Оплаты за всё время</span><strong>${rub(v)}</strong><small>Платежей · ${r.payments.filter(p=>p.value>0).length} · с учётом возвратов</small></div>
 <h3>Кому засчитать оплаты</h3><div class="credits">${Object.keys(models).map(k=>`<button aria-pressed="${k===state.model}" class="${k===state.model?'chosen':''}" data-do="credit:${k}:${id}"><small>${models[k]}</small>${named(r[k])}<b>${k===state.model?rub(v)+'  ✓':'Выбрать модель'}</b></button>`).join('')}</div>
 <p class="micro">${r.assists.length?'Ассисты · '+r.assists.map(so).join(', ')+'. Сумму получает только выбранный источник.':'У этого обращения нет других значимых источников.'}</p>
 ${r.loss&&r.step!==0?`<p class="notice">${r.loss}</p>`:''}<h3>Путь пациента</h3>
 <div class="timeline">${events.sort((a,b)=>a[0]-b[0]).map(([d,title,sub,i])=>`<div><time>${dt(d)}</time>${i}<div><b>${title}</b><small>${sub}</small></div></div>`).join('')}</div>
 ${ps.length?'<h3>Накопление оплат</h3>'+wrapTable(ths(['Дата','Сумма','Накоплено'])+'<tbody>'+ps.join('')+'</tbody>'):''}`;
 dialog('Обращение №'+id,body,'drawer');
}
function cohortCell(m,i,offset=0){
 const pool=rows.filter(r=>month(r.d)===m&&r.step>=3),end=Math.min(cut,day(m+i+1)-1);
 const items=pool.map(r=>[r,sum(r.payments,p=>p.d<=end?p.value:0)]).sort((a,b)=>b[1]-a[1]),amount=sum(items,x=>x[1]);
 dialog(full[m]+' · М'+i,`<p class="micro">Накоплено по ${dt(end)}. В знаменателе все пришедшие из этой когорты к 15 декабря.</p><div class="notice">${rub(amount)} / ${num(pool.length)} = <b>${rub(ratio(amount,pool.length))} на пациента</b></div>`+wrapTable(ths(['Пациент','Источник','К концу М'+i])+'<tbody>'+items.slice(offset,offset+12).map(([r,v])=>tr(['№'+r.id,so(r[state.model]),rub(v)],`data-do="patient:${r.id}"`)).join('')+'</tbody>')+pager(items.length,offset,12,'cell:'+m+':'+i),'drawer');
}
function help(){
 const content=[
 ['Отбор по дате','Период задаёт дату первого обращения. Результат каждого лида учитываем по 15 декабря 2026 года, включая более поздние оплаты. На графике они относятся к дате лида. Сравнение идёт с предыдущим полным месяцем или равным периодом. У недавних обращений меньше времени на лечение.'],
 ['Воронка','Один человек — один первичный лид. Повторные касания не создают новый лид. Квал — обращение по услугам клиники. Неквалы и ещё не обработанные заявки показаны отдельно. Запись, визит, начало лечения и платёж — разные события.'],
 ['Источники и посадочные','Источник описывает, как пациент узнал о клинике. Страница показывает, где он оставил обращение. Способ связи — звонок, форма, заявка на агрегаторе или личное сообщение. Для ТВ и радио учитываем слова пациента.'],
 ['Атрибуция','Выбор первого касания или последнего значимого относит к одному источнику и лид, и весь последующий результат. Прямой заход после рекламы не меняет последний значимый канал. Если другой источник неизвестен, сохраняем прямой или неопределённый. Расход закреплён за каналом.'],
 ['Ассоциированные конверсии','В разделе «Атрибуция» выберите цель. Каждый уникальный источник перед последним значимым, кроме самого последнего, получает один ассист за путь с этой целью. Сравнение моделей показывает обе версии рядом. При выборе источника учитываем его участие в любой роли.'],
 ['Оплаты и LTV','Оплаты — поступления за вычетом возвратов. LTV — накопленные оплаты на одного пришедшего, включая пациентов без платежей. Это сумма к дате среза, без прогноза. В когортах месяц определяется первым обращением. Для прошлых месяцев знаменатель фиксирован по состоянию на 15 декабря.'],
 ['Экономика','Цена лида и визита — бюджет, делённый на количество лидов или пришедших. ROAS = оплаты / рекламный бюджет. ROI = (оплаты − прямые затраты − бюджет) / бюджет × 100%. Налоги и постоянные расходы не учитываются. При разрезе без отдельного бюджета или фильтре по странице, услуге, способу связи показываем прочерк.']
 ];
 dialog('Как считаем',content.map(([t,v])=>`<h3>${t}</h3><p class="prose">${v}</p>`).join(''),'drawer');
}

function download(){
 if(!exportsList.length)return dialog('Экспорт','По текущим условиям нет данных для выгрузки.');
 const quote=v=>'"'+String(v??'').replaceAll('"','""')+'"';
 const content='\ufeff'+exportsList.map(row=>row.map(quote).join(';')).join('\r\n');
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type:'text/csv;charset=utf-8;'}));
 a.download='NNOV_'+state.page+'_'+iso(state.a)+'_'+iso(state.b)+'_'+state.model+'.csv';
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6000);
}
function hideTip(){$('#hint').hidden=true;$$('.cursor').forEach(e=>e.hidden=true)}
function placeTip(x,y,html){
 const el=$('#hint');el.innerHTML=html;el.hidden=false;
 el.style.left=Math.max(8,Math.min(innerWidth-el.offsetWidth-8,x+13))+'px';
 el.style.top=Math.max(8,y+el.offsetHeight+16<innerHeight?y+14:y-el.offsetHeight-12)+'px';
}
function getpoint(target,x){
 const el=target.closest('[data-graph]'),{points,cols}=tipSeries[+el.dataset.graph],box=el.getBoundingClientRect();
 const i=Math.max(0,Math.min(points.length-1,Math.round((x-box.left)/box.width*(points.length-1))));
 return {p:points[i],cols,i,el,len:points.length};
}
document.addEventListener('pointermove',e=>{
 if(e.pointerType==='touch'||!$('#pop').hidden||$('#modal').open)return;
 let t=e.target.closest('[data-tip]'),g=e.target.closest('[data-graph]');
 if(g){
 const {p,cols,i,el,len}=getpoint(e.target,e.clientX);
 const cursor=el.querySelector('.cursor');cursor.hidden=false;cursor.style.left=100*i/Math.max(1,len-1)+'%';
 return placeTip(e.clientX,e.clientY,`<b>${p.date}</b>${cols.map(([k,t,c])=>`<span><i style="background:${c}"></i>${t}<b>${fmt(p[k],k)}</b></span>`).join('')}`)
 }
 hideTip();if(t)placeTip(e.clientX,e.clientY,esc(t.dataset.tip));
});
let periodBefore=null,historyView=null;
function resetDetail(resetLevel=true){Object.assign(state,{stage:'all',reason:'',query:'',scope:null,offset:0,level:resetLevel?0:state.level})}
function navigate(page){
 if(page!==state.page){
 if(page==='cohorts'){
 periodBefore=[state.a,state.b];
 if(state.a===defaults.a&&state.b===defaults.b){state.a=0;state.b=cut}
 }else if(state.page==='cohorts'&&periodBefore){[state.a,state.b]=periodBefore;periodBefore=null}
 }
 resetDetail();Object.assign(state,{page,tab:0,sort:'n',dir:-1});
}
function topRender(){render();window.scrollTo(0,0)}
function change(k,v){
 if(k==='tab'){state.sort=['n','pay','bad'][v];state.dir=-1}
 if(k==='target'){state.goal=[0,3,4][v]}
 else state[k]=v;
 if(['src','land','model'].includes(k))resetDetail(k==='src');
 if(k==='level'&&state.tab===1){state.sort='pay';state.dir=-1}
 render();
}
document.addEventListener('submit',e=>{
 e.preventDefault();const f=new FormData(e.target);
 if(e.target.id==='dates'){
 let a=fromiso(f.get('a')),b=fromiso(f.get('b'));
 if(a>b){$('#warn').textContent='Начало периода должно быть раньше окончания';return}
 Object.assign(state,{a,b});
 }else if(e.target.id==='filters')Object.assign(state,{entry:+f.get('entry'),service:+f.get('service')});
 resetDetail(false);render();
});
document.addEventListener('click',e=>{
 const target=e.target;
 if(target.closest('[data-pop]')){hideTip();return showPop(target.closest('[data-pop]'))}
 if(!target.closest('#pop'))hidePop();
 if(target===$('#shade')){document.body.classList.remove('menuOpen');return}
 if(target===$('#modal')&&(e.clientX<target.getBoundingClientRect().left||e.clientY<target.getBoundingClientRect().top))return closeModal();
 if(target.closest('[data-tip].quiet'))return dialog('Пояснение',esc(target.closest('.quiet').dataset.tip));
 if(target.closest('[data-graph]')){
 const {p}=getpoint(target,e.clientX);
 historyView={...state};let scope={pool:p.pool,title:'Обращения · '+p.date};resetDetail();Object.assign(state,{page:'people',scope});return topRender()
 }
 const option=target.closest('[data-set]');
 if(option){let {set:k,v}=option.dataset;return change(k,k==='model'?v:+v)}
 const action=target.closest('[data-do]');if(!action)return;
 const [k,v,w,z]=action.dataset.do.split(':'),a=+v;
 document.body.classList.remove('menuOpen');
 switch(k){
 case 'menu':document.body.classList.add('menuOpen');return;
 case 'page':navigate(v);return topRender();
 case 'close':return closeModal();
 case 'help':return help();
 case 'range':Object.assign(state,{a,b:+w});resetDetail(false);break;
 case 'service':case 'entry':state[k]=-1;resetDetail(false);break;
 case 'reset':Object.assign(state,defaults);resetDetail();if(state.page==='cohorts'){state.a=0;state.b=cut}break;
 case 'source':navigate('sources');state.src=a;return topRender();
 case 'setsource':state.src=a;return topRender();
 case 'sources':state.src=-1;resetDetail();return topRender();
 case 'sort':state.dir=state.sort===v?-state.dir:v==='name'?1:-1;state.sort=v;break;
 case 'csv':return download();
 case 'list':{const scope=sets[a];historyView={...state};resetDetail();Object.assign(state,{page:'people',scope});return topRender()}
 case 'backlist':Object.assign(state,historyView);historyView=null;return topRender();
 case 'patient':return patient(a);
 case 'cell':return cohortCell(a,+w,+(z||0));
 case 'credit':state.model=v;if(state.scope||state.src>=0)resetDetail(false);render();return patient(+w);
 case 'offset':state.offset=a;return topRender();
 }
 render();
});
document.addEventListener('input',e=>{
 if(e.target.id==='query'){
 let pos=e.target.selectionStart;state.query=e.target.value.replace(/[^0-9]/g,'');state.offset=0;render();
 $('#query').focus({preventScroll:true});$('#query').setSelectionRange(pos,pos)
 }
});
document.addEventListener('change',e=>{
 if(['reason','stage'].includes(e.target.id)){
 state[e.target.id]=e.target.value;if(e.target.id==='stage')state.reason='';state.offset=0;render();
 }
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){hidePop();hideTip();document.body.classList.remove('menuOpen')}
 if(e.target.matches('tr[data-do]')&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.click()}
});
$('#modal').addEventListener('close',()=>document.body.classList.remove('locked'));
window.addEventListener('resize',()=>{hideTip();hidePop()});
window.addEventListener('scroll',()=>{hideTip();hidePop()},{passive:true});
render();
