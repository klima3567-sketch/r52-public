// Display taxonomy for anonymous, deterministic demo data. Keys are stable across clinics.
const MK_SOURCES={
 ads:[
  ['yandex','cpc','Кампании','Брендовые запросы','Поиск по услугам'],
  ['yandex','display','Кампании','Новая аудитория','Ретаргетинг']],
 smm:[
  ['vk','lead_form','Объявления','Видео с врачом','Карусель услуг'],
  ['telegram','paid_post','Размещения','Городской канал','Районное сообщество']],
 aggregators:[
  ['prodoctorov','referral','Карточки','Профили врачей','Страница клиники'],
  ['napopravku','referral','Карточки','Профили врачей','Каталог услуг']],
 seo:[
  ['yandex','organic','Страницы входа','Страницы услуг','Статьи и ответы'],
  ['google','organic','Страницы входа','Страницы услуг','Профили врачей']],
 maps:[
  ['yandex_maps','local','Точки входа','Поиск по названию','Поиск по категории'],
  ['2gis','local','Точки входа','Поиск по названию','Поиск по категории']],
 referral:[['recommendation','offline','Рекомендации','Семья','Друзья и коллеги']],
 direct:[
  ['direct','direct','Точки входа','Номер клиники','Прямой заход на сайт'],
  ['retention','crm','Повторные контакты','Напоминание о визите','Самостоятельная запись']]
};
const MK_REASONS={
 lost:[['Не дозвонились','Проверить время и число попыток обратного звонка.'],['Не подошло время','Проверить доступные окна и предлагались ли альтернативы.'],['Уточняли цену','Сверить цену в объявлении и в ответе администратора.']],
 missed:[['Отмена записи','Проверить, предложили ли другую дату.'],['Неявка','Проверить подтверждение записи и доставку напоминания.']],
 visit:[['Визит состоялся','Визит учтён в воронке. Финансовые строки доступны отдельно.']]
};
let mkSite=-1,mkCampaign=-1,mkDimension='sources',mkMetric='flow',mkStatus='all',mkOffset=0,mkSort='leads',mkReason='';
function mkSelect(id,site=-1,campaign=-1,goTop=false){
 const channel=PLATFORM_CHANNELS.find(c=>c.id===id);
 mkFilter=channel?.id||'all';
 mkSite=channel?.sites[site]&&Number.isInteger(site)?site:-1;
 mkCampaign=mkSite>=0&&[0,1].includes(campaign)?campaign:-1;
 mkStatus='all';mkReason='';mkOffset=0;mkDimension='sources';
 if(window.location?.protocol?.startsWith('http')&&window.history){
  const route=mkFilter==='all'?'':'/'+mkFilter+(mkSite<0?'':'/'+mkSite+(mkCampaign<0?'':'/'+mkCampaign));
  window.history.replaceState(null,'','#marketing'+route);
 }
 render();
 if(goTop)window.scrollTo(0,0);
}
function mkStart(){
 const m=(window.location?.hash||'').match(/^#marketing(?:\/([a-z]+)(?:\/([01])(?:\/([01]))?)?)?$/);
 if(!m)return;
 role='owner';view='marketing';mkSelect(m[1],Number(m[2]),Number(m[3]),true);
}
function mkScope(c,site=-1,part=-1){
 const placement=c.sites[site],meta=MK_SOURCES[c.id][site];
 const traffic=c.traffic.filter(d=>site<0||d.site===placement).flatMap(d=>{
  const idx=c.sites.indexOf(d.site);
  const seed=mkHash(c.id+'/'+idx+'/'+d.day+'/split');
  const rate=42+seed%26;
  const cut=Math.round(d.spend*rate/100);
  const pieces=[0,1].map(n=>({...d,idx,part:n,spend:n?d.spend-cut:cut,leads:0,booked:0,visits:0,contacts:[]}));
  for(let i=0;i<d.leads;i++){
   const id=[clinic==='implant'?'D':'K',c.id.toUpperCase(),idx+1,String(d.day).padStart(2,'0'),i+1].join('-');
   const group=mkHash(id+'/campaign')%100<rate?0:1;
   const dest=pieces[group],status=i<d.visits?'visit':i<d.booked?'missed':'lost';
   const [reason,next]=MK_REASONS[status][mkHash(id+'/reason')%MK_REASONS[status].length];
   const types=c.id==='smm'?(idx?['Сообщение','Заявка на сайте']:['Лид-форма','Сообщение']):['Звонок','Онлайн-заявка'];
   const type=types[mkHash(id+'/type')%types.length];
   dest.leads++;dest.booked+=Number(i<d.booked);dest.visits+=Number(i<d.visits);
   dest.contacts.push({id,day:d.day,site:d.site,idx,part:group,type,status,reason,next});
  }
  return pieces.filter(x=>part<0||x.part===part);
 });
 // Ledger and contacts have independent attribution. Never manufacture a patient-to-payment join.
 const rows=c.rows.filter(x=>site<0||x.site===placement).map(x=>({...x,part:mkHash('group/'+x.id)%2})).filter(x=>part<0||x.part===part);
 const name=site<0?c.name:part<0?placement:meta[3+part];
 return {id:c.id,name,site,part,meta,channel:c.name,placement,budget:c.budget,...mkStats(rows,traffic)};
}
function mkDrillButton(r,label,extra=''){
 return `<button class="ms-link ${extra}" onclick="closeModal();mkSelect('${r.id}',${r.site},${r.part},true)">${label} <span aria-hidden="true">→</span></button>`;
}
function mkTrail(c,scope){
 if(!c)return '';
 const back=(label,i=-1)=>`<button onclick="mkSelect('${c.id}',${i},-1,true)">${label}</button>`;
 const levels=['<button onclick="mkSelect(\'all\',-1,-1,true)">Все каналы</button>'];
 if(mkSite>=0)levels.push(back(c.name));
 if(mkCampaign>=0)levels.push(back(scope.placement,mkSite));
 levels.push('<strong>'+scope.name+'</strong>');
 const buttons=mkSite<0?c.sites.map((name,i)=>mkDrillButton({id:c.id,site:i,part:-1},name)):
  scope.meta.slice(3).map((name,i)=>mkDrillButton({id:c.id,site:mkSite,part:i},name,i===mkCampaign?'current':''));
 return `<nav aria-label="Уровни маркетинговой аналитики" class="ms-trail">${levels.join('<span>›</span>')}</nav>
 <div class="ms-choices"><span>${mkSite<0?'Источники':scope.meta[2]}</span>${buttons.join('')}${mkSite>=0?'<small>'+scope.meta[0]+' / '+scope.meta[1]+'</small>':''}</div>`;
}
function mkBreakdown(channels){
 const selected=channels.find(c=>c.id===mkFilter);
 const list=selected?[selected]:channels;
 if(mkSite>=0&&selected)return [0,1].map(n=>mkScope(selected,mkSite,n));
 return list.flatMap(c=>c.sites.map((s,i)=>mkScope(c,i)));
}
const MK_COLUMNS={
 flow:[['spend','Бюджет'],['leads','Обращения'],['booked','Записи'],['visits','Визиты'],['conversion','В визит'],['cpl','Цена обращения'],['cpv','Цена визита']],
 money:[['spend','Бюджет'],['revenue','Услуги'],['paid','Оплаты'],['cost','Прямые затраты'],['roas','ROAS'],['roi','ROI']],
 losses:[['leads','Обращения'],['lost','Без записи'],['toBook','В запись'],['booked','Записи'],['missed','Без визита'],['toVisit','Явка'],['visits','Визиты']]
};
function mkCell(r,k){
 const l=mkVal(r,'leads'),b=mkVal(r,'booked'),v=mkVal(r,'visits'),s=mkVal(r,'spend');
 const ratio=(n,d)=>[n===null||!d?null:n/d,mkRate(n,d)];
 if(k==='conversion')return ratio(v,l);
 if(k==='toBook')return ratio(b,l);
 if(k==='toVisit')return ratio(v,b);
 if(k==='lost'||k==='missed'){
  const [a,z]=k==='lost'?[l,b]:[b,v];
  return a===null||z===null?[null,'Нет данных']:[a-z,String(a-z)];
 }
 if(k==='cpl'||k==='cpv'){
  const divisor=k==='cpl'?l:v;
  return [s&&divisor?s/divisor:null,mkPrice(r,k==='cpl'?'leads':'visits')];
 }
 return [mkVal(r,k),(k==='cost'&&r.missing.length&&mkVal(r,k)!==null?'≈ ':'')+mkText(r,k)];
}
function mkOrdered(channels){
 return mkBreakdown(channels).sort((a,b)=>(mkCell(b,mkSort)[0]??-Infinity)-(mkCell(a,mkSort)[0]??-Infinity));
}
function mkComparison(channels,focus){
 const list=mkOrdered(channels),cols=MK_COLUMNS[mkMetric],title=mkSite<0?'По источникам':MK_SOURCES[focus.id][mkSite][2];
 const tab=(v,name)=>`<button aria-pressed="${v===mkMetric}" onclick="mkMetric='${v}';mkSort='${v==='flow'?'leads':v==='money'?'revenue':'lost'}';render()">${name}</button>`;
 const best=list.find(x=>mkCell(x,mkSort)[0]!==null);
 const caption=cols.find(x=>x[0]===mkSort)?.[1];
 return `<section class="panel ms-compare"><div class="mk-head"><h2>${title} <small>· ${list.length}</small></h2>
 <div class="mk-tabs">${tab('flow','Воронка')}${tab('money','Деньги')}${tab('losses','Потери')}</div>
 <button class="btn sm" onclick="mkExportSources()">Скачать CSV</button></div>
 <div class="ms-order"><span>По убыванию</span> <select class="role-select" aria-label="Сортировка источников" onchange="mkSort=this.value;render()">${cols.map(([k,label])=>`<option value="${k}" ${k===mkSort?'selected':''}>${label}</option>`).join('')}</select>
 ${best&&mkCell(best,mkSort)[0]>0?`<span>Максимум по показателю «${caption}» · <b>${best.name}</b> · ${mkCell(best,mkSort)[1]}</span>`:''}</div>
 <div class="table-scroll"><table class="data-table"><thead><tr><th>${mkSite<0?'Источник':'Разрез'}</th>${cols.map(([k,name])=>`<th>${name}</th>`).join('')}</tr></thead><tbody>
 ${list.map(x=>`<tr class="${x.part>=0&&x.part===mkCampaign?'mk-selected':''}"><td>${mkDrillButton(x,x.name)}<small>${x.part<0?x.channel:x.placement}</small></td>
 ${cols.map(([k,name])=>`<td data-label="${name}" class="${k==='roi'&&x.roi<0?'mk-negative':''}">${mkCell(x,k)[1]}</td>`).join('')}</tr>`).join('')}
 </tbody></table></div></section>`;
}
function mkExportSources(){
 const columns=Array.from(new Map(Object.values(MK_COLUMNS).flat()));
 const head=['Клиника','Период','Канал','Источник','Разрез','source','medium',...columns.map(([k,name])=>name+(['conversion','toBook','toVisit','roi'].includes(k)?' %':'')),'Оценка материалов'];
 const rows=mkOrdered(marketingRows()).map(x=>[cfg().name,platformPeriodLabel(),x.channel,x.placement,x.part<0?'':x.name,x.meta[0],x.meta[1],...columns.map(([k])=>{
  const n=mkCell(x,k)[0];
  return n===null?'':String(Math.round(n*(['conversion','toBook','toVisit'].includes(k)?100:1)*100)/100).replace('.',',');
 }),mkVal(x,'cost')===null?'Нет данных':x.missing.length?'Да':'Нет']);
 const csv=[head,...rows].map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(';')).join('\r\n');
 downloadText('NNOV-'+clinic+'-'+mkFilter+'-'+platformPeriod+'.csv',csv,'text/csv;charset=utf-8');
}
function mkContactList(r){return r.traffic.flatMap(x=>x.contacts).sort((a,b)=>b.day-a.day||a.id.localeCompare(b.id));}
function mkContactsReady(){return sourceReady('crm')&&sourceReady('mis');}
function mkFocusScope(){
 const c=marketingRows().find(x=>x.id===mkFilter);
 return c?mkScope(c,mkSite,mkCampaign):null;
}
function mkContact(id){
 const r=mkFocusScope();
 if(!r||!mkContactsReady())return;
 const item=mkContactList(r).find(x=>x.id===id);
 if(!item)return;
 const meta=MK_SOURCES[r.id][item.idx];
 const track=['Обращение','Запись','Визит'].map((t,i)=>`<span class="${i===0||i===1&&item.status!=='lost'||item.status==='visit'?'active':''}">${t}</span>`).join(' → ');
 showModal('Обращение '+esc(id),`<div class="ms-path">${track}</div><div class="ms-record">${[
  ['Дата',item.day+' октября 2026'],['Канал',r.channel],['Источник',item.site],['Источник / тип трафика',meta[0]+' / '+meta[1]],['Разрез',meta[3+item.part]],['Способ обращения',item.type],['Результат',item.reason]
 ].map(([label,v])=>`<div><span>${label}</span><b>${esc(v)}</b></div>`).join('')}</div><p>${item.next}</p>`,`<button class="btn" onclick="closeModal()">К списку</button><button class="btn primary" onclick="closeModal();mkSelect('${r.id}',${item.idx},${item.part},true)">Открыть разрез</button>`);
}
function mkContactsFilter(state,reason='',offset=0){
 mkStatus=state;mkReason=reason;mkOffset=offset;
 const el=document.getElementById('msContacts');
 if(el)el.innerHTML=mkContactsBody(mkFocusScope());
}
function mkContactsBody(r){
 if(!r||!mkContactsReady())return '<p>Для списка обращений нужны данные CRM и МИС.</p>';
 const items=mkContactList(r),groups=[['all','Все'],['lost','Без записи'],['missed','Без визита'],['visit','С визитом']];
 const counts=groups.map(([k,label])=>`<button aria-pressed="${mkStatus===k}" onclick="mkContactsFilter('${k}')">${label} <b>${k==='all'?items.length:items.filter(i=>i.status===k).length}</b></button>`).join('');
 const scoped=items.filter(i=>mkStatus==='all'||i.status===mkStatus);
 const reasons=Object.values(MK_REASONS).flat().filter(([reason])=>scoped.some(i=>i.reason===reason)&&reason!=='Визит состоялся');
 const causes=reasons.map(([reason])=>`<button aria-pressed="${reason===mkReason}" onclick="mkContactsFilter('${mkStatus}','${mkReason===reason?'':reason}')">${reason} · ${scoped.filter(i=>i.reason===reason).length}</button>`).join('');
 if(mkReason&&!scoped.some(i=>i.reason===mkReason))mkReason='';
 const rows=scoped.filter(i=>!mkReason||i.reason===mkReason);
 const offset=mkOffset<rows.length?mkOffset:0;
 const page=rows.slice(offset,offset+8);
 const next=rows[0]&&mkReason?rows[0].next:'';
 return `<div class="ms-filters">${counts}</div>${causes?`<div class="ms-causes">${causes}</div>`:''}${next?`<p class="ms-action">${next}</p>`:''}
 ${page.map(x=>`<button class="ms-row" onclick="mkContact('${x.id}')"><span><b>${x.id}</b><small>${x.day} октября · ${x.type}</small></span><span>${x.site}<small>${MK_SOURCES[r.id][x.idx][3+x.part]}</small></span><span class="ms-${x.status}">${x.reason}</span><b>→</b></button>`).join('')||'<p>За выбранный период таких обращений нет.</p>'}
 ${rows.length?`<div class="ms-pages"><button class="btn sm" ${offset===0?'disabled':''} onclick="mkContactsFilter(mkStatus,mkReason,${offset-8})">Назад</button><span>${offset+1}-${offset+page.length} из ${rows.length}</span><button class="btn sm" ${offset+page.length>=rows.length?'disabled':''} onclick="mkContactsFilter(mkStatus,mkReason,${offset+8})">Далее</button></div>`:''}`;
}
function mkServices(r){
 if(!sourceReady('mis'))return '<p>Нет данных МИС об услугах.</p>';
 const groups=[...new Set(r.rows.map(x=>x.service))].map(id=>{
  const rows=r.rows.filter(x=>x.service===id);
  return {name:svc(id).name,qty:sum(rows,x=>x.qty),...mkStats(rows,[])};
 }).sort((a,b)=>b.revenue-a.revenue);
 return `<div class="ms-services">${groups.map(g=>`<details><summary><span>${esc(g.name)} · ${g.qty} шт.</span><b>${money(g.revenue)}</b></summary>
 <p>Поступления · ${mkText(g,'paid')} / Прямые затраты · ${mkCell(g,'cost')[1]}</p>
 ${g.rows.map(x=>`<div><span>${esc(x.id)} · ${x.day} октября · ${x.qty} шт.</span><b>${money(x.amount)}</b></div>`).join('')}</details>`).join('')||'<p>Нет строк услуг за период.</p>'}</div>`;
}
function mkRegisters(r){
 const lost=r.leads-r.booked,missed=r.booked-r.visits;
 const bucket=lost>=missed?'lost':'missed';
 const reasons=MK_REASONS[bucket].map(([reason,action])=>({reason,action,n:mkContactList(r).filter(x=>x.reason===reason).length})).sort((a,b)=>b.n-a.n);
 const top=reasons[0];
 return `<div class="ms-detail" id="msRegister"><section class="panel panel-pad"><h2>Обращения · ${r.name}</h2>
 ${mkContactsReady()&&top.n?`<div class="ms-alert"><b>${bucket==='lost'?'Без записи':'Записей без визита'} · ${Math.max(lost,missed)}</b><span>Чаще всего · ${top.reason.toLowerCase()} (${top.n}). ${top.action}</span><button onclick="mkContactsFilter('${bucket}','${top.reason}')">Показать обращения →</button></div>`:''}
 <div id="msContacts">${mkContactsBody(r)}</div></section>
 <section class="panel panel-pad"><h2>Какие услуги оказаны</h2><p>Услуги на сумму ${mkText(r,'revenue')}. Раскройте строку для сверки.</p>${mkServices(r)}
 <p>В демо обращения и услуги распределены отдельно. Суммы относятся к источнику в целом. Связи с конкретным обращением нет.</p></section></div>`;
}
function mkPickSource(value){
 const [id,idx]=value.split('/');
 mkSelect(id||mkFilter,Number(idx));
}
function mkJumpTo(section){
 document.getElementById(section)?.scrollIntoView?.({block:'start'});
}
function mkInsight(r,channels,c){
 const jump=(id,t)=>`<button class="ms-link" onclick="mkJumpTo('${id}')">${t} ↓</button>`;
 if(!r)return `<div class="ms-shortcuts">${jump('msCompare','Сравнить 13 источников')}</div>`;
 const parent=mkCampaign>=0?mkScope(c,mkSite):mkSite>=0?c:mkTotal(channels);
 let result='';
 if(mkContactsReady()&&r.leads&&parent.leads){
  const diff=(100*r.visits/r.leads-100*parent.visits/parent.leads);
  const title=mkCampaign>=0?'по источнику':mkSite>=0?'по каналу':'по клинике';
  const delta=Math.abs(diff)<0.05?'как в среднем '+title:'на '+Math.abs(diff).toFixed(1).replace('.',',')+' п. п. '+(diff>0?'выше':'ниже')+' среднего '+title;
  result=`<span>До визита дошли <b>${r.visits} из ${r.leads}</b> (${mkRate(r.visits,r.leads)}), ${delta}.</span>`;
 }
 return `<div class="ms-shortcuts">${result}${jump('msCompare','Сравнить')}${jump('msRegister','К обращениям')}</div>`;
}
window.addEventListener?.('hashchange',mkStart);
