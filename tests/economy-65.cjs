const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const core=require('../idle-core.js'),growth=fs.readFileSync(path.join(__dirname,'../growth-wardrobe.js'),'utf8');
const pay=Function('MoonLevels',growth.slice(growth.indexOf(' const levelCoins='),growth.indexOf(' function settle()'))+';return payLevels')({current:(name,level)=>({level})});
const p={levelRewardsThrough:2},w={coins:{a:0},xp:{a:5},rewards:{}};
pay(p,w,'a');pay(p,w,'a');assert.equal(w.coins.a,30);
p.levelRewardsThrough=1;pay(p,w,'a');assert.equal(w.coins.a,30);
w.xp.a=6;pay(p,w,'a');assert.equal(w.coins.a,40);
w.xp.a=Infinity;assert.ok(pay(p,w,'a').error);assert.equal(w.coins.a,40);
const d=core.state(p),start=Date.UTC(2026,0,1);
d.bag.carrot=500;
const sell=t=>core.apply(p,w,'a','sell',{id:'carrot'},t);
for(let i=0;i<30;i++){
 const now=start+i*86400000;
 for(let j=0;j<15;j++)assert.ok(!sell(now).error);
 assert.ok(sell(now).error);
 assert.equal(core.remaining(d,now),0);
 assert.equal(w.coins.a,40+(i+1)*30);
}
assert.ok(sell(start).error);assert.equal(w.coins.a,940);assert.equal(d.bag.carrot,50);
assert.equal(core.remaining(d,start+30*86400000),30);
console.log('level receipts, 7/30 days, rollback, inventory OK');
