/* One active browser per save. Never combine two inventories or balances. */
(()=>{
 'use strict';
 const grid=document.querySelector('.villageMenuGrid');
 if(!grid||!window.MoonClass?.playerSlot)return;
 const core=MoonPlayerSave,slot=MoonClass.playerSlot;
 const make=(parent,tag,text='')=>cw09El(tag,'',text,parent);
 const entry=make(grid,'button','☁ 이어하기'),box=make(document.body,'dialog');
 box.className='cloudSave';box.setAttribute('aria-label','클라우드 이어하기');
 const css=make(document.head,'style',`
 .cloudSave{width:min(405px,92vw);box-sizing:border-box;padding:20px;border:1px solid #afbea5;border-radius:18px;background:#fffdf4;color:#284437;font:14px/1.6 system-ui}
 .cloudSave::backdrop{background:#132d36aa}.cloudSave h2{font-size:19px;margin:2px 0 14px}
 .cloudSave article{padding:11px 14px;margin:8px 0;border-radius:10px;background:#e8f2e8}
 .cloudSave article strong,.cloudSave small{display:block}.cloudSave small{color:#425e54}
 .cloudSave button{display:block;width:100%;min-height:42px;margin-top:8px;border:1px solid #b4c7b4;border-radius:10px;background:#fff;color:#234236;font:inherit;cursor:pointer}
 .cloudSave .primary{background:#24634f;color:white;font-weight:700}.cloudSave button:disabled{opacity:.6}
 `);
 let current=null;
 const prefix=s=>'moon-player-v1|'+s.key;
 const valid=s=>current===s&&slot()?.key===s.key;
 const local=s=>core.pack(state,campusPerson(s.name),s);
 function action(label,fn,primary=false){
  const b=make(box,'button',label);b.type='button';if(primary)b.className='primary';
  b.onclick=fn;return b;
 }
 function summary(label,json){
  const a=core.read(json),card=make(box,'article');
  make(card,'strong',label);
  make(card,'span','Lv. '+MoonLevels.progress(a.xp,a.offset).level+'　🌙 '+a.coins+' MC　장비 '+a.equipment.items.length+'개');
  return card;
 }
 function display(s){
  if(!valid(s))return;
  entry.textContent=s.busy?'☁ 저장 확인 중':s.error?'☁ 저장 확인':s.active?'☁ 이어하기 ✓':'☁ 이어하기';
  if(!box.open)return;
  box.replaceChildren();make(box,'h2','☁ 클라우드 이어하기');
  try{
   const here=local(s);
   summary('이 기기',here);
   if(s.remote){
    const when=new Date(s.remote.updated).toLocaleString('ko-KR',{timeZone:'Asia/Seoul'});
    make(summary('클라우드',s.remote.payload),'small',when+' · 한국 시간');
   }
   if(s.error)make(box,'p',s.error).setAttribute('role','alert');
   if(s.busy)make(box,'p','서버에서 확인하고 있어요…');
   else if(!s.loaded)action('다시 확인',()=>load(s),true);
   else if(s.confirm){
    make(box,'p','이 기기의 레벨·문코인·아이템을 선택한 기록으로 바꿉니다. 기존 기록은 이 기기에 한 번 백업해요.');
    action('교체하고 이어하기',()=>restore(s),true);
    action('취소',()=>{s.confirm=null;display(s)});
   }else{
    make(box,'small','레벨·문코인·장비·유물·동물·생활 가방을 저장해요. 한 번에 한 기기에서만 플레이하세요.');
    if(s.active)make(box,'p',here===s.remote?.payload?'✓ 저장 완료 · 변경 시 자동 저장':'변경 사항이 있어요.');
    if(!s.remote||s.active)action(s.remote?'지금 저장':'이 기기 기록으로 시작',()=>save(s,true),true);
    if(s.remote&&!s.active)action('클라우드 기록 불러오기',()=>{s.confirm={json:s.remote.payload,revision:s.remote.revision,here};display(s)},true);
    if(s.error||(!s.active&&s.remote))action('최신 기록 확인',()=>load(s));
    const backup=localStorage.getItem(prefix(s)+'|backup');
    if(backup&&s.remote&&backup!==here)action('이전 기기 기록 복구',()=>{s.confirm={json:backup,revision:s.remote.revision,here,backup:true};display(s)});
   }
  }catch{make(box,'p','저장 형식을 확인해 주세요. 기록을 변경하지 않았어요.');}
  action('닫기',()=>box.close());
 }
 function failed(s){
  s.active=false;s.loaded=false;s.confirm=null;
  s.error='저장 중지 · 연결 상태와 다른 기기의 최신 기록을 확인해 주세요.';
 }
 async function load(s){
  if(!valid(s)||s.busy)return;
  s.busy=true;s.active=false;s.confirm=null;display(s);
  try{
   const remote=await MoonClass.readPlayer(s.key);
   if(!valid(s))return;
   if(remote){if(remote.version!==1)throw Error();core.read(remote.payload);}
   s.remote=remote;s.loaded=true;s.error='';
   s.active=!!remote&&String(remote.revision)===localStorage.getItem(prefix(s))&&local(s)===remote.payload;
   if(remote&&!s.active&&!box.open&&!document.querySelector('dialog[open]'))box.showModal();
  }catch{failed(s);}
  finally{s.busy=false;display(s);}
 }
 async function save(s,manual=false){
  if(!valid(s)||s.busy||!s.loaded||(!s.active&&!manual)||s.confirm)return;
  try{
   const payload=local(s);
   if(s.active&&payload===s.remote?.payload&&!manual)return;
   s.busy=true;display(s);
   const remote=await MoonClass.writePlayer(s.key,s.remote?.revision||0,payload);
   if(!valid(s))return;
   localStorage.setItem(prefix(s),String(remote.revision));
   s.remote=remote;s.active=true;s.error='';
  }catch{failed(s);}
  finally{if(s.busy){s.busy=false;display(s);}}
 }
 async function restore(s){
  if(!valid(s)||s.busy||!s.confirm)return;
  const picked=s.confirm;s.busy=true;display(s);
  try{
   const latest=await MoonClass.readPlayer(s.key);
   if(!valid(s))return;
   if(latest?.revision!==picked.revision||local(s)!==picked.here||(!picked.backup&&latest.payload!==picked.json))throw Error();
   localStorage.setItem(prefix(s)+'|backup',picked.here);
   const result=campusTransaction((p,w,name)=>{
    if(name!==s.name||core.pack(w,p,s)!==picked.here)return {error:'기록이 변경됐어요.'};
    core.restore(w,p,s,picked.json);return {};
   });
   if(result.error)throw Error();
   s.confirm=null;s.active=!picked.backup;s.error='';
   if(s.active)localStorage.setItem(prefix(s),String(latest.revision));
   else localStorage.removeItem(prefix(s));
   box.close();
   if(typeof renderAvatar==='function')renderAvatar();
   if(typeof doorMessage==='function')doorMessage(s.active?'클라우드에서 이어갑니다.':'이 기기의 백업을 복구했어요. 자동 저장은 꺼졌어요.');
  }catch{failed(s);}
  finally{s.busy=false;display(s);}
 }
 function connect(){
  const profile=slot();
  entry.hidden=!profile;entry.style.display=profile?'':'none';
  if(current?.key===profile?.key&&current)return;
  if(box.open)box.close();box.replaceChildren();current=null;
  if(!profile)return;
  current={...profile,loaded:false,busy:false,active:false,remote:null};
  load(current);
 }
 entry.onclick=()=>{const s=current;if(!s||!valid(s))return;box.showModal();display(s);if(!s.active&&!s.busy)load(s);};
 box.onclose=()=>{if(current)current.confirm=null;};
 window.addEventListener('moon-class-change',connect);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&current)save(current);});
 setInterval(()=>{if(current?.active)save(current);},4000);
 connect();
})();