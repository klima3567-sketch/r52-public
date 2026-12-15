// Broad product demo: source reconciliation, channel analytics and loyalty.
const PLATFORM_SOURCES=[{id:'mis',name:'МИС',content:'Визиты, планы, оказанные услуги',time:'27 октября, 15:00'},{id:'crm',name:'CRM',content:'Обращения, договорённости, поручения',time:'27 октября, 15:00'},{id:'phone',name:'Телефония',content:'Звонки и результаты контактов',time:'27 октября, 14:55'},{id:'loyalty',name:'Лояльность',content:'Бонусы, программа, сегменты базы',time:'27 октября, 15:00'},{id:'ads',name:'Маркетинг',content:'Каналы и рекламный бюджет',time:'27 октября, 15:00'},{id:'payments',name:'Оплаты',content:'Поступления отдельно от оказанных услуг',time:'27 октября, 14:20'}];
let platformPeriod='month',loyaltySegment='all';
function ensurePlatform(d){if(!d.platform||d.platform.schema!==1)d.platform={schema:1,sources:{},program:{rate:5,limit:20}};for(const s of PLATFORM_SOURCES)if(!d.platform.sources[s.id])d.platform.sources[s.id]={state:s.id==='payments'&&!d.quality.sync?'delayed':'fresh',time:s.time};if(!d.platform.program)d.platform.program={rate:5,limit:20};}
function sourceReady(id){return data().platform.sources[id]?.state!=='offline';}
function platformRows(){return allLedger().filter(x=>platformPeriod==='today'?x.day===27:platformPeriod==='week'?x.day>=21:true);}
function platformTotals(){const rows=platformRows();return {revenue:sourceReady('mis')?sum(rows,x=>x.amount):null,paid:sourceReady('payments')?sum(rows,x=>x.paid):null,services:sourceReady('mis')?sum(rows,x=>x.qty):null,rows};}
function platformPeriodLabel(){return platformPeriod==='today'?'27 октября 2026':platformPeriod==='week'?'21-27 октября 2026':'1-27 октября 2026';}
function setPlatformPeriod(v){if(!['month','week','today'].includes(v))return;platformPeriod=v;mkReason='';mkStatus='all';mkOffset=0;render();}
function platformPeriodControl(){return `<label class="sr-only" for="platformPeriod">Период финансовых показателей</label><select id="platformPeriod" class="role-select" onchange="setPlatformPeriod(this.value)">${[['month','1-27 октября'],['week','21-27 октября'],['today','27 октября']].map(([k,v])=>`<option value="${k}" ${platformPeriod===k?'selected':''}>${v}</option>`).join('')}</select>`;}
function sourceState(s){return s.state==='offline'?'Нет доступа':s.state==='delayed'?'Есть задержка':'Модель обновлена';}
function platformSourceStrip(){return `<div class="platform-sources">${PLATFORM_SOURCES.map(s=>{const r=data().platform.sources[s.id];return `<button class="platform-source ${r.state}" onclick="openPlatformSource('${s.id}')"><strong>${s.name}</strong><span>${sourceState(r)}</span><small>${esc(r.time)}</small></button>`;}).join('')}</div>`;}
function platformCard(label,value,source,hint,action){return `<button class="metric platform-metric" onclick="${action}"><span class="label">${label}${ic('arrow')}</span><div class="value">${value===null?'Нет данных':typeof value==='number'?money(value):value}</div><div class="hint">${hint}</div><small>${source}</small></button>`;}
function platformOverview(){const f=platformTotals(),q=workflowRows().filter(x=>x.actionable),audit=cjmStats(CJM_TEMPLATE.items),active=data().managerTasks.filter(t=>t.state!=='done').length;return heading('Одна картина работы клиники','Данные, расхождения и действия команды. Все источники и события в этой версии смоделированы.',platformPeriodControl()+`<button class="btn" onclick="downloadOwnerBrief()">Сводка TXT</button><button class="btn" onclick="navigate('quality')">${ic('shield')}Источники и сверка</button>`)+platformSourceStrip()+`<section class="metrics wide-metrics platform-metrics">${platformCard('Оказано услуг',f.revenue,'МИС · '+platformPeriodLabel(),'Сумма по факту оказания',"navigate('economics')")}${platformCard('Получено оплат',f.paid,'Оплаты · '+platformPeriodLabel(),data().platform.sources.payments.state==='delayed'?'Снимок источника с задержкой':'Поступления отдельно от услуг',"navigate('economics')")}${platformCard('Нет следующего шага',sourceReady('crm')?String(q.length):null,'CRM + планы · на 27 октября','Случаи, по которым допустимо действие',"navigate('plans')")}${platformCard('Стандарты пути пациента',audit.done+' / '+audit.total,'CJM · локальный аудит','Подтверждено по чек-листам',"navigate('journey')")}</section><div class="platform-grid"><section class="panel"><div class="panel-head"><div><h2>Что требует решения</h2><div class="sub">Факт, основание и следующий шаг</div></div></div>${!data().quality.visits?signalMarkup({icon:'shield',title:'По явкам две разные цифры',body:`МИС: ${utilization().done}. Сводка: ${utilization().done+2}. В демонстрационной сводке учтены две отмены.`,source:'Два определения одного показателя · 27 октября',button:'Разобрать расхождение',action:'openVisitReconciliation()',badge:'Сверка'}):signalMarkup({icon:'check',title:'Явки приведены к одному определению',body:'Отмены исключены. В сверке видны исходные строки и применённое правило.',source:'Модель сверки · 27 октября',button:'Показать основание',action:'openVisitReconciliation()',badge:'Сверено'})}${dashboardSignals().filter(s=>s.icon!=='shield').map(signalMarkup).join('')}${!financials().complete?signalMarkup({icon:'money',title:'Для прибыли не хватает расходов',body:`Прямые затраты известны для ${financials().coverage}% выручки. Полный результат пока не рассчитывается.`,source:'Экономика услуг',button:'Проверить затраты',action:"navigate('economics')",badge:'Пробел'}):''}</section><section class="panel panel-pad"><div class="eyebrow">Система в работе</div><h2>От цифры к проверяемому действию</h2><div class="focus-list"><div class="focus-item"><span class="focus-num">01</span><div class="focus-body"><strong>Открыть основание</strong>Источник, период и определение показателя</div></div><div class="focus-item"><span class="focus-num">02</span><div class="focus-body"><strong>Увидеть разрыв</strong>Расхождение, потерянный шаг или стандарт</div></div><div class="focus-item"><span class="focus-num">03</span><div class="focus-body"><strong>Назначить действие</strong>Ответственный, срок и связанная карточка</div></div><div class="focus-item"><span class="focus-num">04</span><div class="focus-body"><strong>Проверить исход</strong>Запись, явка, услуга и оплата отдельно</div></div></div><button class="btn primary" onclick="navigate('assistant')">Открыть помощника</button><p class="method">${active} активных управленческих поручений. Смена периода выше относится к финансовым карточкам. Операционные очереди показывают состояние демо-дня.</p></section></div><h2 class="section-title">Возможности для руководителя и команды</h2><div class="module-grid">${[['journey','layers','Путь пациента','16 этапов, 225 стандартов и проверка по каждому сценарию.'],['marketing','chart','Маркетинг и каналы','Рекламный бюджет, воронка, ROAS и ROI по площадкам.'],['loyalty','users','Лояльность и база','Сегменты, допустимость контакта и симулятор бонусной программы.'],['plans','note','Следующий шаг','Договорённость пациента, поручение и подтверждённый исход.'],['team','phone','Качество команды','Разбор диалогов и упражнения с отдельной проверкой применения.'],['quality','shield','Доверие к цифрам','Статусы источников, расхождения и полнота данных.']].map(([id,icon,title,desc])=>`<article class="module">${ic(icon)}<h3>${title}</h3><p>${desc}</p><button class="btn text" onclick="navigate('${id}')">Открыть ${ic('arrow')}</button></article>`).join('')}</div>`;}
function openPlatformSource(id){const source=PLATFORM_SOURCES.find(s=>s.id===id);if(!source)return;const r=data().platform.sources[id];showModal(source.name+' / источник данных',`<p>${esc(source.content)}</p><div class="formula-box"><strong>${sourceState(r)}</strong><br>Снимок: ${esc(r.time)}.<br>Все события вымышлены. Реальное подключение этого источника отсутствует.</div><p>Недоступность источника скрывает связанные показатели на сводном экране, а не превращает неизвестные значения в ноль. Сохранённые события модели остаются в разделах.</p>`,`<button class="btn" onclick="setSourceState('${id}','offline')">Смоделировать недоступность</button><button class="btn primary" onclick="setSourceState('${id}','fresh')">Обновить модель источника</button>`);}
function setSourceState(id,state){if(!PLATFORM_SOURCES.some(s=>s.id===id)||!['offline','fresh'].includes(state))return;if(id==='payments')data().quality.sync=state==='fresh';Object.assign(data().platform.sources[id],{state,time:state==='fresh'?'27 октября, 15:00':data().platform.sources[id].time});logEvent('Источник '+id+': '+(state==='fresh'?'демо-снимок обновлён':'недоступен в модели'),'shield');closeModal();render();}
function visitSourceRows(){return [...Array.from({length:utilization().done},(_,i)=>({id:'V-'+(i+1),status:'Состоялся',included:true})),{id:'V-C1',status:'Отменён',included:false},{id:'V-C2',status:'Отменён',included:false}];}
function openVisitReconciliation(){const rows=visitSourceRows();showModal('Почему явки расходятся?',`<p>Один день: 27 октября 2026. МИС считает только состоявшиеся визиты. Демонстрационная сводка дополнительно включила две отмены.</p><div class="formula-box"><strong>МИС: ${rows.filter(x=>x.included).length}. Исходная сводка: ${rows.length}.</strong><br>Правило сопоставления: уникальный ID визита, один период, статус «Состоялся». После применения правила результат: ${rows.filter(x=>x.included).length}.</div><div class="table-scroll"><table class="data-table"><thead><tr><th>ID визита</th><th>Статус</th><th>В показателе явки</th></tr></thead><tbody>${rows.map(x=>`<tr><td>${x.id}</td><td>${x.status}</td><td>${x.included?'Да':'Исключается'}</td></tr>`).join('')}</tbody></table></div><p>Это работающий пример правила на вымышленных строках. Он не подтверждает автоматическую сверку реальных медицинских систем.</p>`,`<button class="btn" onclick="createReconciliationTask()">Поручить проверку</button><button class="btn primary" onclick="applyVisitRule()">Применить правило в демо</button>`);}
function applyVisitRule(){data().quality.visits=true;for(const t of data().managerTasks.filter(t=>t.kind==='quality'&&t.target==='visits')){t.state='done';t.note='Правило состоявшихся визитов применено к вымышленным исходным строкам.';}logEvent('Правило явки: исключены отменённые визиты по ID и статусу','shield');closeModal();render();toast('Сводка приведена к определению состоявшегося визита');}
function createReconciliationTask(){const t=createManagerTask('quality','visits','Проверить определение явки и исключение отмен','Анна');closeModal();openManagerTask(t.id);}
function platformQuality(){return `<section class="panel panel-pad space-top"><h2>Центр источников данных</h2><p class="cjm-section-note">В рабочем продукте здесь будут реальные подключения. Сейчас можно проверить поведение на задержке, недоступности и разных определениях показателей.</p>${platformSourceStrip()}<button class="btn primary" onclick="openVisitReconciliation()">Сверить явки по исходным строкам</button></section>`;}
// Fixed demo split. Each ledger ID has exactly one channel and one placement.
const PLATFORM_CHANNELS=[
 {id:'ads',name:'Контекстная реклама',budget:180000,sites:['Яндекс Директ · поиск','Рекламная сеть Яндекса'],flow:[8,61,75]},
 {id:'smm',name:'SMM и соцсети',budget:64000,sites:['ВКонтакте · лид-формы','Telegram · размещения'],flow:[6,47,69]},
 {id:'aggregators',name:'Агрегаторы',budget:46000,sites:['ПроДокторов','НаПоправку'],flow:[4,78,87]},
 {id:'seo',name:'Органический поиск',budget:55000,sites:['Яндекс · поиск','Google · поиск'],flow:[5,65,80]},
 {id:'maps',name:'Геосервисы',budget:25000,sites:['Яндекс Карты','2ГИС'],flow:[3,76,84]},
 {id:'referral',name:'Рекомендации',budget:0,sites:['По совету пациентов'],flow:[2,85,91]},
 {id:'direct',name:'Прямые и повторные',budget:0,sites:['Прямые обращения','Повторные обращения'],flow:[7,82,91]}
];
let mkFilter='all',mkMode='money',mkEstimate=true;
const mkMaterials={prosthetics:6000,complex:2400};
function mkHash(id){
 let h=2166136261;
 for(const ch of id)h=Math.imul(h^ch.charCodeAt(0),16777619);
 return h>>>0;
}
function platformChannelFor(row){return PLATFORM_CHANNELS[mkHash(row.id)%PLATFORM_CHANNELS.length];}
function mkDates(){const start=platformPeriod==='today'?27:platformPeriod==='week'?21:1;return Array.from({length:28-start},(_,i)=>start+i);}
function mkCost(x){
 const s=svc(x.service),actual=unitCost(s);
 if(actual!==null)return actual*x.qty;
 if(!mkEstimate||mkMaterials[s.id]==null)return null;
 return (s.payroll+s.external+mkMaterials[s.id])*x.qty;
}
// Count contacts separately from ledger lines. Daily splits also reconcile for shorter periods.
function mkDaily(c,day){
 const [volume,b,a]=c.flow,seed=mkHash(clinic+'/'+c.id+'/'+day);
 const spend=Math.round(day*c.budget/27)-Math.round((day-1)*c.budget/27);
 const leads=Math.max(1,volume+(seed%7)-3-(clinic==='endo'?1:0));
 const booked=Math.round(leads*(b+((seed>>>6)%21)-10)/100);
 const visits=Math.round(booked*(a+((seed>>>12)%19)-9)/100);
 const cut=(v,n)=>Math.round(v*n/100);
 const rate=c.sites.length===1?100:52+((seed>>>16)%21);
 const first=[cut(spend,rate),cut(leads,rate),cut(booked,rate),cut(visits,rate)];
 return c.sites.map((site,i)=>{
  const values=i?[spend,leads,booked,visits].map((v,j)=>v-first[j]):first;
  return {day,site,spend:values[0],leads:values[1],booked:values[2],visits:values[3]};
 });
}
function mkStats(rows,traffic){
 const field=k=>sum(traffic,x=>x[k]),spend=field('spend'),leads=field('leads'),booked=field('booked'),visits=field('visits');
 const revenue=sum(rows,x=>x.amount),paid=sum(rows,x=>x.paid);
 const costs=rows.map(mkCost),cost=costs.includes(null)?null:sum(costs,v=>v);
 const missing=[...new Set(rows.filter(x=>unitCost(svc(x.service))===null).map(x=>x.service))];
 const valid=sourceReady('ads')&&sourceReady('mis')&&spend>0;
 return {rows,traffic,spend,revenue,paid,leads,booked,visits,cost,missing,
  roas:valid?revenue/spend:null,roi:valid&&cost!==null?100*(revenue-cost-spend)/spend:null};
}
function marketingRows(){
 const ledger=platformRows();
 return PLATFORM_CHANNELS.map(c=>{
  const rows=ledger.filter(x=>platformChannelFor(x).id===c.id).map(x=>({...x,site:c.sites[mkHash('site/'+x.id)%c.sites.length]}));
  const traffic=mkDates().flatMap(day=>mkDaily(c,day));
  return {...c,...mkStats(rows,traffic)};
 });
}
function mkTotal(channels){return mkStats(channels.flatMap(c=>c.rows),channels.flatMap(c=>c.traffic));}
function mkVal(r,key){
 const source={spend:'ads',revenue:'mis',paid:'payments',leads:'crm',booked:'crm',visits:'mis',cost:'mis'}[key];
 return source&&!sourceReady(source)?null:r[key];
}
function mkText(r,k){
 const n=mkVal(r,k);
 if(n===null){
  if(['roi','roas'].includes(k)&&sourceReady('ads')&&!r.spend)return 'Без бюджета';
  if(k==='roi'&&r.roas!==null&&r.cost===null)return 'Затраты неизвестны';
  return 'Нет данных';
 }
 if(k==='roi')return (r.missing.length?'≈ ':'')+n.toLocaleString('ru-RU',{maximumFractionDigits:1})+' %';
 if(k==='roas')return n.toFixed(2).replace('.',',')+'×';
 return ['leads','booked','visits'].includes(k)?String(n):money(n);
}
function mkRate(n,d){return n===null||!d?'нет данных':(100*n/d).toFixed(1).replace('.',',')+' %';}
function mkPrice(r,k){return !sourceReady('ads')||mkVal(r,k)===null?'Нет данных':!r.spend||!r[k]?'Нет расчёта':money(r.spend/r[k]);}

