const {chromium}=require('playwright'),path=require('node:path'),assert=require('node:assert/strict'),core=require('../src/domain/player-save.js');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
 let remote=null;
 async function device(balance){
  const p=await browser.newPage({viewport:{width:350,height:720}});p.setDefaultTimeout(3500);
  await p.route('**/*',r=>r.fulfill({contentType:'text/html',body:'<div class="villageMenuGrid"></div>'}));
  await p.goto('https://example.test/');
  await p.exposeFunction('loadSave',()=>remote);
  await p.exposeFunction('commitSave',(key,revision,json)=>{
   const next=core.next(remote,revision,json,Date.now());if(!next)throw Error('conflict');remote=next;return next;
  });
  await p.addScriptTag({content:`
    function cw09El(tag,cl,text,into){let e=document.createElement(tag);e.className=cl;e.textContent=text;into?.append(e);return e}
    let who={name:'demo',uid:'a',code:'room',key:'room|a'};
    const state={coins:{demo:${balance}},xp:{demo:250},rewards:{},avatars:{},owned:{}};
    const person={gear:['gem'],attendance:{today:{note:'private'}}};
    const campusPerson=()=>person,campusTransaction=fn=>fn(person,state,'demo');
    window.MoonLevels={progress:()=>({level:3})};
    window.MoonClass={playerSlot:()=>who,readPlayer:loadSave,writePlayer:commitSave};
  `});
  for(const file of ['domain/player-save','platform/player-sync'])await p.addScriptTag({path:path.resolve(__dirname,'../src/'+file+'.js')});
  return p;
 }
 const click=(p,name)=>p.getByRole('button',{name,exact:true}).click();
 const a=await device(100);
 await click(a,'☁ 이어하기');await click(a,'이 기기 기록으로 시작');
 await a.getByText(/저장 완료/).waitFor();await click(a,'닫기');
 const b=await device(10);
 await click(b,'클라우드 기록 불러오기');await click(b,'교체하고 이어하기');
 await b.locator('dialog').waitFor({state:'hidden'});
 assert.equal(await b.evaluate(()=>state.coins.demo),100);
 assert.equal(await b.evaluate(()=>JSON.parse(localStorage.getItem('moon-player-v1|room|a|backup')).coins),10);
 await a.evaluate(()=>state.coins.demo=73);
 await click(a,'☁ 이어하기 ✓');await click(a,'지금 저장');
 await a.getByText(/저장 완료/).waitFor();
 await b.evaluate(()=>state.coins.demo=50);
 await click(b,'☁ 이어하기 ✓');await click(b,'지금 저장');
 await b.getByRole('alert').waitFor();
 assert.equal(JSON.parse(remote.payload).coins,73);
 assert.equal(await b.evaluate(()=>state.coins.demo),50);
 await b.evaluate(()=>{who=null;dispatchEvent(new Event('moon-class-change'))});
 assert.equal(await b.locator('dialog').innerText(),'');
 console.log('two separate Chrome sessions, backup, stale-device block and logout OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});