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
 const guide=p.locator('#plazaNarae');
 await guide.waitFor({state:'visible'});
 assert.ok(await p.evaluate(()=>PlazaGuide.near()&&solid(31,29)&&!solid(player.x,player.y)));
 await p.waitForTimeout(450);
 if(process.env.PREVIEW)await p.locator('#stage').screenshot({path:'fountain.png'});
 const lines=await p.evaluate(()=>{
  ctx.save();ctx.translate(width/2,height/2);ctx.scale(CW05.zoom,CW05.zoom);ctx.translate(-cw05LastCamera.x,-cw05LastCamera.y);
  const t=performance.now(),old=performance.now.bind(performance),rows=[];
  try{
   for(const dt of [0,5000,10000,15000,20000]){
    performance.now=()=>t+dt;PlazaGuide.render();rows.push(document.querySelector('#plazaNarae span').textContent)
   }
  }finally{performance.now=old;ctx.restore()}
  return rows
 });
 assert.equal(new Set(lines).size,4);assert.equal(lines[0],lines[4]);
 await guide.click();assert.ok(await p.locator('#regionBook').isVisible());
 await p.locator('.regionClose').click();
 await p.keyboard.press('e');assert.ok(await p.locator('#regionBook').isVisible());
 await p.locator('.regionClose').click();
 assert.ok(await p.evaluate(()=>{player={x:31,y:21};return !PlazaGuide.near()&&!MoonAtlas.prompt()}));
 await p.evaluate(()=>MoonTower.open());
 assert.ok(await p.evaluate(()=>PlazaGuide.atTower()&&!solid(player.x,player.y)&&!PlazaGuide.near()));
 await p.waitForTimeout(300);
 if(process.env.PREVIEW)await p.locator('#stage').screenshot({path:'east.png'});
 await p.evaluate(()=>interact());
 assert.ok(await p.locator('#moonTower').isVisible());
 await p.evaluate(()=>{document.querySelector('#moonTower').close();player={...PlazaGuide.home};cw05LastCamera=null});
 await p.setViewportSize({width:390,height:820});await p.waitForTimeout(500);
 if(process.env.PREVIEW)await p.locator('#stage').screenshot({path:'phone.png'});
 await guide.click();assert.ok(await p.locator('#regionBook').isVisible());
 await p.evaluate(()=>{document.querySelector('#regionBook').close();player={x:33,y:32.5}});
 assert.ok(await p.evaluate(()=>!PlazaGuide.near()));
 assert.deepEqual(errors,[]);console.log('Fountain, 4 lines, keyboard, click, east tower and mobile guide OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
