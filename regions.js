/* Connect the atlas to the existing camera, doors, class presence and student transactions. */
(()=>{
 'use strict';
 if(new URLSearchParams(location.search).has('visit'))return;
 const areas=MoonRegions,rules=RegionRules,gate=[31,21],inside=()=>rules.has(currentMap);
 const student=()=>$('#role').value==='student';
 const level=()=>MoonForest.level(),near=(x,y)=>rules.near(player.x,player.y,x,y);
 const progress=id=>rules.progress(campusPerson(),id);
 for(const [id,r] of Object.entries(areas)){
  Object.defineProperty(maps,id,{value:{icon:r.icon,name:r.name,spawn:[15,16],desc:r.intro},configurable:true});
  CW05_DIM[id]=[30,20];portals[id]=[{x:15,y:18,to:'plaza',label:'의창 마을'}]
 }
 const box=document.createElement('dialog');box.id='regionBook';box.setAttribute('aria-label','의창 여행지도');document.body.append(box);
 function make(tag,parent,text,cls=''){const el=document.createElement(tag);el.className=cls;el.textContent=text;parent.append(el);return el}
 function button(parent,text,fn,cls){const b=make('button',parent,text,cls);b.type='button';b.onclick=fn;return b}
 let owner='',timer=0,traveler='',lastNote='';
 function reset(){
  clearTimeout(timer);pressed.clear();box.replaceChildren();
  button(box,'닫기 ×',()=>box.close(),'regionClose');
  if(!box.open)box.showModal();
 }
 box.addEventListener('close',()=>{clearTimeout(timer);pressed.clear()});
 function atlas(msg=''){
  reset();owner=actorName();
  make('small',box,student()?'나의 여행 수첩  ·  Lv. '+level():'교사용 여행 안내');
  make('h2',box,'의창 여행지도');
  const view=make('div',box,'','regionChart');
  view.innerHTML='<svg viewBox="0 0 400 160" preserveAspectRatio="none" aria-hidden="true"><path d="M-5 115Q105 84 164 140T412 80L410 165H-5Z" fill="#77bdbd"/><path d="M-5 115Q105 84 164 140T412 80" fill="none" stroke="#ecdda1" stroke-width="9"/><path d="M130 73 181 10 213 45 245 8 293 80Z" fill="#73947e"/><path d="m162 34 19-24 21 23-20-6zm68-8 15-18 17 25-17-12" fill="#fffdf1"/><path d="M196 130 66 72Q134 29 208 53T339 94L196 130" stroke="#715835" stroke-width="3" stroke-dasharray="5 5" fill="none"/></svg>';
  make('b',view,'🏡 의창 마을','regionTown');
  const list=make('div',box,'','regionList');
  for(const [id,r] of Object.entries(areas)){
   const n=student()?progress(id):0,locked=!student()||!rules.canEnter(id,level());
   const flag=button(view,n?r.icon:'☁',()=>list.querySelector('[data-id="'+id+'"]').focus(),'pin '+id);
   flag.setAttribute('aria-label',r.name+' 안내');
   const row=button(list,'',()=>enter(id),'regionRow');row.dataset.id=id;
   const label=make('span',row,'');make('strong',label,r.icon+' '+r.name);
   make('small',label,!student()?r.sites.map(a=>a[2]).join(' · '):n===4?'✓ '+r.relic[0]+' 획득':n?'다음 · '+r.sites[n-1][2]:r.sites[0][2]+' · '+r.sites[1][2]);
   make('b',row,locked?'Lv. '+r.level:n?rules.percent(n)+'%':'첫 방문');
   row.setAttribute('aria-disabled',String(locked));if(id===currentMap)row.classList.add('here');
  }
  lastNote=make('p',box,msg||(!student()?'학생은 오늘의 학습을 마친 뒤 여행할 수 있어요.':inside()?'노란 지점에서 E를 누르세요. 남쪽 길은 의창 마을로 이어져요.':'처음 방문하면 구름이 걷혀요. 지역마다 전설 유물 하나를 찾아보세요.'),'regionNote');
  lastNote.setAttribute('role','status');
  if(inside())button(box,'의창 마을로 돌아가기',()=>{box.close();goMap('plaza')},'regionPrimary');
 }
 function enter(id){
  const fail=s=>box.open?atlas(s):doorMessage(s);
  if(!student()||owner!==actorName())return fail('학생 모드에서 여행할 수 있어요.');
  if(currentMap===id){box.close();return}
  if(currentMap!=='plaza')return fail('먼저 의창 마을로 돌아와 주세요.');
  if(!rules.canEnter(id,level()))return fail('레벨 '+areas[id].level+'부터 열려요. 현재 레벨은 '+level()+'이에요.');
  if(!MoonLearning.require('지역 탐험'))return;
  if(!progress(id)){
   const result=campusTransaction((p,w,name)=>name===owner?rules.advance(p,{id,level:level(),visit:true}):{error:'학생을 확인해 주세요.'});
   if(result.error)return fail(result.error)
  }
  box.close();pressed.clear();schoolPanelOpen(false);traveler=actorName();
  oldGo(id);player={x:15,y:16};cw05LastCamera=null;
  doorMessage(areas[id].name+' · 노란 표지로 가세요')
 }
 const oldGo=goMap;
 goMap=function(id){
  if(rules.has(id)){owner=actorName();return enter(id)}
  if(inside()&&id==='plaza'){
   oldGo(id);player={x:gate[0],y:gate[1]+1.8};pressed.clear();cw05LastCamera=null;traveler='';return true
  }
  return oldGo(id)
 };
 function point(){
  if(!inside())return -1;
  return areas[currentMap].sites.findIndex(([x,y])=>near(x,y))
 }
 function prompt(){
  if(currentMap==='plaza'&&near(...gate))return '🗺 여행지도 E';
  if(!inside())return '';
  if(near(15,18))return '↓ 마을로 E';
  const i=point();
  if(i>=0)return areas[currentMap].sites[i][2]+' E';
  if(near(13,16))return '길잡이 E';
  return '여행지도 E'
 }
 function activity(i){
  const id=currentMap,r=areas[id],n=progress(id),s=r.sites[i];
  if(!student()||traveler!==actorName())return;
  reset();owner=actorName();
  make('small',box,r.name+'  ·  '+rules.percent(n)+'%');
  if(!s){
   make('h2',box,'길잡이 '+r.guide);make('p',box,r.intro);
   make('p',box,n===4?'전설 유물 획득 완료':('다음 목적지 · '+r.sites[n-1][2]),'regionNote');
   button(box,'여행지도 보기',()=>atlas(),'regionPrimary');return
  }
  const [x,y,name,icon,q,answers,correct,hint,key,min]=s;
  make('h2',box,icon+' '+name);
  if(i+1!==n){
   make('p',box,i+1<n?'✓ 이미 탐험한 곳이에요.':'먼저 '+r.sites[n-1][2]+'에 들러 주세요.');
   button(box,'여행지도 보기',()=>atlas(),'regionPrimary');return
  }
  make('p',box,q);
  const note=make('p',box,'','regionNote');note.setAttribute('role','status');
  let bite=false;
  function submit(answer){
   if(!box.open||currentMap!==id||!student()||owner!==actorName()||owner!==traveler){box.close();return}
   if(!MoonLearning.require('지역 탐험'))return;
   const a={id,stage:n,level:level(),stats:campusStats(),answer,bite,x:player.x,y:player.y};
   const result=campusTransaction((p,w,name)=>name===owner?rules.advance(p,a):{error:'학생을 확인해 주세요.'});
   if(result.error){note.textContent=result.error;return}
   reset();make('small',box,r.name+'  ·  '+rules.percent(n+1)+'%');
   make('h2',box,result.relic?'🏆 '+result.relic:'✓ '+name+' 완료');
   make('p',box,result.relic?'전설 유물을 얻었어요. 유물 목록에서 장착하면 '+CAMPUS_STATS[r.relic[1]]+' +4':'다음 목적지 · '+result.next);
   button(box,'계속 걷기',()=>box.close(),'regionPrimary');
   if(result.relic)button(box,'의창 마을로 돌아가기',()=>{box.close();goMap('plaza')},'regionAnswer')
  }
  if(answers.length)answers.forEach((a,j)=>button(box,a,()=>submit(j),'regionAnswer'));
  else{
   const water=make('div',box,'🎣  〰  🐟','regionFish');
   const cast=button(box,'낚싯줄 던지기',()=>{
    clearTimeout(timer);bite=false;cast.disabled=true;water.textContent='🛟  찌를 지켜보세요';
    timer=setTimeout(()=>{if(!box.open)return;bite=true;cast.disabled=false;cast.textContent='낚아 올리기';water.textContent='💦  지금이에요!';
     cast.onclick=()=>submit('catch')
    },1300+Math.random()*1700)
   },'regionAnswer')
  }
  const v=campusStats()[key];
  if(v>=min)button(box,CAMPUS_STATS[key]+' '+v+' · 능력으로 통과',()=>submit('skill'),'regionPrimary');
  else make('small',box,CAMPUS_STATS[key]+' '+min+' 이상이면 바로 통과 · 현재 '+v)
 }
 const oldInteract=interact;
 interact=function(){
  if(currentMap==='plaza'&&near(...gate)&&!document.querySelector('dialog[open]'))return atlas();
  if(!inside())return oldInteract();
  if(document.querySelector('dialog[open]'))return;
  if(near(15,18))return goMap('plaza');
  const i=point();if(i>=0||near(13,16))return activity(i);
  atlas()
 };
 const oldSolid=solid,oldBase=worldBase,oldMini=cw05MiniDraw;
 solid=(x,y)=>inside()?rules.solid(currentMap,x,y):oldSolid(x,y);
 worldBase=function(){
  if(inside()){
   if(!student()||traveler!==actorName()){box.close();goMap('plaza');return}
   RegionArt.paint(currentMap,progress(currentMap));return
  }
  oldBase();
  if(currentMap==='plaza'){
   ctx.save();const x=(gate[0]+.5)*TILE,y=(gate[1]+.7)*TILE;
   ctx.fillStyle='#775232';ctx.fillRect(x-5,y-31,10,34);
   MoonSigns.sign(x,y-41,'↑ 의창 여행길',{bg:'#215445',edge:'#ffdda3',color:'#fff9dc'});ctx.restore()
  }
 };
 cw05MiniDraw=function(...args){if(inside())return RegionArt.mini(currentMap,progress(currentMap));return oldMini(...args)};
 function entry(parent){
  if(!parent||parent.querySelector('.regionOpen'))return;
  const b=button(parent,'🗺 의창 여행지도',()=>{b.closest('dialog')?.close();atlas()},'regionOpen');
  parent.prepend(b)
 }
 entry(document.querySelector('.villageMenuGrid'));
 document.addEventListener('forest-menu',e=>entry(e.detail));
 for(const id of ['role','studentChoice'])$('#'+id)?.addEventListener('change',()=>{box.close();if(inside())goMap('plaza')});
 window.MoonAtlas={prompt,atlas};
})();
