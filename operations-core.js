(function(root){'use strict';
const stages=[{goal:0,name:'작은 새싹'},{goal:15,name:'초록 묘목'},{goal:50,name:'그늘 나무'},{goal:120,name:'꽃피는 나무'},{goal:250,name:'우리 반 생명나무'}];
const day=(now=Date.now())=>Math.floor((now+32400000)/86400000);
function garden(records){let water=0,seeds=0;for(const entries of Object.values(records||{}))for(const e of Object.values(entries||{})){if(e.kind==='water')water++;if(e.kind==='seed')seeds++;}const points=water+seeds*3,level=stages.filter(s=>points>=s.goal).length-1;return {water,seeds,points,level,stage:stages[level],next:stages[level+1]||null};}
function reconcile(person,state,name,scope,ledger){state.rewards||={};const key='teacher-ledger|'+scope,receipt=state.rewards[key],total=Object.values(ledger||{}).reduce((n,e)=>n+(Number.isInteger(e.delta)?e.delta:0),0),previous=Number(receipt?.total)||0,change=total-previous;if(!change)return 0;const recipient=receipt?.name||name;state.coins[recipient]=Math.max(0,(Number(state.coins[recipient])||0)+change);state.rewards[key]={total,name:recipient};return change;}
const api={stages,day,garden,reconcile};if(typeof module!=='undefined')module.exports=api;else root.MoonOperationsCore=api;
})(typeof window!=='undefined'?window:globalThis);
