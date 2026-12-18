const {chromium}=require('playwright'),path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const read=k=>fs.readFileSync(path.resolve(__dirname,'..',k+'.js'),'utf8');
(async()=>{
 for(const k of ['city','map-signs','village-shop','home-map','world-polish','school-meals','operations','research','navigation'])new Function(read(k));
 const b=await chromium.launch({channel:'chrome'});
 try{
 const p=await b.newPage({viewport:{width:704,height:384}}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.setContent('<style>body{margin:0}</style><canvas width="704" height="384"></canvas><div id="mapName"></div>');
 await p.addScriptTag({content:`
 const ctx=document.querySelector('canvas').getContext('2d'),TILE=46,CW05_DIM={},currentMap='plaza',player={x:31,y:35},$=s=>document.querySelector(s);
 const portals={plaza:['classroom','library','gym','outfit','lab'].map(to=>({to}))},maps={plaza:{}};
 for(const p of portals.plaza)maps[p.to]={};
 let scale=1,worldBase=()=>{},solid=()=>false;
 const output=[],fill=ctx.fillText.bind(ctx);
 ctx.fillText=function(s,x,y){const m=this.getTransform();output.push([s,parseFloat(this.font.match(/[0-9.]+px/)[0])*m.a/scale,this.measureText(s).width]);fill(s,x,y)};
 `});
 for(const k of ['map-signs','city'])await p.addScriptTag({content:read(k)});
 assert.deepEqual(errors,[]);
 const result=await p.evaluate(()=>{
  const shots=[];
  for(const d of [2,1.25,1])for(const z of [.57,1.12,.71]){
   output.length=0;scale=d;ctx.canvas.width=704*d;ctx.canvas.height=384*d;
   ctx.setTransform(d*z,0,0,d*z,(352-31.5*46*z)*d,(213-12.7*46*z)*d);
   worldBase();
   const mark=(x,y,t,o)=>MoonSigns.sign(31.5*46+(x-352)/z,12.7*46+(y-213)/z,t,o);
   mark(100,302,'집터 12');mark(236,302,'탑 입구 · E',MoonSigns.dark);
   mark(374,302,'공동정원 · E');mark(553,302,['탐구 게시판','자료 나누기 · E'],MoonSigns.dark);
   mark(350,357,'아주아주길고긴테스트용집이름',{limit:116,tail:' · 내 집'});
   shots.push(output.slice());
  }
  return shots;
 });
 for(const rows of result){
  assert.ok(rows.some(([s,n])=>s==='의창 교실'&&n>=16));
  assert.ok(rows.every(([,n])=>n>=14));
  assert.ok(rows.some(([s,,w])=>s.endsWith('… · 내 집')&&w<=116));
 }
 if(process.env.SIGN_PREVIEW)await p.screenshot({path:process.env.SIGN_PREVIEW,clip:{x:42,y:18,width:620,height:362}});
 console.log('Chrome: three zoom levels x three pixel ratios, sign sizes and long names passed');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
