/* A personal side trip. Keep the real map and door checks active between chapters. */
(()=>{
 'use strict';
 if(new URLSearchParams(location.search).has('visit'))return;
 const core=MoonTrail,box=document.createElement('dialog'),stage=document.querySelector('#stage');
 box.id='trailBook';box.setAttribute('aria-label','초롱이의 부탁');document.body.append(box);
 const el=(parent,tag,text,cls='')=>{const e=document.createElement(tag);e.textContent=text;e.className=cls;parent.append(e);return e};
 function button(parent,text,fn,cls=''){
  const b=el(parent,'button',text,cls);b.type='button';b.onclick=fn;return b;
 }
 const student=()=>$('#role').value==='student';
 let owner,run,route=-1,progress,notice;
 const safe=()=>student()&&actorName()===owner&&progress===core.stage(campusPerson());
 function intro(parent){
  button(parent,'닫기',()=>box.close(),'trailClose');
  el(parent,'small','주남저수지  ·  초롱이의 부탁');
 }
 function open(){
  if(student()&&!MoonLearning.require('주민 부탁'))return;
  pressed.clear();owner=actorName();run=null;
  if(!box.open)box.showModal();
  page();
 }
 function page(msg=''){
  run=null;box.onkeydown=null;box.replaceChildren();intro(box);
  if(!student()){
   el(box,'h2','주민 부탁 안내');
   el(box,'p','학생은 광장에서 시작해 봉림 도서관과 팔룡 체육관을 방문합니다. 레벨 '+core.level+'부터 광장에서 습지를 탐험합니다. 첫 완주 보상은 강화석 '+core.reward+'개입니다.');return;
  }
  const p=campusPerson(),s=core.step(p);
  progress=core.stage(p);
  el(box,'h2',s.title);
  const row=el(box,'div','','trailSteps');
  ['부탁','도서관','체육관','습지'].forEach((title,i)=>el(row,'span',(i<progress?'✓ ':'')+title,i===progress?'now':i<progress?'past':''));
  if(msg)el(box,'p',msg,'trailResult');
  el(box,'p',s.story);
  notice=el(box,'p','','trailNotice');notice.setAttribute('role','status');
  if(currentMap!==s.room){
   notice.textContent='다음 장소 · '+s.place+'  —  '+(currentMap==='plaza'?'문으로 들어가 초롱이를 눌러 줘.':'문으로 나와 광장에서 이어 가자.');
   if(currentMap==='plaza'&&s.room!=='plaza')button(box,s.place+' 문 앞으로',()=>{box.close();doorApproach(s.room)},'trailGo');
   return;
  }
  if(!progress)button(box,'부탁 받기',()=>submit('accept'),'trailGo');
  else if(s.answers)s.answers.forEach((a,i)=>button(box,a,()=>submit(i),'trailAnswer'));
  else if(MoonForest.level()<core.level)notice.textContent='현재 레벨 '+MoonForest.level()+' · 레벨 '+core.level+'부터 입장할 수 있어요.';
  else{
   notice.textContent=progress===4?'첫 보상 수령 완료 · 다시 탐험할 수 있어요.':'첫 완주 선물 · 강화석 '+core.reward+'개';
   button(box,progress===4?'다시 탐험하기':'습지 들어가기',begin,'trailGo');
  }
 }
 function submit(answer){
  if(!safe()){box.close();return}
  if(!MoonLearning.require('주민 부탁'))return;
  const action={stage:progress,room:currentMap,answer,level:MoonForest.level(),run};
  const result=campusTransaction((p,w,name)=>name===owner?core.advance(p,action):{error:'학생을 다시 확인해 주세요.'});
  if(result.error){
   notice.textContent=result.error;
   if(run&&!box.querySelector('.trailGo'))button(box,'다시 확인',()=>submit(),'trailGo');
   return;
  }
  if(result.won||result.again)page(result.won?'반딧불이 집을 찾았어요! 강화석 +'+core.reward:'세 마리 모두 무사히 돌아왔어요!');
  else page(progress===1?'첫 단서 · 어두운 갈대밭':progress===2?'두 번째 단서 · 왼발, 왼발, 오른발':'초롱이가 도서관에서 기다려요.');
 }
 function begin(){
  if(!safe()||currentMap!=='plaza'||!MoonLearning.require('습지 탐험'))return;
  route=route<0?Math.floor(Math.random()*core.routes.length):(route+1)%core.routes.length;
  run=core.start(route);box.replaceChildren();intro(box);
  el(box,'h2','주남 비밀 습지');
  const grid=el(box,'div','','trailGrid');
  const tiles=Array.from(run.tiles,(_,i)=>button(grid,'',()=>walk(i),'trailTile'));
  notice=el(box,'p','','trailNotice');notice.setAttribute('role','status');
  el(box,'small','옆 칸을 누르거나 방향키로 이동해요. 닫으면 이번 길은 처음부터 시작해요.');
  const avatar=document.createElement('canvas');
  avatar.width=72;avatar.height=72;avatar.setAttribute('aria-hidden','true');
  const art=avatar.getContext('2d');
  if(typeof roundAvatar==='function'&&typeof currentAvatar==='function'){
   art.drawImage(roundAvatar(currentAvatar(),'down',0),8,0,80,80,0,0,72,72);
  }else{art.font='54px sans-serif';art.fillText('🧑‍🌾',2,58)}
  function draw(){
   tiles.forEach((b,i)=>{
    const wall=run.tiles[i]==='#',me=i===run.at,light=run.targets.includes(i)&&!run.found.includes(i);
    const tile=me?'me':wall?'wall':light?'light':i===6?'nest':'path';
    if(b.dataset.tile===tile)return;
    b.disabled=wall;b.textContent='';
    if(me)b.append(avatar);
    else if(light)b.innerHTML='<svg aria-hidden="true" viewBox="0 0 40 40"><ellipse cx="12" cy="15" rx="8" ry="5" fill="#e9fff9" transform="rotate(26 12 15)"/><ellipse cx="28" cy="15" rx="8" ry="5" fill="#e9fff9" transform="rotate(-26 28 15)"/><circle cx="20" cy="24" r="8" fill="#ffed6b" stroke="#f9bd43" stroke-width="2"/><circle cx="20" cy="14" r="5" fill="#263c41"/><circle cx="18" cy="21" r="3" fill="white"/></svg>';
    else if(wall)b.innerHTML='<svg aria-hidden="true" viewBox="0 0 40 40"><path d="M18 35Q13 21 5 16Q16 18 21 28Q24 17 36 14Q27 26 25 35" fill="#549584"/><path d="M18 33 13 10M23 34 26 7" stroke="#9ea35a" stroke-width="2"/><path d="M13 13 12 8M26 12 27 5" stroke="#dba753" stroke-linecap="round" stroke-width="4"/></svg>';
    else if(i===6)b.textContent='🪺';
    b.dataset.tile=tile;
    b.setAttribute('aria-label',(Math.floor(i/7)+1)+'행 '+(i%7+1)+'열 '+(me?'내 위치':wall?'갈대':light?'반딧불':i===6?'둥지':'길'));
   });
   notice.textContent='✨ '+run.found.length+' / 3  ·  '+(run.found.length===3?'오른쪽 위 둥지로 가요!':'반짝이는 불빛을 모아요.');
  }
  function walk(i){
   if(!run||!safe()){box.close();return}
   if(!core.move(run,i)){notice.textContent='바로 옆 상하좌우 한 칸씩 이동해요.';return}
   draw();
   if(run.at===6&&run.found.length===3)submit();
  }
  box.onkeydown=e=>{
   const delta={ArrowUp:-7,ArrowDown:7,ArrowLeft:-1,ArrowRight:1}[e.key];
   if(delta&&run){e.preventDefault();e.stopPropagation();walk(run.at+delta)}
  };
  draw();tiles[28].focus({preventScroll:true});
 }
 box.addEventListener('close',()=>{run=null;box.onkeydown=null;pressed.clear()});
 for(const id of ['role','studentChoice'])$('#'+id)?.addEventListener('change',()=>box.close());
 function entry(parent){
  if(!parent||parent.querySelector('.trailEntry'))return;
  const b=button(parent,'🏮 초롱이의 부탁',()=>{b.closest('dialog')?.close();open()},'trailEntry');
  parent.prepend(b);
 }
 entry(document.querySelector('.villageMenuGrid'));
 document.addEventListener('forest-menu',e=>entry(e.detail));
 const npc=button(stage,'',open,'trailGuide');
 npc.innerHTML='<svg aria-hidden="true" width="44" height="46" viewBox="-12 0 68 46" style="width:64px;transform:scale(.73);transform-origin:center bottom"><g fill="#c3f9ec" stroke="#275b5a" stroke-width="1.6"><path d="M9 29Q-12 27-10 10Q4 10 9 29Q-5 24-6 37Q3 38 9 29Z"/><path d="M35 29Q56 27 54 10Q40 10 35 29Q49 24 50 37Q41 38 35 29Z"/></g><ellipse cx="22" cy="42" rx="16" ry="3" fill="#1a332f44"/><path fill="#ffb843" stroke="#663d28" stroke-width="2" d="M13 36v5h6v-5m6 0v5h6v-5"/><path d="M4 24Q1 18 5 5L15 10Q22 7 29 10L39 5Q43 18 40 24C39 45 5 45 4 24Z" stroke="#203c37" stroke-width="2.4" fill="#508f75"/><path d="M22 18C8 4 1 26 13 29Q22 42 31 29C43 26 36 4 22 18" fill="#fff3ca"/><g fill="#183732"><ellipse cx="14" cy="21" rx="2.6" ry="4"/><ellipse cx="30" cy="21" rx="2.6" ry="4"/></g><path fill="#df7219" d="m18 24 4 5 4-5-4-2Z"/><path fill="#ffdc53" stroke="#795127" d="m22 1 2 5 5 1-5 2-2 5-2-5-5-2 5-1Z"/></svg>';npc.hidden=true;
 npc.setAttribute('aria-label','길잡이 초롱이와 대화');el(npc,'span','초롱이');
 const spots={plaza:[33,34],library:[9.1,11],gym:[9.1,11]};
 const before=worldBase;
 let active=null;
 worldBase=function(){
  before();active=null;
  const spot=spots[currentMap];
  if(!spot||!cw05LastCamera||!student()||core.step(campusPerson())?.room!==currentMap){if(!npc.hidden)npc.hidden=true;return}
  const [x,y]=spot;
  const px=Math.round(width/2+(x*TILE-cw05LastCamera.x)*CW05.zoom);
  const py=Math.round(height/2+(y*TILE-cw05LastCamera.y)*CW05.zoom);
  const near=Math.hypot(player.x-x,player.y-y)<1.65;
  active=near?currentMap:null;
  const hidden=px<24||px>width-24||py<72||py>height;
  if(npc.hidden!==hidden)npc.hidden=hidden;
  if(!npc.hidden){
   npc.style.transform='translate('+px+'px,'+py+'px) translate(-50%,-100%)';
   const text=near?'초롱이 · E':'초롱이';
   if(npc.lastChild.textContent!==text)npc.lastChild.textContent=text;
  }
 };
 const oldInteract=interact;
 interact=function(){
  if(box.open)return;
  if(active===currentMap&&!nearby()&&student()&&!document.querySelector('dialog[open]'))return open();
  return oldInteract();
 };
})();
