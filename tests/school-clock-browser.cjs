const {chromium}=require('playwright'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:process.env.CHANNEL||'chrome'});
 try{
 for(const timezoneId of ['Asia/Seoul','America/New_York']){
 const page=await browser.newPage({timezoneId});
 await page.clock.install({time:new Date('2026-12-31T14:59:50Z')});
 await page.clock.pauseAt(new Date('2026-12-31T14:59:59Z'));
 await page.setContent('<div class="gameTop"></div><input id="role" value="student"><input id="studentChoice">');
 await page.addScriptTag({content:`
 const $=s=>document.querySelector(s),actorName=()=>'test';
 let interact=()=>{},worldBase=()=>{},updateCoin=()=>{};
 function cw09El(tag,cl='',text='',into){let e=document.createElement(tag);e.className=cl;e.textContent=text;into?.append(e);return e}
 function cw09Button(p,t,f){let b=cw09El('button','',t,p);b.onclick=f;return b}
 const person={animalFriends:{active:'friend-01',owned:{'friend-01':{bond:10,mealDay:Math.floor((Date.now()+32400000)/86400000)}}}};
 const campusPerson=()=>person;
 window.changes=[];window.addEventListener('moon-day-change',e=>changes.push(e.detail));
 `});
 for(const file of ['src/platform/school-clock.js','animal-friends-core.js','animal-friends.js'])await page.addScriptTag({path:path.resolve(__dirname,'..',file)});
 await page.evaluate(()=>MoonAnimals.open());
 assert.equal(await page.getByText('오늘 밥 먹었어요',{exact:true}).count(),1);
 await page.clock.runFor(1001);
 assert.equal(await page.getByRole('button',{name:/주기 · 무료/}).count(),1);
 await page.clock.setSystemTime(new Date('2027-01-04T00:00:00Z'));
 await page.evaluate(()=>{for(const name of ['focus','pageshow','focus'])window.dispatchEvent(new Event(name))});
 assert.deepEqual(await page.evaluate(()=>changes),['2027-01-01','2027-01-04']);
 await page.close();
 }
 console.log('two time zones, open album rollover and resume OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
