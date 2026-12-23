const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
 const p=await b.newPage({viewport:{width:1240,height:900}}),errors=[];
 p.setDefaultTimeout(6500);p.on('pageerror',e=>{if(errors.length<4)errors.push(e.stack.slice(0,220))});
 const root=path.join(__dirname,'..');
 await p.route('**/*',r=>{
  const u=new URL(r.request().url()),file=path.resolve(root,'.'+u.pathname);
  if(u.hostname!=='test.invalid'||!file.startsWith(root+path.sep)||!fs.existsSync(file))return r.abort();
  return r.fulfill({path:file})
 });
 await p.goto('https://test.invalid/index.html',{waitUntil:'domcontentloaded',timeout:20000});await p.waitForTimeout(350);
 console.log('startup',errors);
 await p.evaluate(()=>{
  document.querySelectorAll('dialog[open]').forEach(d=>d.close());$('#creatorOverlay').classList.remove('open');
  $('#role').value='student';MoonLearning.require=()=>true;goMap('plaza');player={...PlazaGuide.home};cw05LastCamera=null;schoolPanelOpen(false);
 });
 const arts=await p.evaluate(async()=>{
  const items=[...VillageResidents.map(r=>r.id),'bongrim','junam','cheonju'].map(id=>MoonFairies.art(id).image);
  await Promise.all(items.map(img=>img.decode()));
  return new Set(items.map(i=>i.src)).size;
 });
 assert.equal(arts,13);
 assert.ok(await p.locator('#plazaNarae canvas').count());
 assert.equal(await p.locator('.resident .fairyPortrait').count(),10);
 const ids=await p.evaluate(()=>VillageResidents.map(r=>r.id));
 assert.equal(new Set(ids).size,10);
 for(const id of ids){
  await p.evaluate(id=>{
   document.querySelectorAll('dialog[open]').forEach(d=>d.close());schoolPanelOpen(false);
   const r=VillageResidents.find(n=>n.id===id);
   if(solid(r.x,r.y)||r.lines.length!==4)throw Error(id+' blocked or missing lines');
   player={x:r.x+1.25,y:r.y+.65};cw05LastCamera=null;
  },id);
  await p.waitForTimeout(250);
  const person=p.locator('[data-person="'+id+'"]');
  assert.equal(await p.locator('.resident span:visible').count(),1);
  if(process.env.PREVIEW&&['today','board','pet'].includes(id))await p.locator('#stage').screenshot({path:id+'.png'});
  assert.ok(await person.evaluate(b=>b.offsetWidth>=44&&b.offsetHeight>=44&&b.querySelector('img').getBoundingClientRect().height<b.offsetHeight*.7));
  if(process.env.PREVIEW&&id==='today'){const a=await person.boundingBox();await p.screenshot({path:'mini.png',clip:{x:a.x-110,y:a.y-92,width:280,height:192}})}
  await p.keyboard.press('e');
  const label=await p.locator('#residentName').innerText();
  assert.equal(await person.locator("img").getAttribute("src"),await p.locator("#residentTalk img").getAttribute("src"));
  assert.ok((await person.getAttribute('aria-label')).includes(label));
  await p.locator('.residentClose').click();
  await person.click();
  const lines=new Set();
  for(let i=0;i<4;i++){
   lines.add(await p.locator('#residentTalk p').innerText());
   await p.getByRole('button',{name:'더 듣기',exact:true}).click();
  }
  assert.equal(lines.size,4);
  await p.locator('.residentAction').click();
  assert.ok(!await p.locator('#residentTalk').isVisible());
  if(['books','gym','lab'].includes(id))assert.equal(await p.evaluate(()=>nearby()?.to),id==='books'?'library':id);
  if(['garden','board','shop','pet','fish'].includes(id))assert.ok(await p.locator('dialog[open]').count(),id);
 }
 await p.setViewportSize({width:390,height:780});
 await p.evaluate(()=>{
  document.querySelectorAll('dialog[open]').forEach(d=>d.close());schoolPanelOpen(false);
  $('#role').value='teacher';player={x:29.65,y:14.4};cw05LastCamera=null;
 });
 await p.waitForTimeout(350);
 await p.locator('[data-person="today"]').click();
 if(process.env.PREVIEW)await p.locator('#residentTalk').screenshot({path:'talk.png'});
 await p.locator('.residentClose').click();
 await p.evaluate(()=>{doorApproach('classroom');goMap('classroom')});
 await p.waitForTimeout(200);assert.equal(await p.locator('.resident:visible').count(),0);
 assert.deepEqual(errors,[]);console.log('Ten residents / four messages / room doors / student actions / teacher mobile OK');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
