const {chromium}=require('playwright'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
 const p=await b.newPage({viewport:{width:768,height:580}}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.setContent('<style>body{background:#fff9ec;margin:0}canvas{vertical-align:top}</style><div class="campusMoreItems"></div>');
 await p.addScriptTag({content:`let campusStats,sprite,drawPreview,campusDrawPreview,campusRender=()=>{},panelToggle={},MoonGrowth={},presentationStyle={},hairColors=['#442011'],clothColors=['#125acc'];
 function showCreatorPreview(){}function renderAvatar(){}function cw09Button(){}function cw09El(t){return document.createElement(t)}`});
 for(const file of ['assets/rounded-atlas','rounded-avatar','equipment-core','gear-art','equipment']){
  await p.addScriptTag({path:path.resolve(__dirname,'..',file+'.js')});
 }
 assert.deepEqual(errors,[]);
 await p.waitForFunction(()=>ROUND_SCHOOL.ready,null,{timeout:5000});
 const count=await p.evaluate(()=>{
  const items=MoonEquipmentCore.items;
  for(const item of items){
   const icon=MoonEquipment.icon(item);
   if(!icon.getContext('2d').getImageData(0,0,96,96).data.some(Boolean))throw Error(item.id);
  }
  for(const i of [0,2,3,4,7,9,10,13]){
   const set=items.filter(v=>v.index===i);
   const av={gender:i%2?'girl':'boy'};
   for(const item of set)av['battle'+item.kind[0].toUpperCase()+item.kind.slice(1)]=item.id;
   for(const dir of ['down','right','left','up']){
    for(const n of [0,3,9]){
     const c=roundAvatar(av,dir,n,n===3,n!==0);
     if(c.width!==96||c.height!==152)throw Error('size');
     if(dir==='down'&&!n||dir==='right'&&n===3||dir==='up'&&!n)document.body.append(c)
    }
   }
  }
  for(const kind of ['hat','cloth','weapon','shoes']){
   const row=document.createElement('div');document.body.append(row);
   for(const item of items.filter(v=>v.kind===kind)){
    const icon=MoonEquipment.icon(item);icon.style.width=icon.style.height='48px';row.append(icon)
   }
  }
  return items.length
 });
 assert.equal(count,64);assert.deepEqual(errors,[]);
 if(process.env.GEAR_PREVIEW)await p.screenshot({path:process.env.GEAR_PREVIEW,fullPage:true});
 console.log('64 icons and 96 avatar frames passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
