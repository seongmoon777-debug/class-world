const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name+'.js'),'utf8');
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
 const p=await b.newPage();
 await p.setContent('<body class="villageShell"><style>*{box-sizing:border-box}body{margin:0}</style><div class="growthDashboard"><div class="growthSix">'+('<div class="growthChip"></div>'.repeat(6))+'</div>');
 for(const name of ['growth-wardrobe','adventure-ui','world-polish','village-theme']){
  const src=read(name),css=src.split('style.textContent=')[1];
  await p.addStyleTag({content:css.split(css[0])[1]});
 }
 await p.addStyleTag({path:path.join(__dirname,'..','village-shell.css')});
 const src=read('adventure-ui');
 await p.addScriptTag({content:`
 const CAMPUS_STATS={},CAMPUS_GEAR=[],MoonGrowth={render(){}},actorName=()=>'a',campusPerson=()=>({}),MoonTower={snapshot:()=>({session:{}})},MoonJourneyCore={bonuses:()=>({})},MoonEquipmentCore={bonuses:()=>({})},MoonTowerCore={titleBonuses:()=>Object.fromEntries(Object.keys(CAMPUS_STATS).map(k=>[k,12]))},campusStats=()=>Object.fromEntries(Object.keys(CAMPUS_STATS).map(k=>[k,23]));
 let updateCoin=()=>{};
 function cw09El(tag,cl='',text='',into){const el=document.createElement(tag);el.className=cl;el.textContent=text;into?.append(el);return el}
 ${src.slice(src.indexOf(' const stats='),src.indexOf(' const tabs='))}
 decorateGrowth();
 `});
 await p.addScriptTag({content:read('stat-display')});
 await p.evaluate(()=>{MoonStatDisplay.render();MoonStatDisplay.render()});
 assert.equal(await p.locator('.statIcon svg').count(),6);
 for(const width of [320,360,390,600,660,800,810,850,960,1280]){
  await p.setViewportSize({width,height:500});
  const rows=await p.locator('.growthChip').evaluateAll(nodes=>nodes.map(n=>{
   const rect=q=>n.querySelector(q).getBoundingClientRect(),a=rect('.statIcon svg'),b=rect('.statText'),c=rect('strong'),box=n.getBoundingClientRect();
   return [n.querySelector('.statName').textContent,a.width>=16&&a.right<=box.right&&a.bottom<=box.bottom+1&&(a.right<=b.left+1||a.bottom<=b.top+1)&&a.left>=box.left&&b.right<=box.right&&c.right<=box.right+1&&(b.bottom<=c.top+1||b.right<=c.left+1)];
  }));
  assert.deepEqual(rows.map(r=>r[0]),['관찰','인내','유대','지능','영감','체력']);
  assert.ok(rows.every(r=>r[1]),width+' '+JSON.stringify(rows));
 }
 console.log('six icons and bonuses 320–1280 OK');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
