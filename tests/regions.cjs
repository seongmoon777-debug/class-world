const assert=require('node:assert/strict'),areas=require('../data/regions'),rules=require('../src/domain/regions'),journey=require('../journey-core'),save=require('../src/domain/player-save');
const p={},w={xp:{},coins:{},avatars:{},owned:{},rewards:{}},s={name:'test',uid:'a',code:'test'};
const old=save.pack(w,p,s);
for(const [id,r] of Object.entries(areas)){
 const a={id,level:r.level-1,visit:true,stats:{}};
 assert.ok(rules.advance(p,a).error);a.level++;rules.advance(p,a);a.visit=false;
 const positions=[[15,16]],seen=new Set();
 for(const [x,y] of positions){
  if(seen.has(x+','+y)||rules.solid(id,x,y))continue;
  seen.add(x+','+y);positions.push([x-1,y],[x+1,y],[x,y+1],[x,y-1])
 }
 for(const [x,y] of [...r.sites,[15,18],[13,16]])assert.ok(seen.has(x+','+y),id);
 for(const [i,[x,y,,,,opts,correct]] of r.sites.entries()){
  a.stage=i+1;a.x=x;a.y=y;a.answer=-1;
  assert.ok(rules.advance(p,a).error);
  a.answer=opts.length?correct:'catch';a.bite=true;
  assert.ok(rules.advance(p,{...a,x:0}).error);
  assert.ok(!rules.advance(p,a).error);
  for(let day=1;day<=30;day++)assert.ok(rules.advance(p,a).error)
 }
 assert.equal(rules.percent(rules.progress(p,id)),100);
 const item='regional-'+id;assert.ok(!journey.earned(journey.items,{}).includes(item));
 assert.equal(journey.bonuses({...p.journey,equipment:[item,item]})[r.relic[1]],4);
}
assert.equal(p.journey.items.length,3);
const dest={};save.restore(w,dest,s,save.pack(w,p,s));assert.deepEqual(dest.regions,p.regions);
save.restore(w,dest,s,old);assert.deepEqual(dest.regions,{});
assert.throws(()=>save.pack(w,{regions:{junam:5}},s));
console.log('Routes, level gates, pickups, 30 retries, relic bonuses and saves OK');
