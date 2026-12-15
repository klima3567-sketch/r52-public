"use strict";
// A day is an integer in the clinic's calendar. All money is in whole rubles.
const epoch=Date.UTC(2026,0,1),DAY=86400000;
const day=(m,d=1)=>(Date.UTC(2026,m,d)-epoch)/DAY, cut=day(11,15);
const date=d=>new Date(epoch+d*DAY), month=d=>date(d).getUTCMonth(), dom=d=>date(d).getUTCDate();
const iso=d=>date(d).toISOString().slice(0,10), fromiso=v=>(Date.parse(v+'T00:00:00Z')-epoch)/DAY;
const months='янв фев мар апр май июн июл авг сен окт ноя дек'.split(' '), full='Январь Февраль Март Апрель Май Июнь Июль Август Сентябрь Октябрь Ноябрь Декабрь'.split(' ');
const dt=d=>dom(d)+' '+months[month(d)]+(d<0?' 2025':''), range=(a,b)=>a===b?dt(a)+' 2026':(month(a)===month(b)?dom(a):dt(a))+'–'+dt(b)+' 2026';
const sources=[
 ['Яндекс Директ','Контекст',30,0.78,13500,'Поиск · услуги|РСЯ · интересы|Поиск · бренд'],
 ['Яндекс Карты','Геосервисы',15,0.87,2300,'Карточка клиники|Поиск на карте'],
 ['VK Реклама','Таргет',12,0.59,4100,'Ретаргетинг|Новая аудитория|Видео'],
 ['2ГИС','Геосервисы',8,0.83,1550,'Карточка клиники|Поиск по рубрике'],
 ['ПроДокторов','Агрегаторы',9,0.88,2400,'Карточка врача|Карточка клиники'],
 ['32doc','Агрегаторы',3,0.77,450,'Профиль врача|Каталог клиник'],
 ['Докту','Агрегаторы',3,0.76,580,'Страница врача|Рейтинг клиник'],
 ['ВКонтакте','Соцсети',5,0.69,700,'Личные сообщения|Ссылка в сообществе'],
 ['Instagram','Соцсети',4,0.72,600,'Личные сообщения|Ссылка в профиле'],
 ['Радио','Медийная реклама',3,0.7,2100,'Утренний эфир|Вечерний эфир'],
 ['Телевидение','Медийная реклама',2,0.73,3250,'Дневной эфир|Вечерний эфир'],
 ['Поиск без рекламы','Органика',5,0.85,0,'Яндекс|Google'],
 ['Прямой заход','Прямой трафик',2,0.76,0,'Ввод адреса'],
 ['Не определён','Без источника',1,0.64,0,'Нет метки']
].map(([name,group,w,q,price,subs],i)=>({name,group,w,q,price,subs:subs.split('|'),i}));
const lands=['Основной сайт','Всё на четырёх','Ортодонтия','Без сайта'];
const entrys=['Звонок','Форма на сайте','Сообщение ВКонтакте','Сообщение Instagram','Заявка на агрегаторе'];
const stages=['Лиды','Квалифицированы','Записались','Пришли','Начали лечение'];
const labels=['Неквал','Без записи','Записались','Пришли','Лечение','В обработке'];
const services=['Терапия','Имплантация','Ортодонтия','Гигиена','Протезирование','Всё на четырёх'];
const reasons=['Спам и предложения','Другая услуга','Другой город','Ошибочный номер'];
const sum=(a,f=x=>x)=>a.reduce((s,x)=>s+f(x),0),unique=a=>[...new Set(a)],times=(n,f)=>Array.from({length:n},(_,i)=>f(i));
let seed=20261215;
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const pick=a=>a[Math.floor(random()*a.length)],int=(a,b)=>Math.floor(random()*(b-a+1))+a;
const chance=x=>random()<x;
function weighted(weights){let t=random()*sum(weights);return weights.findIndex(v=>(t-=v)<0)}
function createLead(d,id,hero=false){
 let first=weighted(sources.map(s=>s.w)),path=[first];
 if(first<12 && chance(.42)){
   const tail=pick([0,1,1,1,2,2,3,4,5,6,7,8,11,11]);
   if(chance(.36))path.push(pick([1,3,4,11,2,1,7,4]));
   if(tail!==path.at(-1))path.push(tail);
 }
 if(first<12 && chance(.17))path.push(12);
 if(hero){path=[0,2,12];first=0}
 const last=path.findLast(i=>i<12)??first;
 const assists=unique(path.filter(i=>i<12&&i!==last));
 const direct=path.at(-1)===12,off=last===9||last===10;
 const social=(last===7||last===8)&&!direct&&chance(.81);
 const agg=[4,5,6].includes(last)&&!direct&&chance(.53);
 const web=!(social||agg)&&([0,2,11,12].includes(last)||direct||chance(off?.15:.34));
 const land=hero?1:web?weighted([54,23,23]):3;
 const service=land===1?5:land===2?2:weighted([37,17,14,18,12,2]);
 const entry=hero?0:social?(last===7?2:3):agg?4:(!web||chance(.63)?0:1);
 const sub=path.map((c)=>c===last&&(c===7||c===8)?Number(!social):int(0,sources[c].subs.length-1));
 if(hero)sub.splice(0,3,0,0,0);
 const touches=path.map((c,k)=>({c,sub:sub[k],d:hero?d-[12,4,0][k]:d-((path.length-1-k)*6+(k===path.length-1?0:int(0,5)))}));
 const check=d+(chance(.8)?0:1);
 let step=check>cut?-1:chance(sources[first].q)?1:0;
 const book=check+int(0,2),visit=book+int(1,9),start=visit+int(0,6);
 const wants=chance(.81),shows=chance(.79),treats=chance(.66);
 if(step===1&&wants&&book<=cut)step=2;
 if(step===2&&shows&&visit<=cut)step=3;
 if(step===3&&treats&&start<=cut)step=4;
 const loss=step===-1?'Ожидает квалификации':step===0?pick(reasons):step===1?wants?'Уточняют время':pick(['Не подошла цена','Не нашли время','Нет ответа']):step===2?visit>cut?'Ожидает визита':pick(['Неявка','Отмена записи']):step===3?treats?'Ожидает начала лечения':pick(['Думает над планом','Отложил лечение']):'';
 let payments=[];
 if(step===3&&chance(.45))payments.push({d:visit,value:1500,cost:600,what:'Консультация'});
 if(step===4&&chance(.963)){
  let n=[int(1,3),int(2,5),int(3,8),1,int(2,4),int(3,6)][service];
  let total=Math.round([14500,96000,134000,5900,72000,334000][service]*(.6+random()*.86)/n/100)*100;
  let t=start+int(0,2);
  for(let k=0;k<n&&t<=cut;k++,t+=int(14,39)){
   let value=Math.round(total*(.8+random()*.4)/100)*100;
   payments.push({d:t,value,cost:Math.round(value*(.34+random()*.25)),what:services[service]+' · этап '+(k+1)});
  }
  if(payments.length&&chance(.032)&&payments[0].d+3<=cut)payments.push({d:payments[0].d+3,value:-1000,cost:0,what:'Частичный возврат'});
 }
 let row={id,d,first,last,assists,touches,entry,land,service,check,book,visit,start,step,loss,payments};
 if(hero)Object.assign(row,{step:4,check:d,book:d+1,visit:d+3,start:d+3,loss:'',payments:[{d:d+3,value:30000,cost:13700,what:'Всё на четырёх · этап 1'},{d:d+28,value:90000,cost:39400,what:'Всё на четырёх · этап 2'}]});
 row.value=sum(row.payments,p=>p.value);row.cost=sum(row.payments,p=>p.cost);
 return row;
}
const db=[],ads=[];
for(let d=0;d<=cut;d++){
 let n=Math.round((34+month(d)*.8+7*Math.sin(d*.52)+5*Math.sin(d*.22)+int(-8,8))*(month(d)===10?1.17:1));
 for(let j=0;j<n;j++)db.push(createLead(d,10001+db.length));
 sources.forEach(c=>{if(c.price)ads.push({d,c:c.i,value:Math.round(c.price*(.79+random()*.47))})})
}
const sample=createLead(day(10,6),52001,true);db.push(sample);
const byId=new Map(db.map(r=>[r.id,r]));
const ratio=(a,b)=>b?a/b:null;
function metrics(rows,budget=null){
 const s={n:rows.length,q:0,b:0,v:0,t:0,bad:0,open:0,pay:0,cost:0,payers:0,budget};
 for(let r of rows){
  s.q+=r.step>=1;s.b+=r.step>=2;s.v+=r.step>=3;s.t+=r.step>=4;s.bad+=r.step===0;s.open+=r.step<0;
  s.pay+=r.value;s.cost+=r.cost;s.payers+=r.value>0;
 }
 return {...s,ltv:ratio(s.pay,s.v),cr:ratio(s.t,s.n),cpl:budget?ratio(budget,s.n):null,cpv:budget?ratio(budget,s.v):null,roas:ratio(s.pay,budget),roi:ratio(s.pay-s.cost-budget,budget),show:ratio(s.v,s.b),unbook:s.q-s.b,unvisit:s.b-s.v,untreat:s.v-s.t};
}
const defaults={a:day(10),b:day(11)-1,model:'first',src:-1,land:-1,entry:-1,service:-1};
const state={...defaults,page:'overview',tab:0,chart:0,cohMetric:0,goal:4,level:0,sort:'n',dir:-1,offset:0,stage:'all',reason:'',query:'',sub:-1,scope:null};
const fee=(c,a=state.a,b=state.b)=>state.land>=0||state.entry>=0||state.service>=0||!sources[c]?.price?null:sum(ads,x=>x.c===c&&x.d>=a&&x.d<=b?x.value:0);
function rowsIn(a=state.a,b=state.b,src=state.src,model=state.model){
 return db.filter(r=>r.d>=a&&r.d<=b&&(src<0||r[model]===src)&&(state.land<0||r.land===state.land)&&(state.entry<0||r.entry===state.entry)&&(state.service<0||r.service===state.service));
}
function prev(){
 let {a,b}=state;
 if(dom(a)===1&&dom(b+1)===1)return [day(month(a)-(month(b)-month(a)+1)),a-1];
 return [a-(b-a+1),a-1]
}
function cohortData(rows){
 const groups=unique(rows.map(r=>month(r.d))).sort((a,b)=>a-b);
 return groups.map(m=>{
  let pool=rows.filter(r=>month(r.d)===m),s=metrics(pool);
  let cash=times(12-m,i=>sum(pool,r=>sum(r.payments,p=>month(p.d)<=m+i?p.value:0)));
  return {m,pool,s,cash};
 });
}
