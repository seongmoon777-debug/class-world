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
  $('#role').value='teacher';MoonAtlas.atlas()
 });
 assert.equal(await p.locator('.regionRow[aria-disabled=true]').count(),3);
 await p.evaluate(()=>{document.querySelector('#regionBook').close();$('#role').value='student';MoonLearning.require=()=>true;MoonForest.level=()=>12;goMap('plaza');schoolPanelOpen(false);player={...PlazaGuide.home};interact()});
 const click=s=>p.locator('#regionBook '+s).first().click();
 for(const id of ['bongrim','junam','cheonju']){
  await click('[data-id='+id+']');await p.waitForTimeout(250);
  assert.equal(await p.evaluate(()=>currentMap),id);
  await p.keyboard.down('ArrowUp');await p.waitForTimeout(200);await p.keyboard.up('ArrowUp');
  assert.ok(await p.evaluate(()=>player.y<16),'keyboard movement');
  await p.evaluate(()=>{player={x:15,y:16};pressed.clear()});
  if(process.env.PREVIEW)await p.locator('#stage').screenshot({path:id+'.png'});
  for(let i=0;i<3;i++){
   const choice=await p.evaluate(i=>{const [x,y,,,,opts,answer]=MoonRegions[currentMap].sites[i];player={x,y};interact();return opts.length?answer:-1},i);
   if(choice<0){await click('.regionAnswer');await click('.regionAnswer')}
   else await p.locator('#regionBook .regionAnswer').nth(choice).click();
   await click('.regionPrimary')
  }
  assert.equal(await p.evaluate(()=>campusPerson().regions[currentMap]),4);
  await p.evaluate(()=>{player={x:15,y:18};interact()});
  assert.equal(await p.evaluate(()=>currentMap),'plaza');
  await p.evaluate(()=>MoonAtlas.atlas())
 }
 await p.setViewportSize({width:360,height:710});
 if(process.env.PREVIEW)await p.locator('#regionBook').screenshot({path:'atlas.png'});
 assert.ok(await p.locator('#regionBook').evaluate(e=>e.scrollWidth<=e.clientWidth));
 assert.deepEqual(errors,[]);console.log('Teacher and student screens, map transitions, fishing and mobile atlas OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
