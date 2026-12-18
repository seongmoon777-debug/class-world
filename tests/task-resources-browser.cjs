const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({channel:process.env.CHANNEL||'chrome'});
 try{
 const page=await browser.newPage({viewport:{width:360,height:760}});
 page.setDefaultTimeout(2400);
 page.on('pageerror',e=>console.error(e.message));
 await page.route('**/*',r=>r.abort());
 await page.setContent('<meta charset="utf-8"><div class="sideTitle"><strong></strong></div><input id="role" value="teacher"><input id="studentChoice"><main id="dailyCard"></main>');
 await page.addScriptTag({content:`
 const $=s=>document.querySelector(s),noop=()=>{},dailyTab={},cw09Tab={},cw09StageBtn={},cw06ClassTab={},MoonToday={},MoonLearning={},cw09Data={items:[]},schoolTeacherForm=noop,schoolPanelOpen=noop,schoolToday=()=>'2026-12-18',campusPerson=()=>({});
 let cw09Render=noop,switchTab=noop,cw06RenderClassroomPanel=noop,dailyRender=noop,cw09RefreshStage=noop;
 function cw09El(tag,cl='',text='',into){let e=document.createElement(tag);e.className=cl;e.textContent=text;into?.append(e);return e}
 function cw09Button(p,t,f){let b=cw09El('button','',t,p);b.onclick=f;return b}
 function cw09Field(p,label,type,v){let e=cw09El(type,'','',p);e.value=v;e.setAttribute('aria-label',label);return e}
 const MoonClass={session:()=>({uid:role.value,owner:role.value==='teacher',code:'test',connected:true}),roster:()=>[],watchLearningTasks:f=>{window.refreshTasks=f;f(window.saved||{});return noop},watchLearningRows:()=>noop,watchLearningReviews:()=>noop,createLearningTask:t=>{window.saved={a:t}},submitLearningAnswer:(id,k,v)=>window.submitted=v};
 `});
 for(const f of ['src/domain/task-resources.js','classroom-hub.js'])await page.addScriptTag({path:path.resolve(__dirname,'..',f)});
 const click=name=>page.getByRole('button',{name,exact:true}).click();
 await click('✉ 과제 보내기');
 await page.getByLabel('② 과제 제목').fill('과제');
 await page.getByLabel('학생에게 할 일').fill('https://youtu.be/abcdefghijk https://example.org/test');
 assert.equal(await page.locator('a.taskResource').count(),2);
 await click('과제 보내기');
 await page.evaluate(()=>{role.value='student';MoonClassroomHub.connect()});
 await click('열기');
 assert.equal(await page.locator('a.taskResource').count(),2);
 const a=page.locator('a.taskResource').first();
 assert.equal(await a.getAttribute('target'),'_blank');
 assert.equal(await a.getAttribute('rel'),'noopener noreferrer');
 assert.equal(await page.locator('iframe').count(),0);
 await click('1. 여기서 영상 보기');
 assert.equal(await page.locator('iframe').getAttribute('src'),'https://www.youtube-nocookie.com/embed/abcdefghijk?playsinline=1');
 await click('영상 닫기');
 await page.locator('dialog').waitFor({state:'detached'});
 const answer=page.getByLabel('과제 답변');
 await answer.fill('초안');
 await a.focus();
 await page.evaluate(()=>refreshTasks(saved));
 assert.equal(await answer.inputValue(),'초안');
 await click('과제 제출');
 assert.equal(await page.evaluate(()=>window.submitted),'초안');
 console.log('teacher preview, student links, draft and submission OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});