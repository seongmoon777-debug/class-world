const assert=require('node:assert/strict'),{advance,amount}=require('../src/domain/reward-claims.js');
const {randomUUID}=require('node:crypto');
const claim=(kind,through,paid)=>({kind,through,paid,token:randomUUID()});
let total=0,attendance,level;
for(let i=1;i<=30;i++){
 for(const k of ['A','B']){
  const r=claim('attendance',20000+i,19999+i);
  attendance=advance(attendance,r)||attendance;
  total+=amount(r,attendance);
 }
 const n=i===7?4:i===30?11:0;
 if(n)for(const k of ['B','A']){
  const r=claim('level',n,1);level=advance(level,r)||level;
  total+=amount(r,level);
 }
 if(i===7)assert.equal(total,65);
}
assert.equal(total,250);
const backfill=claim('level',7,7),seed=advance(null,backfill);
assert.equal(amount(backfill,seed),0);
const next=claim('level',9,1);
assert.equal(amount(next,advance(seed,next)),20);
assert.equal(advance(seed,claim('level',6,1)),undefined);
const rules=require('../database.rules.json').rules.classes.$class.rewardClaims.$uid;
const tree={classes:{demo:{members:{a:true,b:true},info:{owner:'teacher'}}},studentAccounts:{a:{classCode:'demo'},b:{classCode:'demo'}}};
const snap=v=>({child:k=>snap(k.split('/').reduce((x,y)=>x?.[y],v)),exists:()=>v!=null,val:()=>v??null,hasChildren:ks=>ks.every(k=>v?.[k]!=null)});
const check=(expr,id='a',value=attendance,old=null,kind='attendance')=>Function('root','auth','$class','$uid','$kind','data','newData','now','return ('+expr+')')(snap(tree),id?{uid:id,token:{firebase:{sign_in_provider:'password'}}}:null,'demo','a',kind,snap(old),snap(value),20030*86400000);
for(const rule of [rules['.read'],rules.$kind['.write']]){
 assert.equal(check(rule),true);
 for(const id of ['b','teacher','stranger',null])assert.equal(check(rule,id),false);
}
assert.equal(check(rules.$kind['.write'],'a',attendance,attendance),false);
assert.equal(check(rules.$kind['.write'],'a',null,attendance),false);
assert.equal(check(rules.$kind['.validate']),true);
assert.equal(check(rules.$kind['.validate'],'a',{...attendance,through:20031}),false);
assert.equal(check(rules.$kind['.validate'],'a',level,null,'level'),true);
console.log('7/30 days, backfill, monotonic receipts and rule predicates OK');
