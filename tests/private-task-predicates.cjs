// Simulate the relevant rule predicates over synthetic records. Also test with Firebase before rollout.
const assert=require('node:assert/strict');
const l=require('../database.rules.json').rules.classes.$class.learning;
const tree={studentAccounts:{alice:{classCode:'demo'},bob:{classCode:'demo'},wrong:{classCode:'other'}},classes:{demo:{info:{owner:'teacher'},members:{alice:true,bob:true,wrong:true},learning:{privateTasks:{alice:{p_task1:{targetUid:'alice',archived:false}}},submissions:{p_task1:{alice:{body:'test'}}}}}}};
const snap=v=>({child:path=>snap(path.split('/').reduce((x,k)=>x?.[k],v)),val:()=>v??null,exists:()=>v!=null});
function allow(rule,id,uid='alice',prior=null,provider=id==='teacher'?'google.com':'password'){
 const auth=id?{uid:id,token:{firebase:{sign_in_provider:provider}}}:null;
 return Function('root','auth','$uid','$class','$task','data','newData','now','return ('+rule+')')(snap(tree),auth,uid,'demo','p_task1',snap(prior),snap({body:'answer'}),Date.now());
}
const p=l.privateTasks,s=l.submissions.$task.$uid['.write'],r=l.reviews.$task.$uid['.write'];
for(const id of ['teacher','alice','bob','outsider',null]){
 assert.equal(allow(p['.read'],id),id==='teacher');
 assert.equal(allow(p.$uid['.read'],id),id==='alice');
 assert.equal(allow(p.$uid.$task['.write'],id),id==='teacher');
 assert.equal(allow(s,id),id==='alice');
 assert.equal(allow(r,id),id==='teacher');
}
for(const id of ['alice','bob','outsider']){
 assert.equal(allow(p.$uid['.read'],id,'alice',null,'google.com'),id==='alice');
 assert.equal(allow(s,id,'alice',null,'google.com'),id==='alice');
}
assert.equal(allow(p.$uid['.read'],'wrong','wrong'),false);
assert.equal(allow(p.$uid['.read'],'bob','alice'),false);
assert.equal(allow(p.$uid['.read'],'bob','bob'),true);
assert.equal(allow(s,'bob','bob'),false);
assert.equal(allow(s,'alice','alice',{body:'old'}),false);
tree.classes.demo.learning.privateTasks.alice.p_task1.archived=true;
assert.equal(allow(s,'alice'),false);
console.log('private task predicate checks OK');