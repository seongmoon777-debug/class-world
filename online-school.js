/* Optional online layer. Balances and private activity content remain local. */
(() => {
 'use strict';
 if(new URLSearchParams(location.search).has('visit')) return;
 const invite=(new URLSearchParams(location.search).get('join')||'').toUpperCase();
 const hasInvite=/^[A-F0-9]{12}$/.test(invite);
 const config={apiKey:'AIzaSyBzCDQzfNsyGF8iO9IO2RnPqPpJRv8z-fQ',authDomain:'moonschool-class-world.firebaseapp.com',projectId:'moonschool-class-world',appId:'1:750686498820:web:e62e7f305a77647f814551',databaseURL:'https://moonschool-class-world-default-rtdb.asia-southeast1.firebasedatabase.app'};
 const root=document.createElement('dialog');root.id='onlineSchool';root.setAttribute('aria-label','온라인 학급');
 const style=document.createElement('style');style.textContent='#onlineSchool{width:min(440px,90vw);max-height:85vh;overflow:auto;border:2px solid #47654f;border-radius:18px;padding:22px;color:#263d34;background:#fffaf0}#onlineSchool::backdrop{background:#142b4366}#onlineSchool input,#onlineSchool textarea{display:block;box-sizing:border-box;width:100%;margin:8px 0;padding:10px}#onlineSchool button{margin:5px;padding:9px;border-radius:9px}#onlineSchool p{line-height:1.6}#onlineSchool .notice{font-size:13px;color:#526358}#onlineSchool code{user-select:all;font-size:18px}';document.head.append(style);document.body.append(root);
 const open=document.createElement('button');open.type='button';open.textContent='🌐 온라인 학급';document.querySelector('.gameTop').append(open);
 function presenceName(){return displayName();}
 let sdk,auth,db,user=null,studentProfile=null,code='',meta=null,approved=false,connected=false,generation=0,offs=[],presence=null,timer=null,remote={},teacherRoster={},rosterReady=false,rosterFailed=false,lastSent=0,busy=false;
 const el=(tag,text,parent=root)=>{const n=document.createElement(tag);if(text)n.textContent=text;parent.append(n);return n;};
 const btn=(text,fn,parent=root)=>{const n=el('button',text,parent);n.type='button';n.onclick=()=>act(fn);return n;};
 const field=(label,max=30)=>{const l=el('label',label),n=el('input','',l);n.maxLength=max;n.setAttribute('aria-label',label);return n;};
 const message=el('p','');message.setAttribute('role','status');
 const say=text=>{message.textContent=text;root.append(message);};
 const member=()=>approved||meta?.owner===user?.uid;
 const owner=()=>!!user&&meta?.owner===user.uid;
 const ref=path=>sdk.ref(db,path);
 const base=()=>`classes/${code}`;
 async function act(fn){if(busy)return;busy=true;try{await fn();}catch(e){const c=String(e.code||'');say(c.includes('popup-closed')?'로그인이 취소됐어요.':c.includes('popup-blocked')?'팝업을 허용한 뒤 다시 눌러 주세요.':c.includes('permission')||c.includes('PERMISSION')?'학급 접근 권한이 없거나 서버 연결 설정이 아직 준비되지 않았어요.':'연결하지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요.');}finally{busy=false;}}
 async function init(){
  if(sdk)return;
  const url='https://www.gstatic.com/firebasejs/13.1.0/';
  const modules=await Promise.all(['app','auth','database'].map(x=>import(url+`firebase-${x}.js`)));
  sdk=Object.assign({},...modules);const app=sdk.initializeApp(config,'moonschool-online');auth=sdk.getAuth(app);db=sdk.getDatabase(app);
  await sdk.setPersistence(auth,sdk.browserSessionPersistence);
  sdk.onAuthStateChanged(auth,async u=>{
   stop();user=u;studentProfile=null;code='';meta=null;const token=generation;lockStudent(null);render();
   if(!u){if(!root.open)root.showModal();return;}
   try{
    if(MoonStudentAccounts.fromEmail(u.email)){
     const s=await sdk.get(ref('studentAccounts/'+u.uid));if(token!==generation)return;
     const profile=MoonStudentAccounts.binding(u.email,s.val());if(!profile)throw Error('계정의 학급 연결이 아직 준비되지 않았어요.');
     studentProfile=profile;lockStudent(profile);sessionStorage.setItem('moon-online-name',profile.id);await enter(profile.classCode);if(user?.uid===u.uid&&root.open)root.close();
    }else{
     // A verified classroom owner must not be routed to a demo invite as a guest.
     let ownedDefault=false;try{const info=await sdk.get(ref('classes/'+MoonStudentAccounts.defaultClass+'/info'));ownedDefault=info.val()?.owner===u.uid;}catch{}
     if(token!==generation)return;
     const destination=ownedDefault?MoonStudentAccounts.defaultClass:hasInvite?invite:sessionStorage.getItem('moon-online-class');
     if(destination){await enter(destination);if(user?.uid===u.uid&&root.open)root.close();}else if(!root.open)root.showModal();
    }
   }catch(e){if(user?.uid===u.uid){render();if(!root.open)root.showModal();say(e.message?.includes('계정의')?e.message:'학급에 연결하지 못했어요. 다시 로그인하거나 선생님께 알려 주세요.');}}
  });
 }
 function stop(){generation++;offs.splice(0).forEach(fn=>fn());if(timer)clearInterval(timer);timer=null;if(presence){sdk.remove(sdk.child(presence.parent,liveSlot||presence.key)).catch(()=>{});presence=null;}approved=false;connected=false;remote={};teacherRoster={};rosterReady=false;rosterFailed=false;for(const k of CW05.remote.keys())if(k.startsWith('net:'))CW05.remote.delete(k);open.textContent='🌐 온라인 학급';window.dispatchEvent(new Event('moon-class-change'));}
 function avatar(){const a=currentAvatar(),out={};for(const k of ['hair','face','hairColor','cloth','acc','shoes'])out[k]=Number.isInteger(a[k])&&a[k]>=0&&a[k]<=20?a[k]:0;out.gender=a.gender==='girl'?'girl':'boy';return out;}
 function drawPeers(){
  const ids=new Set();if(!connected||!member())return;
  for(const [uid,sessions] of Object.entries(remote)){if(uid===user.uid)continue;for(const [sid,p] of Object.entries(sessions||{})){
   if(!p||Date.now()-p.at>20000||p.map!==currentMap||p.page!==(currentMap==='neighborhood'?campusPage:0))continue;
   const match=/^([-_a-zA-Z0-9]{20})~pet([12])$/.exec(sid);
   const petStage=match?Number(match[2]):0;
   const id='net:'+uid+':'+(match?match[1]:sid);ids.add(id);const old=CW05.remote.get(id)||{rx:p.x,ry:p.y,phase:0};CW05.remote.set(id,{...old,...p,petStage,
    petFlash:old.companion===p.companion&&petStage>old.petStage?performance.now():old.companion===p.companion?old.petFlash:null,
    name:String(p.name||'친구').replace(/^Lv\.\d+ /,''),id,last:Date.now()});
  }}
  for(const k of CW05.remote.keys())if(k.startsWith('net:')&&!ids.has(k))CW05.remote.delete(k);
 }
 // One active slot per session. Atomic moves keep the presence payload backward compatible.
 let liveSlot=null;
 function slotKey(key,stage){return stage===1||stage===2?key+'~pet'+stage:key;}
 async function send(){
  if(!connected||!member()||!presence||document.hidden||Date.now()-lastSent<500)return;
  lastSent=Date.now();
  const companion=window.MoonAnimals?.activeId()||'';
  const key=slotKey(presence.key,companion?window.MoonAnimals?.activeStage?.():0);
  const data={name:presenceName(),map:currentMap,x:player.x,y:player.y,dir:CW05.facing||'down',moving:!!CW05.moving,companion,av:avatar(),page:currentMap==='neighborhood'?campusPage:0,at:sdk.serverTimestamp()};
  if(key===liveSlot)return sdk.set(sdk.child(presence.parent,key),data);
  const change={[key]:data};
  if(liveSlot)change[liveSlot]=null;
  liveSlot=key;
  return sdk.update(presence.parent,change);
 }
 function displayName(){return studentProfile?.id||(sessionStorage.getItem('moon-online-name')||'친구').slice(0,16);}
 function lockStudent(profile){const role=document.querySelector('#role'),choice=document.querySelector('#studentChoice');role.disabled=!!profile;choice.disabled=!!profile;if(profile){role.value='student';choice.value='학생 '+profile.number;role.dispatchEvent(new Event('change'));choice.dispatchEvent(new Event('change'));}}

 async function startPresence(token){
  if(timer||token!==generation||!member())return;
  // Local test-tab presence must not mix with an authenticated class.
  if(cw05Channel){cw05Channel.close();cw05Channel=null;}CW05.remote.clear();
  const p=sdk.push(ref(base()+'/presence/'+user.uid));let epoch=0;presence=p;liveSlot=null;lastSent=0;
  offs.push(sdk.onValue(ref(base()+'/presence'),s=>{if(token===generation)remote=s.val()||{};},()=>{stop();render();say('학급 연결이 해제됐어요. 다시 입장해 주세요.');}));
  offs.push(sdk.onValue(ref('.info/connected'),async s=>{
   if(token!==generation)return;const attempt=++epoch,online=s.val()===true;connected=false;open.textContent=online?'🟢 학급 연결됨':'🌐 재연결 중';if(!online)window.dispatchEvent(new Event('moon-class-change'));
   if(online){try{
    await Promise.all([0,1,2].map(stage=>sdk.onDisconnect(sdk.child(p.parent,slotKey(p.key,stage))).remove()));
    if(token===generation&&attempt===epoch&&presence===p){connected=true;window.dispatchEvent(new Event('moon-class-change'));await send();}
   }catch{if(token===generation&&attempt===epoch){connected=false;say('공유 연결을 설정하지 못했어요.');}}}
   else{remote={};for(const k of CW05.remote.keys())if(k.startsWith('net:'))CW05.remote.delete(k);}
  }));
  timer=setInterval(()=>{drawPeers();send().catch(()=>{if(token===generation){stop();render();say('연결이 끊겼어요. 다시 입장해 주세요.');}});},100);
 }
 async function enter(raw){
  const next=raw.trim().toUpperCase();if(studentProfile&&next!==studentProfile.classCode){say('배부된 계정의 학급으로만 입장할 수 있어요.');return;}if(!/^[A-F0-9]{12}$/.test(next)){say('학급 코드 12자리를 확인해 주세요.');return;}
  stop();code=next;meta=null;const token=generation;
  const s=await sdk.get(ref(base()+'/info'));if(token!==generation)return;
  if(!s.exists()){code='';render();say('해당 학급을 찾지 못했어요.');return;}
  meta=s.val();sessionStorage.setItem('moon-online-class',next);
  if(!owner()){await sdk.set(ref(base()+'/members/'+user.uid),true);if(token!==generation)return;}
  render();
  if(owner()){const role=document.querySelector('#role');role.value='teacher';role.dispatchEvent(new Event('change'));approved=true;await startPresence(token);watchTeacher(token);watchNotice(token);render();}
  else offs.push(sdk.onValue(ref(base()+'/members/'+user.uid),s=>{if(token!==generation)return;const ok=s.val()===true;if(approved&&!ok){stop();meta=null;render();say('학급 참여가 해제됐어요.');return;}approved=ok;if(ok){startPresence(token);watchNotice(token);}render();},()=>{stop();meta=null;render();}));
 }
 let noticeOff=null;
 function watchNotice(token){if(noticeOff)return;const off=sdk.onValue(ref(base()+'/notice'),s=>{if(token===generation){const n=root.querySelector('[data-notice]');if(n)n.textContent=s.val()||'아직 공지가 없어요.';}},()=>{});noticeOff=off;offs.push(()=>{off();noticeOff=null;});}
 function watchTeacher(token){offs.push(sdk.onValue(ref(base()+'/roster'),s=>{if(token===generation){teacherRoster=s.val()||{};rosterReady=true;rosterFailed=false;window.dispatchEvent(new Event('moon-roster-change'));}},()=>{if(token===generation){rosterFailed=true;window.dispatchEvent(new Event('moon-roster-change'));}}));offs.push(sdk.onValue(ref(base()+'/requests'),s=>{if(token!==generation)return;const box=root.querySelector('[data-requests]');if(!box)return;box.replaceChildren();for(const [uid,r] of Object.entries(s.val()||{})){const line=el('p',r.name,box);btn('참여 승인',async()=>{await sdk.set(ref(base()+'/members/'+uid),true);await sdk.remove(ref(base()+'/requests/'+uid));say('참여를 승인했어요.');},line);}},()=>{}));}
 function render(){
  root.replaceChildren();if(user)btn('닫기',()=>root.close());el('h2',user?'온라인 학급':'문스쿨 로그인');
  if(user)el('p','공유: 캐릭터·학급 공지·새 과제·제출물·게시판. 집·실내외 꾸미기는 같은 학급에 공유됩니다. 학생 아이디의 레벨·문코인·아이템은 더보기 → 이어하기에서 저장할 수 있어요.').className='notice';
  if(!user){
   const id=field('아이디',9);id.autocomplete='username';id.placeholder='MSCHOOL01';id.autocapitalize='characters';id.spellcheck=false;
   const password=field('비밀번호',128);password.type='password';password.autocomplete='current-password';password.placeholder='배부받은 비밀번호';
   const login=btn('학생 로그인',async()=>{const account=MoonStudentAccounts.parse(id.value);if(!account||password.value.length<6){say('배부받은 아이디와 6자리 이상 비밀번호를 확인해 주세요.');return;}const secret=password.value;password.value='';try{await sdk.signInWithEmailAndPassword(auth,account.email,secret);}catch{say('아이디 또는 비밀번호가 맞지 않거나 계정이 아직 준비되지 않았어요.');}});login.className='studentLoginButton';login.disabled=!auth;
   password.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();login.click();}});
   const teacher=el('details');el('summary','교사 로그인',teacher);const google=btn('Google 계정으로 로그인',()=>sdk.signInWithPopup(auth,new sdk.GoogleAuthProvider()),teacher);google.disabled=!auth;
   el('p','공용 기기에서는 사용 후 로그아웃해 주세요.').className='notice';return;
  }
  el('p',studentProfile?studentProfile.id+' 로그인됨':'Google 계정 로그인됨');btn('로그아웃',async()=>{stop();sessionStorage.removeItem('moon-online-class');sessionStorage.removeItem('moon-online-name');await sdk.signOut(auth);});
  if(!meta&&MoonStudentAccounts.fromEmail(user.email)){el('p','계정의 학급 연결을 확인해 주세요. 연결이 준비되지 않았다면 선생님께 알려 주세요.');return;}
  if(!meta){const n=field('학급에서 쓸 이름',16);n.value=displayName();const c=field('학급 코드',12);btn('학급 입장',async()=>{if(!n.value.trim()){say('학급에서 쓸 이름을 입력해 주세요.');return;}sessionStorage.setItem('moon-online-name',n.value.trim());await enter(c.value);});
   const detail=el('details');el('summary','교사: 새 학급 만들기',detail);const label=el('label','학급 이름',detail),name=el('input','',label);name.maxLength=30;name.setAttribute('aria-label','새 학급 이름');
   btn('새 학급 만들기',async()=>{if(!name.value.trim())return say('학급 이름을 입력해 주세요.');const bytes=crypto.getRandomValues(new Uint8Array(6));const id=Array.from(bytes,x=>x.toString(16).padStart(2,'0')).join('').toUpperCase();await sdk.set(ref(`classes/${id}/info`),{owner:user.uid,name:name.value.trim(),created:sdk.serverTimestamp()});await enter(id);},detail);return;
  }
  el('h3',meta.name);el('code',code);
  const inviteUrl=new URL(location.pathname,location.origin);inviteUrl.searchParams.set('v','0.15.1');inviteUrl.searchParams.set('join',code);
  const share=field('친구 초대 링크',240);share.value=inviteUrl.href;share.readOnly=true;
  btn('초대 링크 복사',async()=>{try{await navigator.clipboard.writeText(inviteUrl.href);say('복사했어요. 친구에게 보내 주세요.');}catch{share.select();say('위 주소를 복사해서 보내 주세요.');}});
  btn('함께 둘러보기',()=>root.close());btn('학급 나가기',()=>{stop();meta=null;code='';render();});
  if(!member()){el('p','교사 승인 후 연결됩니다.');btn('참여 요청 보내기',async()=>{await sdk.set(ref(base()+'/requests/'+user.uid),{name:displayName()});say('교사에게 참여를 요청했어요.');});return;}
  el('h3','학급 공지');el('p','공지를 불러오는 중…').dataset.notice='';
  // Reload current notice after a UI render without accumulating listeners.
  sdk.get(ref(base()+'/notice')).then(s=>{const n=root.querySelector('[data-notice]');if(n&&member())n.textContent=s.val()||'아직 공지가 없어요.';}).catch(()=>{});
  if(owner()){const n=el('textarea');n.maxLength=500;n.setAttribute('aria-label','학급 공지 내용');btn('공지 저장',()=>sdk.set(ref(base()+'/notice'),n.value.trim()));el('h3','참여 요청');el('div').dataset.requests='';const token=generation;
   sdk.get(ref(base()+'/requests')).then(s=>{if(token!==generation)return;const box=root.querySelector('[data-requests]');if(!box)return;box.replaceChildren();for(const [uid,r] of Object.entries(s.val()||{})){const line=el('p',r.name,box);btn('참여 승인',async()=>{await sdk.set(ref(base()+'/members/'+uid),true);await sdk.remove(ref(base()+'/requests/'+uid));},line);}}).catch(()=>{});
  }
 }
 open.onclick=()=>{render();root.showModal();if(!sdk)act(async()=>{await init();render();});};root.addEventListener('close',()=>{pressed.clear();});
 window.addEventListener('pagehide',()=>{if(presence)sdk.remove(sdk.child(presence.parent,liveSlot||presence.key)).catch(()=>{});});
 style.textContent+=`body.studentAuthGate #creatorOverlay{visibility:hidden!important}#onlineSchool.studentGate{width:min(420px,92vw);padding:26px;box-shadow:0 18px 60px #112e3b33}#onlineSchool.studentGate h2{font-size:22px!important;margin:0 0 22px}#onlineSchool.studentGate label{display:block;font-size:13px!important;font-weight:700;color:#355346}#onlineSchool.studentGate input{font-size:15px!important;min-height:44px;border:1px solid #bacab2;border-radius:8px;margin:7px 0 16px}#onlineSchool.studentGate .studentLoginButton{width:100%;min-height:44px!important;font-size:14px!important;background:#315d4a;color:#fff5d3;border:0;margin:4px 0 16px}#onlineSchool.studentGate summary{font-size:12px;cursor:pointer;color:#677e68}#onlineSchool.studentGate .notice{font-size:11px!important;color:#73806d}`;
 function playerSlot(){
  if(!connected||!studentProfile||!member()||!user||owner()||code!==studentProfile.classCode||actorName()!=='학생 '+studentProfile.number)return null;
  return {name:actorName(),code,uid:user.uid,key:code+'|'+user.uid};
 }
 function saveRef(key){
  if(playerSlot()?.key!==key)throw Error('학생 아이디로 다시 연결해 주세요.');
  return ref(base()+'/playerSaves/'+user.uid);
 }
 window.MoonClass={
  playerSlot,
  readPlayer:async key=>(await sdk.get(saveRef(key))).val(),
  writePlayer:async(key,revision,payload)=>{
   const target=saveRef(key);
   const result=await sdk.runTransaction(target,old=>{
    if(playerSlot()?.key!==key)return;
    return MoonPlayerSave.next(old|| (revision?{version:1,revision}:null),revision,payload,sdk.serverTimestamp());
   },{applyLocally:false});
   if(!result.committed)throw Error('다른 기기에서 저장했어요. 최신 기록을 확인해 주세요.');
   return result.snapshot.val();
  },
  claimReward:async request=>{
   if(!connected||!member()||owner()||user?.uid!==request.uid||code!==request.code)throw Error('학급 연결이 필요해요.');
   const token=generation,location=ref(base()+'/rewardClaims/'+user.uid+'/'+request.kind);
   const result=await sdk.runTransaction(location,old=>MoonRewardClaims.advance(old,request),{applyLocally:false});
   if(token!==generation||user?.uid!==request.uid||code!==request.code)throw Error('계정이 변경됐어요.');
   const receipt=result.snapshot.val();
   if(!receipt||receipt.through<request.through)throw Error('보상 기록을 다시 확인해 주세요.');
   return receipt;
  },
  session:()=>({uid:user?.uid||'',code,name:displayName(),owner:owner(),student:!!studentProfile,connected:connected&&member()}),
  tutorialDone:async()=>{if(!connected||!studentProfile)throw Error('학생 로그인 후 이용해 주세요.');const token=generation,result=await sdk.get(ref('studentAccounts/'+user.uid+'/tutorialDone'));if(token!==generation)throw Error('계정이 변경됐어요.');return result.val()===true;},
  finishTutorial:async()=>{if(!connected||!studentProfile)throw Error('학생 로그인 후 이용해 주세요.');const token=generation;await sdk.set(ref('studentAccounts/'+user.uid+'/tutorialDone'),true);if(token!==generation)throw Error('계정이 변경됐어요.');},
  watchHomes:(fn,error)=>{if(!connected||!member())throw Error('학급 연결이 필요해요.');const token=generation;const off=sdk.onValue(ref(base()+'/housing/homes'),s=>{if(token===generation)fn(s.val()||{});},error);offs.push(off);return off;},
  getHome:async()=>{if(!connected||!member())throw Error('학급 연결이 필요해요.');const token=generation,result=await sdk.get(ref(base()+'/housing/homes/'+user.uid));if(token!==generation)throw Error('학급이 변경됐어요.');return result.val();},
  saveHome:async(person,revision,operation)=>{if(!connected||!member())throw Error('학급 연결이 필요해요.');const plot=person?.homestead?.plot;if(!/^village-([0-9]|[12][0-9])$/.test(plot)||!Number.isInteger(revision)||revision<0||!/^[\w-]{1,64}$/.test(operation))throw Error('집 저장 정보를 확인해 주세요.');const changes={};changes['homes/'+user.uid]={person,name:displayName(),rev:revision+1,op:operation,at:sdk.serverTimestamp()};changes['plots/'+plot]=user.uid;await sdk.update(ref(base()+'/housing'),changes);},
  classRosterError:()=>rosterFailed,
  classRoster:()=>owner()&&rosterReady?Object.entries(teacherRoster).map(([uid,p])=>({uid,name:p.loginId||'학생 '+p.number})):null,
  roster:()=>Object.entries(remote).map(([uid,sessions])=>{const p=Object.values(sessions||{}).filter(p=>p&&Date.now()-p.at<20000).sort((a,b)=>b.at-a.at)[0];return p?{uid,name:String(p.name||'친구').replace(/^Lv\.\d+ /,'')}:null;}).filter(Boolean).concat(Object.entries(teacherRoster).map(([uid,p])=>({uid,name:p.loginId||'학생 '+p.number}))),
  open:()=>open.click(),
  watchLearningTasks:(fn,error)=>{
   if(!connected||!member())throw Error('온라인 학급 연결이 필요해요.');
   const token=generation,teacher=owner(),uid=user.uid;
   let shared=null,personal={},last='',active=true;
   function emit(){
    if(!active||token!==generation||!shared)return;
    const all={...shared,...personal};
    const visible=teacher?all:Object.fromEntries(Object.entries(all).filter(([,t])=>(t.publishAt||0)<=Date.now()));
    const key=JSON.stringify(visible);
    if(key!==last){last=key;fn(visible);}
   }
   const one=sdk.onValue(ref(base()+'/learning/tasks'),s=>{shared=s.val()||{};emit();},error);
   const two=sdk.onValue(ref(base()+'/learning/privateTasks'+(teacher?'':'/'+uid)),s=>{
    const data=s.val()||{};
    personal=teacher?Object.assign({},...Object.values(data)):data;
    emit();
   },()=>{personal={};emit();});
   const timer=setInterval(emit,30000),off=()=>{active=false;one();two();clearInterval(timer);};
   offs.push(off);return off;
  },
  watchLearningRows:(task,kind,fn,error)=>{if(!connected||!member()||!/^[\w-]+$/.test(task))throw Error('학급과 과제를 확인해 주세요.');const token=generation;const all=owner()||kind==='discussion',path=base()+'/learning/'+(kind==='discussion'?'posts':'submissions')+'/'+task+(all?'':'/'+user.uid);const off=sdk.onValue(ref(path),s=>{if(token===generation)fn(all?s.val()||{}:s.exists()?{[user.uid]:s.val()}:{});},error);offs.push(off);return off;},
  watchLearningReviews:(task,fn,error)=>{if(!connected||!member()||!/^[\w-]+$/.test(task))throw Error('학급과 과제를 확인해 주세요.');const token=generation,all=owner(),path=base()+'/learning/reviews/'+task+(all?'':'/'+user.uid);const off=sdk.onValue(ref(path),s=>{if(token===generation)fn(all?s.val()||{}:s.exists()?{[user.uid]:s.val()}:{});},error);offs.push(off);return off;},
  createLearningTask:async(def)=>{if(!connected||!owner())throw Error('학급을 만든 선생님만 게시할 수 있어요.');const title=String(def.title||'').trim(),prompt=String(def.prompt||'').trim(),due=String(def.due||'');if(!title||title.length>60||!prompt||prompt.length>2000||!['assignment','discussion'].includes(def.kind)||!/^\d{4}-\d{2}-\d{2}$/.test(due))throw Error('제목·내용·날짜를 확인해 주세요.');const targetUid=String(def.targetUid||'');if(targetUid){if(def.kind!=='assignment'||!/^[A-Za-z0-9_-]+$/.test(targetUid))throw Error('받을 학생을 다시 선택해 주세요.');const known=await sdk.get(ref(base()+'/roster/'+targetUid)),member=await sdk.get(ref(base()+'/members/'+targetUid));if(!known.exists()&&member.val()!==true)throw Error('이 학급의 학생 아이디를 선택해 주세요.');}const publishAt=Number(def.publishAt)||0;if(!Number.isFinite(publishAt)||publishAt<0||publishAt>Date.now()+366*86400000)throw Error('예약 날짜는 1년 이내로 정해 주세요.');if(targetUid&&publishAt)throw Error('개별 과제는 지금 보내기만 가능해요.');
  const folder=base()+'/learning/'+(targetUid?'privateTasks/'+targetUid:'tasks');
  const task=sdk.push(ref(folder));
  const key=targetUid?'p_'+task.key:task.key;
  await sdk.set(ref(folder+'/'+key),{title,prompt,due,kind:def.kind,created:sdk.serverTimestamp(),archived:false,...(publishAt?{publishAt}:{}),...(targetUid?{targetUid}:{})});return key;},
  submitLearningAnswer:async(task,kind,body)=>{if(!connected||!member()||owner())throw Error('학생 계정으로 접속해 주세요.');body=String(body||'').trim();if(!/^[\w-]+$/.test(task)||!['assignment','discussion'].includes(kind)||!body||body.length>3000)throw Error('내용을 1~3,000자로 적어 주세요.');const target=(await sdk.get(ref(base()+'/learning/'+(task.startsWith('p_')?'privateTasks/'+user.uid:'tasks')+'/'+task))).val();if(!target||target.kind!==kind||target.archived||(target.publishAt||0)>Date.now()||target.targetUid&&target.targetUid!==user.uid)throw Error('내게 배정된 진행 중 과제인지 확인해 주세요.');await sdk.set(ref(base()+'/learning/'+(kind==='discussion'?'posts':'submissions')+'/'+task+'/'+user.uid),{body,name:displayName(),at:sdk.serverTimestamp()});},
  reviewLearningAnswer:async(task,uid,feedback)=>{if(!connected||!owner()||!/^[\w-]+$/.test(task)||!/^[-\w]+$/.test(uid))throw Error('학급 선생님만 확인할 수 있어요.');feedback=String(feedback||'').trim();if(feedback.length>1000)throw Error('답장은 1,000자까지 적어 주세요.');await sdk.set(ref(base()+'/learning/reviews/'+task+'/'+uid),{feedback,reviewed:true,at:sdk.serverTimestamp()});},
  archiveLearningTask:async(task,uid)=>{if(!connected||!owner()||!/^[\w-]+$/.test(task))throw Error('학급 선생님만 마감할 수 있어요.');if(task.startsWith('p_')&&!/^[\w-]+$/.test(uid||''))throw Error('대상 학생을 확인해 주세요.');await sdk.update(ref(base()+'/learning/'+(task.startsWith('p_')?'privateTasks/'+uid:'tasks')+'/'+task),{archived:true});},

  watchOperationsRewards:(fn,error)=>{if(!connected||!member())throw Error('학급 로그인이 필요해요.');const token=generation,all=owner(),uid=user.uid;const off=sdk.onValue(ref(base()+'/teacherRewards'+(all?'':'/'+uid)),s=>{if(token===generation)fn(all?s.val()||{}:{[uid]:s.val()||{}});},error);offs.push(off);return off;},
  grantCoins:async(uid,amount,reason)=>{if(!connected||!owner()||!/^[-\w]+$/.test(uid)||uid===user.uid)throw Error('학생과 교사 계정을 확인해 주세요.');reason=String(reason||'').trim();if(!Number.isInteger(amount)||amount<1||amount>1000||!reason||reason.length>100)throw Error('1~1,000 MC와 지급 이유를 입력해 주세요.');const entry=sdk.push(ref(base()+'/teacherRewards/'+uid));await sdk.set(entry,{delta:amount,reason,at:sdk.serverTimestamp(),kind:'grant'});},
  reverseCoins:async(uid,id,reason)=>{if(!connected||!owner()||!/^[-\w]+$/.test(uid)||!/^[-\w]+$/.test(id))throw Error('교사 계정과 지급 기록을 확인해 주세요.');reason=String(reason||'').trim();if(!reason||reason.length>100)throw Error('취소 이유를 입력해 주세요.');const token=generation,path=base()+'/teacherRewards/'+uid;const original=(await sdk.get(ref(path+'/'+id))).val();if(token!==generation)throw Error('학급이 변경됐어요.');if(original?.kind!=='grant')throw Error('원래 지급 기록이 없어요.');await sdk.set(ref(path+'/undo-'+id),{delta:-original.delta,reason,at:sdk.serverTimestamp(),kind:'reversal',original:id});},
  watchGarden:(fn,error)=>{if(!connected||!member())throw Error('학급 로그인이 필요해요.');const token=generation;const off=sdk.onValue(ref(base()+'/garden'),s=>{if(token===generation)fn(s.val()||{});},error);offs.push(off);return off;},
  tendGarden:async(task)=>{if(!connected||!member()||owner())throw Error('학생 계정으로 참여해 주세요.');if(task&&!/^[-\w]+$/.test(task))throw Error('과제를 확인해 주세요.');const day=Math.floor((Date.now()+32400000)/86400000),id=task?'seed-'+task:'water-'+day;await sdk.set(ref(base()+'/garden/'+user.uid+'/'+id),task?{kind:'seed',task,at:sdk.serverTimestamp()}:{kind:'water',day,at:sdk.serverTimestamp()});},

  watchCommunity:(kind,fn,error)=>{if(!connected||!member()||!['letters','goals'].includes(kind))throw Error('학급 연결을 확인해 주세요.');const token=generation,all=owner(),uid=user.uid,path=base()+'/'+kind+(kind==='letters'&&!all?'/'+uid:'');const off=sdk.onValue(ref(path),s=>{if(token===generation)fn(kind==='letters'&&!all?{[uid]:s.val()||{}}:s.val()||{});},error);offs.push(off);return off;},
  sendPrivateLetter:async(body)=>{if(!connected||!member()||owner())throw Error('학생 계정으로 접속해 주세요.');body=String(body||'').trim();if(!body||body.length>2000)throw Error('편지는 1~2,000자로 작성해 주세요.');const letter=sdk.push(ref(base()+'/letters/'+user.uid));await sdk.set(sdk.ref(db,letter.toString()+'/message'),{body,at:sdk.serverTimestamp()});},
  replyPrivateLetter:async(uid,id,body)=>{if(!connected||!owner()||!/^[-\w]+$/.test(uid)||!/^[-\w]+$/.test(id))throw Error('교사 계정을 확인해 주세요.');body=String(body||'').trim();if(!body||body.length>1000)throw Error('답장은 1~1,000자로 작성해 주세요.');await sdk.set(ref(base()+'/letters/'+uid+'/'+id+'/reply'),{body,at:sdk.serverTimestamp()});},
  createClassGoal:async(title,target,reward)=>{if(!connected||!owner())throw Error('선생님만 만들 수 있어요.');title=String(title||'').trim();if(!title||title.length>60||!Number.isInteger(target)||target<1||target>10000||!Number.isInteger(reward)||reward<1||reward>1000)throw Error('목표 제목, 횟수 1~10,000, 보상 1~1,000 MC를 확인해 주세요.');await sdk.set(sdk.push(ref(base()+'/goals')),{title,target,reward,progress:0,paid:false,created:sdk.serverTimestamp()});},
  setClassGoalProgress:async(id,progress)=>{if(!connected||!owner()||!/^[-\w]+$/.test(id)||!Number.isInteger(progress)||progress<0||progress>10000)throw Error('선생님이 확인한 누적 횟수를 입력해 주세요.');await sdk.update(ref(base()+'/goals/'+id),{progress});},
  payClassGoal:async(id)=>{if(!connected||!owner()||!/^[-\w]+$/.test(id))throw Error('교사 계정을 확인해 주세요.');const token=generation,path=base(),uid=user.uid;const [goalSnap,rosterSnap]=await Promise.all([sdk.get(ref(path+'/goals/'+id)),sdk.get(ref(path+'/roster'))]);if(token!==generation)throw Error('학급이 변경됐어요.');const goal=goalSnap.val();if(!goal||goal.progress<goal.target)throw Error('아직 목표에 도달하지 않았어요.');if(goal.paid)return;const recipients=Object.keys(rosterSnap.val()||{}).filter(x=>x!==uid);if(!recipients.length)throw Error('등록된 학생이 없어요.');const changes={};for(const student of recipients)changes['teacherRewards/'+student+'/goal-'+id]={delta:goal.reward,reason:'공동목표 · '+goal.title,kind:'grant',at:sdk.serverTimestamp()};changes['goals/'+id+'/paid']=true;changes['goals/'+id+'/paidAt']=sdk.serverTimestamp();changes['goals/'+id+'/recipients']=recipients.length;try{await sdk.update(ref(path),changes);}catch(e){if(token!==generation)throw Error('학급이 변경됐어요.');const check=await sdk.get(ref(path+'/goals/'+id+'/paid'));if(check.val()!==true)throw e;}},

  watchResearch:(fn,error)=>{if(!connected||!member())throw Error('학급 로그인이 필요해요.');const token=generation;const off=sdk.onValue(ref(base()+'/research'),s=>{if(token===generation)fn(s.val()||{});},error);offs.push(off);return off;},
  createResearchTopic:async(title,prompt)=>{if(!connected||!owner())throw Error('선생님만 주제를 만들 수 있어요.');title=String(title||'').trim();prompt=String(prompt||'').trim();if(!title||title.length>80||!prompt||prompt.length>1000)throw Error('주제 80자·안내 1,000자 이내로 적어 주세요.');await sdk.set(sdk.push(ref(base()+'/research/topics')),{title,prompt,created:sdk.serverTimestamp(),closed:false});},
  closeResearchTopic:async(id,closed)=>{if(!connected||!owner()||!/^[-\w]+$/.test(id))throw Error('학급 선생님만 변경할 수 있어요.');await sdk.update(ref(base()+'/research/topics/'+id),{closed:!!closed});},
  addResearchPost:async(topic,definition)=>{if(!connected||!member()||!/^[-\w]+$/.test(topic))throw Error('학급과 주제를 확인해 주세요.');const url=MoonResearchCore.safeURL(definition.url),title=String(definition.title||'').trim(),summary=String(definition.summary||'').trim();if(!url||url.length>2048||!title||title.length>80||!summary||summary.length>1500)throw Error('https 자료 링크, 제목 80자, 알게 된 점 1,500자 이내로 입력해 주세요.');const post=sdk.push(ref(base()+'/research/posts/'+topic));await sdk.set(ref(base()+'/research/posts/'+topic+'/'+post.key+'/record'),{url,title,summary,uid:user.uid,name:displayName(),at:sdk.serverTimestamp()});},
  addResearchComment:async(topic,post,body)=>{if(!connected||!member()||![topic,post].every(id=>/^[-\w]+$/.test(id)))throw Error('학급과 자료를 확인해 주세요.');body=String(body||'').trim();if(!body||body.length>600)throw Error('질문·의견은 1~600자로 입력해 주세요.');const comment=sdk.push(ref(base()+'/research/posts/'+topic+'/'+post+'/comments'));await sdk.set(ref(base()+'/research/posts/'+topic+'/'+post+'/comments/'+comment.key+'/record'),{body,uid:user.uid,name:displayName(),at:sdk.serverTimestamp()});},
  setResearchHelpful:async(topic,post,value)=>{if(!connected||!member()||![topic,post].every(id=>/^[-\w]+$/.test(id)))throw Error('학급과 자료를 확인해 주세요.');await sdk.set(ref(base()+'/research/posts/'+topic+'/'+post+'/helpful/'+user.uid),value?true:null);},
  moderateResearch:async(topic,post,field,value,comment='')=>{if(!connected||!owner()||![topic,post].every(id=>/^[-\w]+$/.test(id))||!['hidden','reviewed'].includes(field)||comment&&!/^[-\w]+$/.test(comment))throw Error('선생님만 확인·숨김 처리할 수 있어요.');if(comment&&field!=='hidden')throw Error('의견은 숨김만 설정할 수 있어요.');await sdk.set(ref(base()+'/research/posts/'+topic+'/'+post+(comment?'/comments/'+comment:'')+'/'+field),!!value);},

  watchTower:(fn,error)=>{if(!connected||!member())throw Error('먼저 온라인 학급에 연결해 주세요.');return sdk.onValue(ref(base()+'/tower'),s=>fn(s.val()||{}),error);},
  attack:async(runId,hit)=>{if(!connected||!member())throw Error('온라인 학급 연결이 필요해요.');const snapshot=await sdk.get(ref(base()+'/tower'));const latest=snapshot.val()||{},result=MoonTowerCore.replay(latest.runs?.[runId]||{}),floor=result.floors[hit.floor-1];if(latest.config?.runId!==runId||!floor||(!floor.cleared&&hit.floor>result.active+1)||hit.round!==floor.round+(floor.done?1:0))throw Error('층 진행이 바뀌었어요. 최신 전투 화면에서 다시 공격해 주세요.');if(Date.now()-(latest.dailyAttacks?.[user.uid]?.at||0)<10000)throw Error('공격 후 10초를 기다려 주세요.');const key=sdk.push(ref(base()+'/tower/runs/'+runId+'/hits/'+user.uid)).key;if(!key)throw Error('공격 번호를 만들지 못했어요.');const changes={};changes['runs/'+runId+'/hits/'+user.uid+'/'+key]={...hit,name:displayName(),at:sdk.serverTimestamp()};changes['runs/'+runId+'/cooldowns/'+user.uid]={key,at:sdk.serverTimestamp()};changes['dailyAttacks/'+user.uid]={key,runId,at:sdk.serverTimestamp()};await sdk.update(ref(base()+'/tower'),changes);},
  startTower:async()=>{if(!owner()||!connected)throw Error('온라인 학급 운영자만 원정을 시작할 수 있어요.');const runId=sdk.push(ref(base()+'/tower/runs')).key;if(!runId)throw Error('원정 번호를 만들지 못했어요.');await sdk.set(ref(base()+'/tower/config'),{runId,at:sdk.serverTimestamp()});},
  createTitle:async(uid,definition)=>{if(!owner()||!connected)throw Error('학급 운영자만 호칭을 만들 수 있어요.');const id=sdk.push(ref(base()+'/tower/customTitles')).key;const changes={};changes['customTitles/'+id]={...definition,at:sdk.serverTimestamp()};changes['awards/'+uid+'/'+id]=true;await sdk.update(ref(base()+'/tower'),changes);},
  grantTitle:async(uid,titleId,enabled)=>{if(!owner()||!connected)throw Error('온라인 학급 운영자만 호칭을 수여할 수 있어요.');await sdk.set(ref(base()+'/tower/awards/'+uid+'/'+titleId),enabled===true);}
 };
 render();
 root.addEventListener('cancel',event=>{if(!user)event.preventDefault();});
 act(async()=>{await init();render();});
})();





