/* Pure local idle-life transitions. Timestamps, inventory and claims commit together. */
(function(root){'use strict';
const crops=[{id:'carrot',name:'당근',icon:'🥕',minutes:5,value:2},{id:'berry',name:'딸기',icon:'🍓',minutes:20,value:4},{id:'pumpkin',name:'호박',icon:'🎃',minutes:60,value:8}];
const fish=[{id:'minnow',name:'피라미',icon:'🐟',value:2,weight:40},{id:'crucian',name:'붕어',icon:'🐟',value:3,weight:30},{id:'carp',name:'잉어',icon:'🐠',value:4,weight:18},{id:'catfish',name:'메기',icon:'🐟',value:6,weight:8},{id:'goldfish',name:'금빛 물고기',icon:'🐠',value:9,weight:3},{id:'moonfish',name:'달빛 물고기',icon:'✨',value:12,weight:1}];
const items=[...crops,...fish],day=t=>new Date(t+9*3600000).toISOString().slice(0,10);
function state(p){return p.idleLife||(p.idleLife={beds:{},bag:{},album:{},days:{},upgrades:[],fishing:null});}
const saleLimit=30;
function remaining(d,t=Date.now()){
 const sold=d.days[day(t)]?.sold??0;
 return Number.isSafeInteger(sold)&&sold>=0?Math.max(0,saleLimit-sold):0;
}
function today(d,t){const key=day(t);d.days[key]||={casts:0,sold:0};for(const k of Object.keys(d.days))if(k<day(t-8*86400000)){if((d.days[k].sold??0)===0&&(d.days[k].casts??0)===0)delete d.days[k]};return d.days[key];}
function apply(p,wallet,name,action,args={},now=Date.now(),random=Math.random()){
 const d=state(p),daily=today(d,now),slots=d.upgrades.includes('bed')?3:2;
 if(action==='plant'){const c=crops.find(x=>x.id===args.crop);if(!c||!Number.isInteger(args.slot)||args.slot<0||args.slot>=slots||d.beds[args.slot])return {error:'빈 텃밭과 씨앗을 골라 주세요.'};d.beds[args.slot]={id:c.id,started:now,ready:now+c.minutes*60000};return {message:c.name+' 씨앗을 심었어요. 접속을 꺼도 자라요.'};}
 if(action==='harvest'){const b=d.beds[args.slot];if(!b||now<b.ready)return {error:'아직 수확할 작물이 없어요.'};d.bag[b.id]=(d.bag[b.id]||0)+1;delete d.beds[args.slot];return {message:'수확했어요! 소답 상점에서 판매할 수 있어요.'};}
 if(action==='cast'){if(d.fishing)return {error:'먼저 드리운 낚싯대를 확인해 주세요.'};if(daily.casts>=10)return {error:'오늘 낚시는 모두 즐겼어요. 내일 다시 만나요!'};let n=Math.max(0,Math.min(.999999,random))*100,pick=fish[0];for(const f of fish){n-=f.weight;if(n<0){pick=f;break;}}d.fishing={id:pick.id,started:now,ready:now+(d.upgrades.includes('rod')?60000:120000)};daily.casts++;return {message:'낚싯대를 드리웠어요. 다른 활동을 하다가 돌아오세요.'};}
 if(action==='reel'){const f=d.fishing;if(!f||now<f.ready)return {error:'물고기를 조금 더 기다려 주세요.'};d.bag[f.id]=(d.bag[f.id]||0)+1;d.album[f.id]=(d.album[f.id]||0)+1;d.fishing=null;return {message:fish.find(x=>x.id===f.id).name+' 발견! 도감에 기록했어요.'};}
 if(action==='sell'){const item=items.find(x=>x.id===args.id);if(!item||!(d.bag[item.id]>0))return {error:'판매할 수확물이 없어요.'};if(!Number.isSafeInteger(d.bag[item.id])||!Number.isSafeInteger(Number(wallet.coins[name]??0)+item.value))return {error:'수량과 잔액을 확인해 주세요.'};if(item.value>remaining(d,now))return {error:'오늘 판매 한도는 '+saleLimit+' MC예요. 남은 수확물은 내일 팔 수 있어요.'};d.bag[item.id]--;daily.sold=(daily.sold??0)+item.value;wallet.coins[name]=(Number(wallet.coins[name])||0)+item.value;return {message:item.name+' 판매 · +'+item.value+' MC'};}
 if(action==='upgrade'){const cost={bed:40,rod:50}[args.id];if(!cost||d.upgrades.includes(args.id))return {error:'이미 갖춘 도구이거나 없는 도구예요.'};if((Number(wallet.coins[name])||0)<cost)return {error:'문코인이 부족해요.'};wallet.coins[name]-=cost;d.upgrades.push(args.id);return {message:'생활 도구를 업그레이드했어요!'};}
 return {error:'활동을 다시 선택해 주세요.'};
}
const api={saleLimit,remaining,crops,fish,items,day,state,apply};if(typeof module!=='undefined')module.exports=api;else root.MoonIdleCore=api;
})(typeof window!=='undefined'?window:globalThis);