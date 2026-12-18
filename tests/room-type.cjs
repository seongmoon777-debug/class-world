const {chromium}=require('playwright'),path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
 const p=await b.newPage(),root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 await p.setContent('<style>body{margin:0}</style><canvas style="display:block"></canvas><div id="knowledgeStudy"><h3 class="studyQuestion">오늘의 탐구 문제</h3><button class="studyChoice">정답 선택</button></div>');
 await p.addScriptTag({path:path.join(root,'room-type.js')});
 await p.addStyleTag({path:path.join(root,'room-type.css')});
 for(const room of ['classroom','lab','library','gym']){
  const src=html.split('\n').find(l=>l.includes("CW09.art['"+room+"']=")).split("image.src='")[1].split("'")[0];
  for(const z of [.57,1.12,.71]){
   const result=await p.evaluate(async({room,z,src})=>{
    const im=new Image();im.src=src;await im.decode();
    const c=document.querySelector('canvas'),g=c.getContext('2d'),d=z===1.12?2:1;
    c.width=Math.round(im.width*z*d);c.height=Math.round(im.height*z*d);g.scale(z*d,z*d);
    const texts=[],fill=g.fillText.bind(g);
    g.fillText=(s,x,y)=>{texts.push([s,g.measureText(s).width]);fill(s,x,y)};
    MoonRoomType.scope(room);g.drawImage(im,0,0);
    MoonRoomType.paint(g,room,d,z===.57?'우리 지역의 문화유산을 조사하고 친구들과 함께 발표 자료 만들기':'배드민턴 경기 전략');
    return [texts,g.getTransform().a,parseFloat(getComputedStyle(document.querySelector('h3')).fontSize)];
   },{room,z,src});
   const [labels,a,size]=result;
   assert.equal(size,18);assert.ok(Math.abs(a-z*(z===1.12?2:1))<.001);
   assert.equal(labels.filter(([s])=>/^\d\d$/.test(s)).length,room==='classroom'?30:0);
   assert.ok(labels.every(([,w])=>w<=340*z));
   if(z===.71&&process.env.ROOM_PREVIEW)await p.locator('canvas').screenshot({path:room+'.png'});
  }
 }
 assert.ok(await p.evaluate(()=>{MoonRoomType.scope('plaza');return !document.body.classList.contains('readingRoom')}));
 const market=fs.readFileSync(path.join(root,'market.js'),'utf8');
 new Function(market);
 await p.setContent('<dialog id="moonMarket" open><h2>소답 상점</h2><p class="marketBalance">내 문코인 100 MC</p><article class="marketCard"><span class="marketIcon">🎒</span><div><strong>새내기 탐험모</strong><small>모자 · 관찰 +1</small></div><button>100 MC 구매</button></article></dialog>');
 await p.addStyleTag({content:market.split("style.textContent='")[1].split("';")[0]});
 await p.addStyleTag({path:path.join(root,'room-type.css')});
 for(const width of [320,390,740]){
  await p.setViewportSize({width,height:400});
  assert.ok(await p.evaluate(()=>{
   const dialog=document.querySelector('dialog'),a=document.querySelector('small').getBoundingClientRect(),b=document.querySelector('button').getBoundingClientRect();
   return dialog.scrollWidth<=dialog.clientWidth&&(a.bottom<=b.top||a.right<=b.left)
  }))
 }
 console.log('Four rooms x three zooms, 30 seats, text widths, transform and plaza scope passed');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
