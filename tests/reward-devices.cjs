const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const source=file=>fs.readFileSync(path.resolve(__dirname,'..',file),'utf8');
const campus=source('campus.js'),online=source('online-school.js');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
 const ledger={};
 async function device(){
  const page=await browser.newPage();
  await page.route('**/*',r=>r.fulfill({contentType:'text/html',body:'<input id="role" value="student">'}));
  await page.goto('https://demo.test/');
  await page.exposeFunction('server',({key,proposal})=>{
   const old=ledger[key];
   if(!old||old.through<proposal.through)ledger[key]={...proposal,from:Math.max(proposal.from,old?.through||0)};
   return ledger[key];
  });
  for(const file of ['src/platform/school-clock.js','src/domain/reward-claims.js'])await page.addScriptTag({content:source(file)});
  await page.addScriptTag({content:`
   const $=s=>document.querySelector(s),actorName=()=>'student',schoolToday=()=>MoonSchoolClock.dateKey();
   let state={coins:{student:20},xp:{student:1},rewards:{}},pet={attendance:{}},connected=true,generation=1;
   const campusPerson=()=>pet,user={uid:'a'},code='demo',member=()=>true,owner=()=>false,ref=x=>x,base=()=>code;
   const sdk={runTransaction:async(key,fn)=>{const saved=await server({key,proposal:fn(null)});return {snapshot:{val:()=>saved}}}};
   window.MoonClass={${online.slice(online.indexOf('claimReward:async'),online.indexOf('session:()=>({uid:'))}
    session:()=>({code,uid:user.uid,connected,owner:false})};
   window.MoonForest={level:()=>state.xp.student};window.MoonLevels={current:(name,level)=>({level})};
   function campusTransaction(fn){if(window.fail){window.fail=false;return {error:'test'};}return fn(pet,state,'student')||{};}
   ${campus.slice(campus.indexOf('function campusAttendance('),campus.indexOf('function campusBuy('))}
   window.attend=()=>campusAttendance('😐 보통이에요','');
   window.balance=()=>state.coins.student;
  `});
  await page.addScriptTag({content:source('src/platform/reward-sync.js')});
  return page;
 }
 const pages=await Promise.all([device(),device()]);
 const sum=async()=> (await Promise.all(pages.map(p=>p.evaluate(()=>balance())))).reduce((a,b)=>a+b);
 await Promise.all(pages.map(p=>p.evaluate(()=>Promise.all([attend(),attend()]))));
 assert.equal(await sum(),45);
 await Promise.all(pages.map(p=>p.evaluate(()=>{state.xp.student=4;MoonPayouts.level();MoonPayouts.level()})));
 await Promise.all(pages.map(p=>p.waitForFunction(()=>pet.levelRewardsThrough===4,null,{timeout:2500})));
 assert.equal(await sum(),75);
 await pages[0].evaluate(()=>{state.xp.student=5;window.fail=true;MoonPayouts.level()});
 await pages[0].waitForFunction(()=>window.fail===false,null,{timeout:2500});
 await pages[0].evaluate(()=>MoonPayouts.level());
 await pages[0].waitForFunction(()=>pet.levelRewardsThrough===5,null,{timeout:2500});
 assert.equal(await sum(),85);
 await pages[1].evaluate(()=>{connected=false;state.xp.student=6;MoonPayouts.level()});
 assert.equal(await sum(),85);
 console.log('two isolated Chrome sessions, simulated server, retry and disconnect OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});