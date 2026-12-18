/* The server decides the winning request. The local transaction pays it once. */
(()=>{
 'use strict';
 const busy=new Map(),seeded=new Set();
 function context(){
  const s=window.MoonClass?.session();
  if(!s?.connected||!s.uid||!s.code||s.owner||$('#role').value!=='student')return null;
  const name=actorName();
  return {...s,name,scope:JSON.stringify([s.code,s.uid,name])};
 }
 function paidLevel(p,w,name){
  return Math.max(1,Number(p.levelRewardsThrough??1),Number(w.rewards?.['level-paid|'+name]??1));
 }
 function run(kind,through,paid,commit){
  const s=context();
  if(!s)return Promise.resolve({error:'학급에 연결한 뒤 다시 시도해 주세요.'});
  const id='moon-claim-v1|'+s.scope+'|'+kind+'|'+through;
  if(busy.has(id))return busy.get(id);
  const work=async()=>{
   const token=localStorage.getItem(id)||crypto.randomUUID();
   localStorage.setItem(id,token);
   const request={kind,through,paid,token,code:s.code,uid:s.uid};
   const receipt=await MoonClass.claimReward(request);
   if(context()?.scope!==s.scope)return {error:'학급 연결과 계정을 확인해 주세요.'};
   const value=MoonRewardClaims.amount(request,receipt);
   const result=commit(value,request);
   if(!result?.error){seeded.add(id);localStorage.removeItem(id);}
   return result;
  };
  const start=()=>context()?.scope===s.scope?work():{error:'계정이 변경됐어요.'};
  const promise=Promise.resolve().then(()=>navigator.locks?.request?navigator.locks.request('moon-payout|'+s.scope,start):start())
   .catch(()=>({error:'보상을 확인하지 못했어요. 학급 연결과 기기 시간을 확인해 주세요.'}))
   .finally(()=>busy.delete(id));
  busy.set(id,promise);return promise;
 }
 function level(){
  const s=context();if(!s)return;
  const paid=paidLevel(campusPerson(),state,s.name),through=MoonForest.level();
  if(!Number.isSafeInteger(through)||!Number.isSafeInteger(paid)||through<=1||through<paid)return;
  const id='moon-claim-v1|'+s.scope+'|level|'+through;
  if(busy.has(id)||seeded.has(id))return;
  run('level',through,paid,(value,request)=>{
   if(through===paid)return {};
   return campusTransaction((p,w,name)=>{
    const last=paidLevel(p,w,name);
    if(through<=last)return {};
    if(!Number.isSafeInteger(last)||MoonLevels.current(name,w.xp[name]).level<through)return {error:'레벨을 다시 확인해 주세요.'};
    const coins=Math.min(value,10*(through-last)),balance=Number(w.coins[name]??0);
    if(balance<0||!Number.isSafeInteger(balance+coins))return {error:'잔액을 확인해 주세요.'};
    p.levelRewardsThrough=through;w.rewards||={};w.rewards['level-paid|'+name]=through;
    w.coins[name]=balance+coins;
    return {message:coins?'레벨업 +'+coins+' MC':'다른 기기에서 이미 받은 레벨 보상이에요.'};
   });
  }).then(r=>{if(context()?.scope===s.scope&&(r?.message||r?.error)&&typeof doorMessage==='function')doorMessage(r.message||r.error);});
 }
 function attendance(mood,note,save){
  const s=context(),day=schoolToday(),through=MoonSchoolClock.dayNumber();
  if(!s)return Promise.resolve({error:'학급에 연결한 뒤 출석해 주세요.'});
  const paid=campusPerson().attendance[day]||state.rewards?.['campus-attendance|'+s.name+'|'+day];
  return run('attendance',through,paid?through:through-1,value=>{
   if(day!==schoolToday())return {error:'날짜가 바뀌었어요. 다시 출석해 주세요.'};
   return save(value);
  });
 }
 function resume(){
  const s=context();if(!s)return;
  const n=MoonSchoolClock.dayNumber(),day=schoolToday();
  if(campusPerson().attendance[day]||state.rewards?.['campus-attendance|'+s.name+'|'+day]){
   const id='moon-claim-v1|'+s.scope+'|attendance|'+n;
   if(!seeded.has(id))run('attendance',n,n,()=>({}));
  }
  if(window.MoonForest&&window.MoonLevels)level();
 }
 window.MoonPayouts={level,attendance};
 window.addEventListener('moon-class-change',resume);
 window.addEventListener('focus',resume);
 window.addEventListener('load',resume);
})();