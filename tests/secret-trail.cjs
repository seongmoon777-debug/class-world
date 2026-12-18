const assert=require('node:assert/strict'),trail=require('../src/domain/secret-trail'),save=require('../src/domain/player-save');
const p={forgeStones:2},act=(stage,room,answer,run,level=2)=>trail.advance(p,{stage,room,answer,run,level});
assert.ok(act(0,'gym','accept').error);
act(0,'plaza','accept');
assert.ok(act(1,'library',0).error);assert.equal(trail.stage(p),1);
act(1,'library',1);act(2,'gym',2);
assert.ok(act(3,'plaza',null,trail.start(0)).error);
function path(r,target){
 const q=[[r.at,[]]],seen=new Set();
 for(const [i,a] of q){
  if(i===target)return a;
  if(seen.has(i))continue;seen.add(i);
  for(const j of [i+1,i-1,i-7,i+7])if(trail.move({...r,at:i,found:[]},j))q.push([j,[...a,j]]);
 }
 throw Error('unreachable '+target)
}
if(require.main===module){
 for(let day=0;day<30;day++){
  const r=trail.start(day%trail.routes.length);
  assert.ok(!trail.move(r,6));assert.ok(!trail.move(r,27));
  for(const target of [...r.targets,6])for(const i of path(r,target))assert.ok(trail.move(r,i));
  if(!day)assert.ok(act(3,'plaza',null,r,1).error);
  assert.ok(!act(trail.stage(p),'plaza',null,r).error);
  assert.ok(act(3,'plaza',null,r).error);assert.equal(p.forgeStones,5);
 }
 const s={name:'test',code:'demo',uid:'a'},w={xp:{},coins:{},avatars:{},owned:{},rewards:{}};
 const legacy=save.pack(w,{},s);assert.ok(!legacy.includes('secretTrail'));
 const dest={};save.restore(w,dest,s,save.pack(w,p,s));assert.equal(dest.secretTrail,4);
 assert.equal(dest.forgeStones,5);save.restore(w,dest,s,legacy);assert.equal(trail.stage(dest),0);
 assert.throws(()=>save.pack(w,{secretTrail:5},s));
 console.log('3 routes, 30 clears, one reward, levels and old/new saves OK');
}
module.exports=path;
