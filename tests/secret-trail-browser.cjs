const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const route=require('./secret-trail.cjs'),core=require('../src/domain/secret-trail');
const read=n=>fs.readFileSync(path.join(__dirname,'..',n),'utf8');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage({viewport:{width:360,height:620}}),errors=[];
  p.setDefaultTimeout(2500);p.on('pageerror',e=>errors.push(e.message));
  await p.route('https://example.test/**',r=>r.fulfill({contentType:'text/html',body:'<style>body{background:#95bd88;font-family:sans-serif}button{padding:8px}</style><select id="role"><option>teacher</option><option>student</option></select><div id="stage"></div><div class="villageMenuGrid"></div>'}));
  await p.goto('https://example.test/');
  const src=read('campus.js');
  await p.addScriptTag({content:`
   let currentMap='plaza',ready=false,who='test',level=1,door=false,doors=0;
   const $=s=>document.querySelector(s),pressed=new Set(),actorName=()=>who,nearby=()=>door;
   const width=360,height=600,TILE=46,cw05LastCamera={x:33*TILE,y:34*TILE},CW05={zoom:.71},player={x:33,y:34};
   const MoonLearning={require:()=>ready},MoonForest={level:()=>level};
   let worldBase=()=>{},interact=()=>doors++,doorApproach=()=>{},state={},dataKey='fake',fresh=()=>({}),updateCoin=()=>{};
   ${src.slice(src.indexOf('const CAMPUS_KEY'),src.indexOf('const CAMPUS_DECOR'))}
   ${src.match(/function campusStudent.*/)[0]}
   ${src.match(/function campusPerson.*/)[0]}
   ${src.slice(src.indexOf('function campusTransaction'),src.indexOf('function campusAttendance'))}
   Math.random=()=>0;
  `});
  await p.addScriptTag({content:`let sprite,drawPreview,campusDrawPreview,presentationStyle={},hairColors=['#442011'],clothColors=['#125acc'];
   function showCreatorPreview(){}function renderAvatar(){}function currentAvatar(){return {gender:'girl'}}`});
  for(const k of ['assets/rounded-atlas.js','rounded-avatar.js'])await p.addScriptTag({content:read(k)});
  await p.waitForFunction(()=>ROUND_SCHOOL.ready);
  await p.addStyleTag({content:read('secret-trail.css')});
  for(const k of ['src/domain/secret-trail.js','secret-trail.js'])await p.addScriptTag({content:read(k)});
  const click=s=>p.locator(s).first().click(),entry=()=>click('.trailEntry'),close=()=>click('.trailClose');
  await entry();assert.equal(await p.locator('.trailGo').count(),0);await close();
  await p.selectOption('#role','student');await entry();assert.equal(await p.locator('dialog[open]').count(),0);
  await p.evaluate(()=>{ready=true;worldBase();door=true;interact();door=false});
  assert.equal(await p.evaluate(()=>doors),1);await click('.trailGuide');await click('.trailGo');await close();
  for(const [room,i] of [['library',1],['gym',2]]){
   await p.evaluate(r=>currentMap=r,room);await entry();await click('.trailAnswer');
   assert.equal(await p.locator('.trailAnswer').count(),3);
   await p.locator('.trailAnswer').nth(i).click();await close();
  }
  await p.evaluate(()=>currentMap='plaza');await entry();assert.equal(await p.locator('.trailGo').count(),0);await close();
  await p.evaluate(()=>level=2);await entry();
  for(const index of [0,1]){
   await click('.trailGo');
   assert.ok(await p.locator('#trailBook').evaluate(d=>d.scrollWidth<=d.clientWidth));
   if(!index&&process.env.TRAIL_PREVIEW)await p.locator('#trailBook').screenshot({path:'pond.png'});
   const r=core.start(index);
   for(const end of [...r.targets,6])for(const i of route(r,end)){
    if(!index)await p.keyboard.press({'-7':'ArrowUp','7':'ArrowDown','1':'ArrowRight','-1':'ArrowLeft'}[i-r.at]);
    else await p.locator('.trailTile').nth(i).click();
    core.move(r,i);
   }
   assert.equal(await p.evaluate(()=>campusPerson().forgeStones),3);
  }
  await close();await p.evaluate(()=>who='second');await entry();await p.evaluate(()=>who='third');await click('.trailGo');
  assert.equal(await p.evaluate(()=>campusPerson().secretTrail),undefined);
  assert.deepEqual(errors,[]);console.log('Teacher, gate, door priority, student story, keyboard, touch targets, replay and account switch OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
