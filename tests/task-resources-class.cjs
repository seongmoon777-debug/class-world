const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({channel:process.env.CHANNEL||'chrome'});
 try{
 const source=require('node:fs').readFileSync(path.resolve(__dirname,'../online-school.js'),'utf8');
 const methods=source.slice(source.indexOf('watchLearningTasks:'),source.indexOf('watchOperationsRewards:'));
 assert.ok(methods.includes('reviewLearningAnswer:'));
 const pages=[],db={roster:{alice:{name:'A'},bob:{name:'B'}}};
 const read=k=>k.split('/').filter(Boolean).reduce((v,x)=>v?.[x],db)??null;
 async function setup(uid){
 const page=await browser.newPage({viewport:{width:360,height:760}});
 page.setDefaultTimeout(2400);
 page.on('pageerror',e=>console.error(e.message));
 await page.route('**/*',r=>r.abort());
 await page.setContent('<meta charset="utf-8"><div class="sideTitle"><strong></strong></div><input id="role" value="teacher"><input id="studentChoice"><main id="dailyCard"></main>');
 pages.push(page);
 await page.exposeFunction('readDB',read);
 await page.exposeFunction('writeDB',async(key,value)=>{
  const parts=key.split('/').filter(Boolean),last=parts.pop();
  const parent=parts.reduce((v,x)=>v[x]??={},db);parent[last]=value;
  await Promise.all(pages.map(p=>p.evaluate(k=>window.notify(k),key)));
 });
 await page.addScriptTag({content:`
 const $=s=>document.querySelector(s),noop=()=>{},dailyTab={},cw09Tab={},cw09StageBtn={},cw06ClassTab={},MoonToday={},MoonLearning={},cw09Data={items:[]},schoolTeacherForm=noop,schoolPanelOpen=noop,schoolToday=()=>'2026-12-18',campusPerson=()=>({});
 let cw09Render=noop,switchTab=noop,cw06RenderClassroomPanel=noop,dailyRender=noop,cw09RefreshStage=noop;
 function cw09El(tag,cl='',text='',into){let e=document.createElement(tag);e.className=cl;e.textContent=text;into?.append(e);return e}
 function cw09Button(p,t,f){let b=cw09El('button','',t,p);b.onclick=f;return b}
 function cw09Field(p,label,type,v){let e=cw09El(type,'','',p);e.value=v;e.setAttribute('aria-label',label);return e}
 const user={uid:'${uid}'},owner=()=>user.uid==='teacher',connected=true,member=()=>true,base=()=>'',ref=x=>x,offs=[],generation=1,displayName=()=>user.uid;
 role.value=owner()?'teacher':'student';
 const snap=v=>({val:()=>v,exists:()=>v!==null}),subs=new Map();
 window.notify=async key=>{for(const [k,f] of subs)if(key===k||key.startsWith(k+'/'))f(snap(await readDB(k)))};
 const sdk={get:async k=>snap(await readDB(k)),set:writeDB,update:async(k,v)=>writeDB(k,{...await readDB(k),...v}),serverTimestamp:Date.now,push:p=>({key:'task1'}),
 onValue:(k,f)=>{subs.set(k,f);readDB(k).then(v=>f(snap(v)));return ()=>subs.delete(k)}};
 const MoonClass={session:()=>({uid:user.uid,owner:owner(),code:'demo',connected:true}),roster:()=>[{uid:'alice',name:'A'},{uid:'bob',name:'B'}],${methods}};
 `});
 for(const f of ['src/domain/task-resources.js','classroom-hub.js'])await page.addScriptTag({path:path.resolve(__dirname,'..',f)});
 return page;
 }
 const [teacher,a,b]=await Promise.all(['teacher','alice','bob'].map(setup));
 const click=(p,name)=>p.getByRole('button',{name,exact:true}).click();
 await click(teacher,'✉ 과제 보내기');
 await teacher.locator('select').selectOption('alice');
 await teacher.getByLabel('② 과제 제목').fill('시험 과제');
 await teacher.getByLabel('학생에게 할 일').fill('https://youtu.be/abcdefghijk https://example.org/test');
 await click(teacher,'과제 보내기');
 await click(a,'열기');
 assert.equal(db.learning.tasks,undefined);
 assert.equal(db.learning.privateTasks.alice.p_task1.targetUid,'alice');
 assert.equal(await a.locator('iframe').count(),0);
 await click(a,'1. 여기서 영상 보기');
 assert.equal(await a.locator('iframe').getAttribute('src'),'https://www.youtube-nocookie.com/embed/abcdefghijk?playsinline=1');
 await click(a,'영상 닫기');
 await a.locator('dialog').waitFor({state:'detached'});
 assert.equal(await b.getByText('시험 과제').count(),0);
 assert.equal(await a.locator('a.taskResource').count(),2);
 assert.equal(await a.locator('a.taskResource').last().getAttribute('href'),'https://example.org/test');
 await a.getByLabel('과제 답변').fill('학생 답안');
 await a.locator('a.taskResource').first().focus();
 await a.evaluate(()=>notify('/learning/tasks'));
 assert.equal(await a.getByLabel('과제 답변').inputValue(),'학생 답안');
 await click(a,'과제 제출');
 await click(teacher,'열기');
 await teacher.getByText('학생 답안',{exact:true}).waitFor();
 await teacher.getByLabel('답장 · alice').fill('잘했어요');
 await click(teacher,'확인·답장 저장');
 await a.getByText(/선생님 확인 · 잘했어요/).waitFor();
 assert.equal(db.learning.submissions.p_task1.alice.body,'학생 답안');
 await teacher.evaluate(()=>{window.MoonOperationsCore={};window.interact=window.worldBase=()=>{};});
 await teacher.addScriptTag({path:path.resolve(__dirname,'../operations.js')});
 await teacher.evaluate(()=>MoonOperations.open());
 await click(teacher,'마감');
 await teacher.locator('dialog[open]').getByText(/마감 · 과제 날짜/).waitFor();
 assert.equal(db.learning.privateTasks.alice.p_task1.archived,true);
 assert.equal(db.learning.tasks,undefined);
 await assert.rejects(a.evaluate(()=>MoonClass.submitLearningAnswer('p_task1','assignment','late')), /진행 중 과제/);
 assert.equal(db.learning.submissions.p_task1.alice.body,'학생 답안');
 console.log('archive and late submission check OK');
 console.log('three browser contexts: targeted UI, links, draft, submission, reply OK (simulated Firebase)');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});