function mkSeries(mode){mkMode=mode;render();}
function mkHint(r){
 if(!sourceReady('mis')||!sourceReady('ads'))return 'Для расчёта нужны данные МИС и маркетинга.';
 if(!r.spend)return 'Расходов на продвижение нет, поэтому ROAS и ROI не рассчитываются.';
 if(r.cost===null)return 'Не хватает прямых затрат. Заполните их в разделе «Экономика» или включите оценку.';
 return 'После прямых затрат и рекламы '+(r.roi<0?'не хватает ':'остаётся ')+(r.missing.length?'около ':'')+money(Math.abs(r.revenue-r.cost-r.spend))+'.';
}
function mkAssumption(r){
 if(!sourceReady('mis')||!sourceReady('ads')||!r.spend||!r.missing.length)return '';
 const estimates=r.missing.map(id=>esc(svc(id).name)+' - '+money(mkMaterials[id])+' за услугу').join(', ');
 return `<div class="mk-estimate"><label><input type="checkbox" ${mkEstimate?'checked':''} onchange="mkEstimate=this.checked;render()"> Оценивать недостающие затраты</label><span>${mkEstimate?'Знак ≈ указывает на расчёт с оценкой материалов.':'ROI скрыт там, где неизвестна стоимость материалов. Для оценки можно взять'} ${estimates}.</span></div>`;
}
function mkPlot(r){
 const names={revenue:'Оказано услуг',paid:'Получено оплат',spend:'Рекламный бюджет',leads:'Обращения',booked:'Записи',visits:'Визиты'};
 const keys=(mkMode==='money'?['revenue','paid','spend']:['leads','booked','visits']).filter(k=>mkVal(r,k)!==null);
 const colors={revenue:'#176652',paid:'#4277c2',spend:'#d58839',leads:'#176652',booked:'#4277c2',visits:'#d58839'};
 const dates=mkDates(),days=dates.map(d=>mkStats(r.rows.filter(x=>x.day===d),r.traffic.filter(x=>x.day===d)));
 const tabs=`<div class="mk-tabs">${[['money','Деньги'],['flow','Воронка']].map(([mode,label])=>`<button aria-pressed="${mode===mkMode}" onclick="mkSeries('${mode}')">${label}</button>`).join('')}</div>`;
 const head=`<div class="mk-head"><h2>${dates.length===1?'Показатели за день':'Динамика по дням'}</h2>${tabs}</div>`;
 if(!keys.length)return head+'<p>Источники недоступны. Проверьте раздел «Качество данных».</p>';
 const peak=Math.max(1,...days.flatMap(day=>keys.map(k=>day[k])));
 if(days.length===1)return head+keys.map(k=>`<div class="mk-day"><span>${names[k]}</span><b>${mkText(r,k)}</b><div><i style="background:${colors[k]};width:${100*r[k]/peak}%"></i></div></div>`).join('');
 const step=10**Math.floor(Math.log10(peak/4)),max=4*step*Math.ceil(peak/(step*4));
 const X=i=>(i+.5)*1000/days.length,Y=v=>180-172*v/max;
 const points=k=>days.map((d,i)=>X(i)+','+Y(d[k])).join(' ');
 const legend=keys.map(k=>`<span><i style="background:${colors[k]}"></i>${names[k]}</span>`).join('');
 const labels=Array.from({length:5},(_,i)=>{const v=max*(4-i)/4;return `<span style="top:${8+43*i}px">${v>=1000?v/1000+' тыс.':v}</span>`;}).join('');
 const marks=keys.map((k,j)=>`<polyline vector-effect="non-scaling-stroke" fill="none" stroke="${colors[k]}" stroke-width="${j===0?3:2.4}" ${k==='paid'||k==='booked'?'stroke-dasharray="6 4"':''} points="${points(k)}" stroke-linejoin="round"/>`).join('');
 const buttons=days.map((d,i)=>{
  const label=dates[i]+' октября',out=keys.map(k=>names[k]+' '+mkText(d,k)).join(' · ');
  return `<button type="button" aria-label="${label}, ${out}" onfocus="mkReadDay(this)" onpointerenter="mkReadDay(this)" onclick="mkReadDay(this)" data-day="${label}" data-values="${out}" aria-pressed="${i===days.length-1}"><span class="${i%5&&i!==days.length-1&&days.length>7?'mk-skip':''}">${dates[i]}</span></button>`;
 }).join('');
 return head+`<div class="mk-key">${legend}</div><div class="mk-plot"><div class="mk-axis">${labels}</div>
 <svg aria-hidden="true" viewBox="0 0 1000 185" preserveAspectRatio="none">
 <defs><linearGradient id="mkShade" x2="0" y2="1"><stop stop-color="${colors[keys[0]]}" stop-opacity=".16"/><stop offset="1" stop-color="${colors[keys[0]]}" stop-opacity="0"/></linearGradient></defs>
 ${[8,51,94,137,180].map(y=>`<path d="M0 ${y} H1000" stroke="#e4eae6"/>`).join('')}
 <polygon points="${X(0)},180 ${points(keys[0])} ${X(days.length-1)},180" fill="url(#mkShade)"/>${marks}</svg>
 <div class="mk-hit">${buttons}</div></div><div class="mk-read"><b id="mkDate">27 октября</b><span id="mkValues">${keys.map(k=>names[k]+' '+mkText(days.at(-1),k)).join(' · ')}</span></div>`;
}
function mkReadDay(btn){
 for(const el of btn.parentElement.children)el.setAttribute('aria-pressed',String(el===btn));
 document.getElementById('mkDate').textContent=btn.dataset.day;
 document.getElementById('mkValues').textContent=btn.dataset.values;
}
function mkFunnel(r){
 const leads=mkVal(r,'leads'),booked=mkVal(r,'booked'),visits=mkVal(r,'visits');
 const line=(k,title,desc)=>`<div class="mk-stage"><div>${title}<b>${mkText(r,k)}</b></div><div class="mk-track"><i style="width:${leads&&mkVal(r,k)!==null?100*r[k]/leads:0}%"></i></div><small>${desc}</small></div>`;
 return `<h2>От обращения до визита</h2>${line('leads','Обращения','Цена обращения · '+mkPrice(r,'leads'))}${line('booked','Записи','Из обращений · '+mkRate(booked,leads))}${line('visits','Визиты','Из записей · '+mkRate(visits,booked))}<div class="mk-visit">Цена визита <b>${mkPrice(r,'visits')}</b></div>`;
}
function mkFormula(r){
 const detail=r.roas===null?'':`<div class="mk-math">ROAS = ${money(r.revenue)} / ${money(r.spend)} = ${mkText(r,'roas')}</div>`+(r.roi===null?'':`<div class="mk-math">ROI = (${money(r.revenue)} − ${money(r.cost)} − ${money(r.spend)}) / ${money(r.spend)} × 100 % = ${mkText(r,'roi')}</div>`);
 return `<details class="mk-info"><summary>Как считаются ROAS и ROI</summary><p><b>ROAS</b> показывает стоимость оказанных услуг на рубль рекламного бюджета. <b>ROI</b> показывает, сколько процентов вернулось сверх бюджета после вычета прямых затрат на услуги и самого бюджета. Прямые затраты включают оплату специалистов, материалы и внешние работы.</p>${detail}<p>Расчёт до постоянных расходов и налогов. Оплаты показаны по дню оказания услуги. В общий расчёт входят только каналы с рекламным бюджетом. Бюджет на 1-27 октября распределён по дням равномерно, с округлением до рубля.</p></details>`;
}
function mkTable(channels){
 return `<section class="panel mk-table"><div class="mk-head"><h2>Сравнение каналов</h2><span>${platformPeriodLabel()}</span></div>
 <div class="table-scroll"><table class="data-table"><thead><tr><th>Канал</th><th>Рекламный бюджет</th><th>Обращения</th><th>Визиты</th><th>Услуги, ₽</th><th>Оплаты, ₽</th><th>ROAS</th><th>ROI</th></tr></thead>
 <tbody>${channels.map(r=>`<tr class="${mkFilter===r.id?'mk-selected':''}"><td><button onclick="openMarketingChannel('${r.id}')">${r.name} <span>→</span></button><small>${r.sites.map(s=>s.split(' · ')[0]).join(' / ')}</small></td>${['spend','leads','visits','revenue','paid','roas','roi'].map((k,i)=>`<td data-label="${['Рекламный бюджет','Обращения','Визиты','Оказано услуг','Оплаты','ROAS','ROI'][i]}" class="${k==='roi'&&r.roi<0?'mk-negative':''}">${mkText(r,k)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>`;
}
function marketingPage(){
 const channels=marketingRows(),focus=channels.find(c=>c.id===mkFilter);
 const scope=focus?mkScope(focus,mkSite,mkCampaign):null;
 const selected=scope?[scope]:channels,all=mkTotal(selected),invest=mkTotal(selected.filter(c=>c.budget));
 const select=`<select class="role-select mk-select" aria-label="Маркетинговый канал" onchange="mkSelect(this.value)"><option value="all">Все каналы</option>${channels.map(c=>`<option value="${c.id}" ${c.id===mkFilter?'selected':''}>${c.name}</option>`).join('')}</select>`;
 const sources=channels;
 const sourceSelect=`<select class="role-select ms-picker" aria-label="Источник обращений" onchange="mkPickSource(this.value)"><option value="">Все источники</option>${sources.map(c=>`<optgroup label="${c.name}">${c.sites.map((name,i)=>`<option value="${c.id}/${i}" ${focus?.id===c.id&&mkSite===i?'selected':''}>${name}</option>`).join('')}</optgroup>`).join('')}</select>`;
 const card=(label,r,k,hint)=>`<div class="panel mk-card"><span>${label}</span><strong>${mkText(r,k)}</strong><small>${hint}</small></div>`;
 const issues=PLATFORM_SOURCES.filter(s=>['ads','crm','mis','payments'].includes(s.id)&&data().platform.sources[s.id].state!=='fresh').map(s=>s.name+' · '+sourceState(data().platform.sources[s.id]));
 return heading(scope?scope.name:'Маркетинг и каналы',scope?'Показатели выбранного разреза за период. Для возврата выберите уровень выше.':'Выберите источник, чтобы сравнить кампании и открыть обращения.',select+sourceSelect+platformPeriodControl())+`
 <div class="mk">${mkTrail(focus,scope)}<section class="mk-cards">
 ${card('Рекламный бюджет',all,'spend',platformPeriodLabel())}
 ${card('Оказано услуг',all,'revenue',focus?focus.name:'Все 7 каналов')}
 ${card('Получено оплат',all,'paid',data().platform.sources.payments.state==='delayed'?'Данные с задержкой':'По оказанным услугам')}
 ${card('ROAS',invest,'roas','Выручка на 1 ₽ рекламы')}
 ${card('ROI',invest,'roi',invest.roi!==null&&invest.missing.length?'С оценкой материалов':'С учётом прямых затрат')}</section>
 ${mkInsight(scope,channels,focus)}<div class="mk-context"><span>${!focus&&sourceReady('mis')&&sourceReady('ads')?'По каналам с рекламным бюджетом оказано услуг на '+money(invest.revenue)+'. ':''}${mkHint(invest)}</span>${focus?`<button class="btn sm" onclick="openMarketingChannel('${focus.id}')">Сводка канала →</button>`:''}</div>
 <div class="mk-grid"><section class="panel mk-chart">${mkPlot(all)}</section><section class="panel mk-flow">${mkFunnel(all)}</section></div>
 ${mkAssumption(mkTotal(channels.filter(c=>c.budget)))}${mkFormula(invest)}
 ${issues.length?`<div class="mk-status">${issues.join(' / ')} <button onclick="navigate('quality')">Проверить источники →</button></div>`:''}
 <div class="ms-switch" id="msCompare"><button aria-pressed="${mkDimension==='sources'}" onclick="mkDimension='sources';render()">${mkSite<0?'Источники':'Детализация источника'}</button><button aria-pressed="${mkDimension==='channels'}" onclick="mkDimension='channels';render()">Все каналы</button></div>
 ${mkDimension==='channels'?mkTable(channels):mkComparison(channels,focus)}
 ${scope?mkRegisters(scope):''}
 <p class="method">Каждая строка услуг учитывается один раз. Воронка и причины потерь смоделированы отдельно. Один визит может включать несколько услуг.</p></div>`;
}
function openMarketingChannel(id){
 const r=marketingRows().find(x=>x.id===id);if(!r)return;
 const sites=r.sites.map(site=>{
  const s=mkStats(r.rows.filter(x=>x.site===site),r.traffic.filter(x=>x.site===site));
  const missed=sourceReady('crm')&&sourceReady('mis')?`Без записи осталось ${s.leads-s.booked} из ${s.leads} обращений. Записей без визита - ${s.booked-s.visits}. ${s.leads-s.booked>s.booked-s.visits?'Проверьте ответы на обращения и доступные окна.':s.booked>s.visits?'Проверьте подтверждения визитов.':'Все обращения дошли до визита.'}`:'Для разбора воронки нужны CRM и МИС.';
  return `<article class="mk-site"><h3>${mkDrillButton({id:r.id,site:r.sites.indexOf(site),part:-1},site)}</h3><div class="mk-pairs">${[['spend','Рекламный бюджет'],['leads','Обращения'],['booked','Записи'],['visits','Визиты'],['revenue','Оказано услуг'],['paid','Получено оплат'],['roas','ROAS'],['roi','ROI']].map(([k,label])=>`<span>${label}<b>${mkText(s,k)}</b></span>`).join('')}<span>Цена обращения<b>${mkPrice(s,'leads')}</b></span><span>Цена визита<b>${mkPrice(s,'visits')}</b></span></div><p>${missed}</p></article>`;
 }).join('');
 const rows=sourceReady('mis')?`<details class="mk-info"><summary>Исходные строки услуг (${r.rows.length})</summary><div class="table-scroll"><table class="data-table"><thead><tr><th>Октябрь</th><th>Услуга и площадка</th><th>Услуги</th><th>Оплачено</th></tr></thead><tbody>${r.rows.sort((a,b)=>a.day-b.day).map(x=>`<tr><td>${x.day}<small>${esc(x.id)}</small></td><td>${esc(svc(x.service).name)} × ${x.qty}<small>${x.site}</small></td><td>${money(x.amount)}</td><td>${sourceReady('payments')?money(x.paid):'Нет данных'}</td></tr>`).join('')}</tbody></table></div></details>`:'<p>Строки услуг недоступны.</p>';
 showModal(r.name,`<div class="mk-modal"><b>${platformPeriodLabel()}</b><p>${mkHint(r)} ${r.roi!==null&&r.missing.length?'Знак ≈ означает оценку затрат на материалы.':''}</p>${sites}${mkFormula(r)}${rows}</div>`,`<button class="btn" onclick="closeModal()">Закрыть</button><button class="btn primary" onclick="closeModal();mkSelect('${id}',-1,-1,true)">График канала</button>`);
}

function loyaltyAccounts(){return data().plans.map((p,i)=>({plan:p,case:workflowCase(p),points:500+(i*700)%6500,segment:workflowCase(p).group}));}
function setLoyaltySegment(v){loyaltySegment=v;render();}
function loyaltySimulation(price,balance,rate,limit){if(![price,balance,rate,limit].every(Number.isFinite)||price<0||balance<0||rate<0||rate>30||limit<0||limit>50)return null;const redeemed=Math.min(balance,Math.floor(price*limit/100)),cash=price-redeemed;return {redeemed,cash,earned:Math.floor(cash*rate/100)};}
function renderLoyaltySimulation(){const get=id=>Number(document.getElementById(id).value);const out=loyaltySimulation(get('loyaltyPrice'),get('loyaltyBalance'),get('loyaltyRate'),get('loyaltyLimit'));document.getElementById('loyaltySimResult').innerHTML=out?`<strong>К оплате: ${money(out.cash)}</strong><br>Можно применить ${out.redeemed} баллов. Начисление после оплаты: ${out.earned} баллов.<br><small>Условный расчёт: 1 балл даёт 1 ₽ скидки. Фактическая услуга и оплата в модели не создаются.</small>`:'Проверьте значения: начисление 0-30%, списание до 50%, цена и баланс неотрицательные.';}
function saveLoyaltyProgram(){const rate=Number(document.getElementById('loyaltyRate').value),limit=Number(document.getElementById('loyaltyLimit').value);if(!loyaltySimulation(100,0,rate,limit)){toast('Проверьте параметры программы.');return;}data().platform.program={rate,limit};persist();toast('Параметры демонстрационной программы сохранены');}
function loyaltyPage(){const all=loyaltyAccounts(),rows=all.filter(x=>loyaltySegment==='all'||x.segment===loyaltySegment),p=data().platform.program;return heading('База пациентов и лояльность','Сегменты связаны с актуальными планами. Медицинские паузы и ограничения контакта сохраняются.')+`<section class="metrics wide-metrics">${metric('Планов в базе',all.length,'Демонстрационные коды пациентов','users')}${metric('Допустимо действие',all.filter(x=>x.case.actionable).length,'По правилам очереди координатора','note')}${metric('Контакт ограничен',all.filter(x=>x.segment==='excluded').length,'Повторное поручение не предлагается','shield')}${metric('Бонусный баланс',sourceReady('loyalty')?sum(all,x=>x.points)+' баллов':'Нет данных','Баллы не равны оплатам и выручке','layers')}</section><div class="toolbar"><div class="tabs">${[['all','Вся база'],['action','Нет следующего шага'],['waiting','Пауза / ожидание'],['excluded','Ограничен контакт'],['scheduled','Записаны']].map(([k,v])=>`<button class="${loyaltySegment===k?'active':''}" onclick="setLoyaltySegment('${k}')">${v}</button>`).join('')}</div></div><section class="panel table-scroll"><table class="data-table"><thead><tr><th>Пациент / план</th><th>Текущий шаг</th><th>Бонусы модели</th><th>Договорённость</th><th></th></tr></thead><tbody>${rows.map(x=>`<tr><td><strong>${esc(x.plan.patient)}</strong><small>${x.plan.id}</small></td><td>${esc(x.case.title)}</td><td>${sourceReady('loyalty')?x.points+' баллов':'Нет данных'}</td><td>${esc(x.case.proof)}</td><td><button class="btn sm" onclick="openWorkflowCase('${x.plan.id}')">Разобрать случай</button></td></tr>`).join('')||'<tr><td colspan="5">В этом сегменте пока нет случаев.</td></tr>'}</tbody></table></section><section class="panel panel-pad space-top"><h2>Симулятор бонусной программы</h2><p class="cjm-section-note">Можно обсудить условия программы и проверить арифметику. Этот расчёт не меняет счета, услуги и поступления.</p><div class="cjm-form-grid">${[['loyaltyPrice','Стоимость услуги в примере',10000,0,10000000],['loyaltyBalance','Доступные баллы в примере',1500,0,10000000],['loyaltyRate','Начисление, %',p.rate,0,30],['loyaltyLimit','Предел списания, %',p.limit,0,50]].map(([id,label,value,min,max])=>`<div class="field"><label for="${id}">${label}</label><input id="${id}" type="number" min="${min}" max="${max}" value="${value}" oninput="renderLoyaltySimulation()"></div>`).join('')}</div><div id="loyaltySimResult" class="cjm-evidence">Нажмите «Рассчитать», чтобы увидеть модель оплаты и баллов.</div><div class="actions"><button class="btn primary" onclick="renderLoyaltySimulation()">Рассчитать</button><button class="btn" onclick="saveLoyaltyProgram()">Сохранить параметры программы</button></div></section>`;}
const platformSeedBase=suiteSeed;suiteSeed=function(key){const d=platformSeedBase(key);ensurePlatform(d);return d;};
for(const d of Object.values(DB))ensurePlatform(d);
NAV.splice(6,0,['marketing','chart','Маркетинг и каналы'],['loyalty','users','Лояльность и база']);
ROLES.owner.views=NAV.map(x=>x[0]);for(const key of ['admin','coordinator'])if(!ROLES[key].views.includes('loyalty'))ROLES[key].views.push('loyalty');
const platformRenderBase=render;render=function(){ensurePlatform(data());platformRenderBase();};
const platformOverviewBase=overview;overview=function(){return role==='owner'?platformOverview():platformOverviewBase();};
const platformResolveBase=resolveQuality;resolveQuality=function(id){if(id==='visits')return openVisitReconciliation();if(id==='sync'){data().platform.sources.payments={state:'fresh',time:'27 октября, 15:00'};}return platformResolveBase(id);};
const platformQualityBase=qualityPage;qualityPage=function(){return platformQualityBase()+platformQuality();};
render();

function downloadOwnerBrief(){const f=platformTotals(),lines=['NNOV Клиника / демонстрационная сводка','Финансовый период: '+platformPeriodLabel(),'Оказано услуг: '+(f.revenue===null?'источник недоступен':money(f.revenue)),'Получено оплат: '+(f.paid===null?'источник недоступен':money(f.paid)),'Операционные очереди: 27 октября 2026','Без следующего шага: '+workflowRows().filter(x=>x.actionable).length,'Расхождение по явке: '+(data().quality.visits?'правило применено':'требует проверки'),'CJM: '+cjmStats(CJM_TEMPLATE.items).done+' из 225 стандартов подтверждено','Источники:',...PLATFORM_SOURCES.map(s=>s.name+': '+sourceState(data().platform.sources[s.id])),'Следующие действия:',...data().managerTasks.filter(t=>t.state!=='done').map(t=>t.id+': '+t.title+' / '+t.admin+' / '+t.due),'Все данные вымышлены. Внешняя доставка и подключение к системам отсутствуют.'];downloadText('NNOV_Clinic_Owner_Brief.txt',lines.join('\n'),'text/plain;charset=utf-8');}
const platformPilotBase=pilotPage;pilotPage=function(){return heading('NNOV Клиника: возможности продукта','Широкое демо единой среды для собственника и команды. Рабочий релиз после проверки потребностей будет уже.')+`<section class="panel brief"><div class="eyebrow">Данные, пациенты и исполнение</div><h2>Собственник видит картину. Команда получает конкретное действие.</h2><p>Источники и сверка, финансовые показатели, CJM и чек-листы, координация, каналы, лояльность, качество общения и обучение связаны одной демонстрационной моделью.</p><div class="actions"><button class="btn lime" onclick="navigate('overview')">Сводный экран</button><button class="btn" onclick="downloadOwnerBrief()">Сводка к планёрке TXT</button></div></section><div class="module-grid space-top">${NAV.filter(x=>x[0]!=='pilot').map(([id,icon,label])=>`<article class="module">${ic(icon)}<h3>${label}</h3><p>Работающий раздел демонстрационной модели с переходами и связанными событиями.</p><button class="btn text" onclick="navigate('${id}')">Открыть раздел</button></article>`).join('')}</div><section class="panel panel-pad space-top"><h2>Следующий этап рабочего продукта</h2><p class="method">Реальные подключения, единая идентификация событий, серверное хранение, права и обновление источников. Их состав определяем по данным клиники. Работающий демо-интерфейс не подтверждает готовность интеграций, уникальность на рынке или экономический эффект.</p></section><details class="workflow-details"><summary>Протокол первого ограниченного пилота</summary>${platformPilotBase()}</details>`;};
render();

mkStart();
