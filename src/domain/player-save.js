/* A portable projection, never a dump of the shared classroom browser. */
(function(root){
'use strict';
const MAX=96000;
function check(ok){if(!ok)throw Error('저장 기록을 확인할 수 없어요. 기존 기록은 유지됩니다.');}
const dict=v=>v&&typeof v==='object'&&!Array.isArray(v);
const num=(n=0)=>{check(Number.isSafeInteger(n)&&n>=0);return n;};
const id=v=>typeof v==='string'&&/^[\w-]{1,80}$/.test(v)&&!Object.hasOwn(Object.prototype,v);
const ids=(list=[])=>{check(Array.isArray(list)&&list.every(id));return [...new Set(list)]};
const map=(obj={},key=id,value=num)=>{check(dict(obj));return Object.fromEntries(Object.keys(obj).sort().filter(key).map(k=>[k,value(obj[k],k)]));};
const numbers=(obj,keys)=>map(obj,k=>keys.includes(k));
const dates=k=>/^\d{4}-\d{2}-\d{2}$/.test(k);
const pick=(obj,keys)=>Object.fromEntries(keys.filter(k=>obj?.[k]!==undefined).map(k=>[k,obj[k]]));
const looks=['hair','hairColor','face','cloth','acc','shoes'];
function project(a){
 check(dict(a));
 const e=a.equipment||{},j=a.journey||{},life=a.idleLife||{},animal=a.animalFriends||{};
 const job=b=>{check(id(b.id));return {id:b.id,started:num(b.started),ready:num(b.ready)}};
 const equipment={items:ids(e.items),equipped:map(e.equipped,k=>['hat','cloth','weapon','shoes'].includes(k),v=>{check(!v||id(v));return v||''}),ranks:map(e.ranks),starter:!!e.starter};
 const avatar=numbers(a.avatar,looks);
 if(['girl','boy'].includes(a.avatar?.gender))avatar.gender=a.avatar.gender;
 for(const [k,v] of Object.entries(equipment.equipped))if(v)avatar['battle'+k[0].toUpperCase()+k.slice(1)]=v;
 const pets=map(animal.owned,k=>/^friend-\d\d$/.test(k),v=>numbers(v,['metAt','bond','mealDay','treatDay']));
 const regions=map(a.regions,k=>['bongrim','junam','cheonju'].includes(k),v=>{check(num(v)>=1&&v<=4);return v});
 const trail=num(a.secretTrail);check(trail<=4);
 return {
  ...(Object.keys(regions).length?{regions}:{}),
  ...(trail?{secretTrail:trail}:{}),
  xp:num(a.xp),coins:num(a.coins),offset:num(a.offset),paid:num(a.paid??1),
  avatar,owned:map(a.owned,k=>looks.includes(k),v=>{check(Array.isArray(v));return v.map(x=>num(x))}),
  equipment,forgeStones:num(a.forgeStones),gear:ids(a.gear),decor:ids(a.decor),
  journey:{items:ids(j.items),titles:ids(j.titles),title:id(j.title)?j.title:'',equipment:ids(j.equipment).slice(0,2),growth:map(j.growth)},
  animalFriends:{active:Object.hasOwn(pets,animal.active)?animal.active:'',owned:pets,days:map(animal.days,k=>/^\d+$/.test(k),d=>map(d,k=>/^[012]$/.test(k),v=>{check(/^friend-\d\d$/.test(v));return v}))},
  idleLife:{bag:map(life.bag),album:map(life.album),upgrades:ids(life.upgrades),days:map(life.days,dates,x=>numbers(x,['casts','sold'])),beds:map(life.beds,k=>/^[012]$/.test(k),job),fishing:life.fishing?job(life.fishing):null},
  shards:map(a.shards),loot:map(a.loot,k=>/^[\w|:-]{1,120}$/.test(k),v=>!!v),
  ledger:Number.isSafeInteger(a.ledger)?a.ledger:0
 };
}
function pack(w,p,s){
 const n=s.name,scope=s.code+'|'+s.uid,pre=scope+'|';
 const loot=Object.fromEntries(Object.entries(p.towerLoot||{}).filter(([k])=>k.startsWith(pre)).map(([k,v])=>[k.slice(pre.length),v]));
 const a=project({...pick(p,['regions','secretTrail','equipment','forgeStones','gear','decor','journey','animalFriends','idleLife']),
 xp:w.xp[n],coins:w.coins[n],avatar:w.avatars[n],owned:w.owned[n],offset:p.xpCurveV1,
 paid:Math.max(p.levelRewardsThrough||1,w.rewards['level-paid|'+n]||1),
 shards:p.exploration?.shards,loot,ledger:w.rewards['teacher-ledger|'+scope]?.total});
 const json=JSON.stringify(a);check(json.length<=MAX);return json;
}
function read(json){
 check(typeof json==='string'&&json.length<=MAX);
 const a=JSON.parse(json);check(['xp','coins','equipment','journey','animalFriends','idleLife','paid','offset'].every(k=>Object.hasOwn(a,k)));
 const out=project(a);check(JSON.stringify(out)===json);return out;
}
function restore(w,p,s,json){
 const a=read(json),n=s.name,scope=s.code+'|'+s.uid;
 w.coins[n]=a.coins;w.xp[n]=a.xp;w.avatars[n]=a.avatar;w.owned[n]=a.owned;
 w.rewards['level-paid|'+n]=a.paid;
 w.rewards['teacher-ledger|'+scope]={total:a.ledger,name:n};
 p.regions=a.regions||{};p.secretTrail=a.secretTrail||0;
 p.xpCurveV1=a.offset;p.levelRewardsThrough=a.paid;
 Object.assign(p,pick(a,['equipment','forgeStones','gear','decor','animalFriends','idleLife']));
 p.journey={...p.journey,...a.journey};
 p.exploration||={};p.exploration.shards=a.shards;
 p.towerLoot||={};for(const [k,v] of Object.entries(a.loot))p.towerLoot[scope+'|'+k]=v;
}
function next(old,revision,payload,now){
 if((old?.revision??0)!==revision||(old&&old.version!==1))return;
 read(payload);return {version:1,revision:revision+1,payload,updated:now};
}
const api={pack,read,restore,next};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.MoonPlayerSave=api;
})(globalThis);