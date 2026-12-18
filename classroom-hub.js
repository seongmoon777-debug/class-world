/* One assignment hub: authenticated shared tasks plus explicitly local legacy records. */
(()=>{'use strict';if(new URLSearchParams(location.search).has('visit'))return;
let sharedUnavailable=false;
const answers=new Map();
let movie=null;
function playLesson(src,link){
 movie?.close();
 const dialog=cw09El('dialog','lessonMovie','',document.body);
 movie=dialog;dialog.setAttribute('aria-label','과제 영상');
 dialog.onclose=()=>{dialog.remove();if(movie===dialog)movie=null;};
 button(dialog,'영상 닫기',()=>dialog.close());
 const frame=cw09El('iframe','','',dialog);
 frame.title='과제 유튜브 영상';frame.allowFullscreen=true;
 frame.referrerPolicy='strict-origin';frame.src=src;
 cw09El('small','','재생이 안 되면 유튜브에서 열어 보세요.',dialog);
 dialog.append(link.cloneNode(true));dialog.showModal();
}
function resources(box,text,preview=false){
 const {items,extra,rejected}=window.MoonResources?.parse(text)||{items:[]};
 if(!items.length&&!preview)return;
 const group=cw09El('div','taskResources','',box);
 if(items.length){
  cw09El('strong','',preview?'학생 화면 미리보기':'과제 자료 · 새 탭으로 열기',group);
  items.forEach(({href,host,video},i)=>{
   const link=cw09El('a','taskResource','',group);
   link.href=href;link.target='_blank';link.rel='noopener noreferrer';link.referrerPolicy='no-referrer';
   link.title=href;
   cw09El('span','',(i+1)+'. '+(video?'▶ 유튜브 열기':'자료 열기')+' ↗',link);
   cw09El('small','',host,link);
   const src=video&&window.MoonResources.embed?.(href);
   if(src)button(group,(i+1)+'. 여기서 영상 보기',()=>playLesson(src,link));
  });
 }
 if(preview){
  if(!items.length&&!rejected)cw09El('small','','https:// 주소를 한 줄에 하나씩 넣으면 자료 버튼이 생겨요. 최대 5개',group);
  if(rejected)cw09El('small','','주소 '+rejected+'개를 확인하세요. 올바른 https:// 주소만 버튼으로 표시돼요.',group);
  if(extra)cw09El('small','','처음 5개만 버튼으로 표시돼요. 나머지 '+extra+'개는 본문에 남아요.',group);
 }
}
let tab='tasks',selected='',tasks={},rows={},reviews={},status='',taskOff=null,rowOff=null,reviewOff=null,connection='',generation=0,busy=false;
const sess=()=>MoonClass.session(),owner=()=>sess().connected&&sess().owner;
const button=(parent,text,fn)=>cw09Button(parent,text,fn,'hubButton');
function stopRows(){rowOff?.();reviewOff?.();rowOff=reviewOff=null;rows={};reviews={};}
function meta(){dailyTab.textContent='오늘의 과제';cw09Tab.hidden=true;cw06ClassTab.hidden=true;cw09StageBtn.textContent='오늘의 과제';$('.sideTitle strong').textContent='우리 반 과제';}
function open(next='tasks'){tab=next;switchTab('dailyWelcome');render();schoolPanelOpen(true);}
async function act(fn){if(busy)return;busy=true;try{await fn();status='저장했어요.';}catch(e){status=String(e.code||'').toLowerCase().includes('permission')?'저장되지 않았어요. 과제 공유 설정·계정 권한 또는 제출 상태를 확인해 주세요.':e.message||'저장하지 못했어요.';}finally{busy=false;render();}}
function choose(id){selected=id;stopRows();const task=tasks[id];if(!task)return render();const token=generation;try{rowOff=MoonClass.watchLearningRows(id,task.kind,data=>{if(token!==generation||selected!==id)return;rows=data;renderUnlessEditing();},failed);reviewOff=MoonClass.watchLearningReviews(id,data=>{if(token!==generation||selected!==id)return;reviews=data;renderUnlessEditing();},failed);}catch(e){failed(e);}render();}
function failed(){sharedUnavailable=true;renderUnlessEditing();}
function renderUnlessEditing(){if(!dailyCard.contains(document.activeElement)||!['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName))render();}
function connect(){const s=sess(),key=s.connected?s.code+'|'+s.uid+'|'+s.owner:'';if(key===connection)return;movie?.close();connection=key;answers.clear();sharedUnavailable=false;draft={title:'',prompt:'',due:'',targetUid:'',publishAt:''};generation++;taskOff?.();taskOff=null;stopRows();tasks={};selected='';status='';if(!key)return render();const token=generation;try{taskOff=MoonClass.watchLearningTasks(data=>{if(token!==generation)return;tasks=data;sharedUnavailable=false;if(selected&&!tasks[selected]){selected='';stopRows();}renderUnlessEditing();},failed);}catch(e){failed(e);}render();}
function oldMakeForm(parent){const d=cw09El('details','hubCard','',parent);cw09El('summary','','＋ 과제·의견 주제 만들기',d);const title=cw09Field(d,'제목','input','',60),prompt=cw09Field(d,'안내 내용','textarea','',2000),kind=cw09Field(d,'공개 범위','select');for(const [v,t]of [['assignment','개인 과제 · 제출물은 선생님만 확인'],['discussion','의견 게시판 · 같은 학급에 공개']]){const o=cw09El('option','',t,kind);o.value=v;}const due=cw09Field(d,'과제 날짜','input',schoolToday());due.type='date';button(d,'게시하기',()=>act(async()=>{const id=await MoonClass.createLearningTask({title:title.value,prompt:prompt.value,kind:kind.value,due:due.value});tab=kind.value==='discussion'?'board':'tasks';selected='';status='게시했어요.';}));}
let draft={title:'',prompt:'',due:'',targetUid:'',publishAt:''};
function makeForm(parent){
 const box=cw09El('section','hubCard hubCompose','',parent);cw09El('h3','','학생별 과제 보내기',box);
 cw09El('p','hubHint','① 받을 학생 → ② 과제 내용 → ③ 날짜를 정해 보내세요.',box);
 const target=cw09Field(box,'① 받을 학생 아이디','select');
 const all=cw09El('option','','우리 반 전체',target);all.value='';
 const seen=new Set();for(const p of MoonClass.roster()){if(!p.uid||p.uid===sess().uid||seen.has(p.uid))continue;seen.add(p.uid);const o=cw09El('option','',p.name,target);o.value=p.uid;}
 if(draft.targetUid&&!seen.has(draft.targetUid)){const o=cw09El('option','','이전에 선택한 학생 · 목록 확인 필요',target);o.value=draft.targetUid;}
 target.value=draft.targetUid;target.onchange=()=>{draft.targetUid=target.value;};
 const title=cw09Field(box,'② 과제 제목','input',draft.title,60),prompt=cw09Field(box,'학생에게 할 일','textarea',draft.prompt,2000),due=cw09Field(box,'③ 과제 날짜','input',draft.due||schoolToday());due.type='date';
 const preview=cw09El('div','','',box);
 prompt.after(preview);
 function refreshPreview(){preview.replaceChildren();resources(preview,prompt.value,true);}
 refreshPreview();
 const release=cw09Field(box,'예약 공개 시각 · 비워 두면 바로 공개','input',draft.publishAt||'');release.type='datetime-local';
 function syncAudience(){
  draft.targetUid=target.value;release.disabled=!!target.value;
  if(release.disabled){release.value='';draft.publishAt='';}
  release.title=release.disabled?'개별 과제는 즉시 발송만 가능해요.':'';
 }
 target.onchange=syncAudience;syncAudience();release.oninput=()=>draft.publishAt=release.value;cw09El('p','hubHint','예약은 이 기기의 시간대를 기준으로 학생 화면에 표시됩니다.',box);title.oninput=()=>draft.title=title.value;prompt.oninput=()=>{draft.prompt=prompt.value;refreshPreview();};due.oninput=()=>draft.due=due.value;
 cw09El('p','hubHint','새 개별 과제는 선생님과 지정 학생만 볼 수 있어요. 전체 과제는 예약 중에도 학급 공유 자료예요.',box);
 const send=button(box,'과제 보내기',()=>act(async()=>{await MoonClass.createLearningTask({title:title.value,prompt:prompt.value,kind:'assignment',due:due.value,targetUid:target.value,publishAt:release.value?new Date(release.value).getTime():0});draft={title:'',prompt:'',due:'',targetUid:'',publishAt:''};tab='tasks';selected='';}));send.disabled=busy||!owner();if(!owner()){cw09El('p','hubHint',sess().connected?'현재 학급에서는 참여자로 연결되어 있어요. 학급 운영자 계정으로 로그인해 주세요.':'학급 연결 후 과제를 보낼 수 있어요.',box);button(box,'교사 계정·학급 확인',()=>MoonClass.open());}
}

function recordCard(parent,uid,r,t){const card=cw09El('article','hubPost','',parent);cw09El('strong','',r.name||'학생',card);cw09El('small','',new Date(r.at).toLocaleString('ko-KR'),card);cw09El('p','schoolAnswer',r.body,card);const review=reviews[uid];if(review){cw09El('p','hubReview','✓ 선생님 확인'+(review.feedback?' · '+review.feedback:''),card);}if(owner()){const reply=cw09Field(card,'답장 · '+(r.name||'학생'),'textarea',review?.feedback||'',1000);button(card,review?'답장 수정':'확인·답장 저장',()=>act(()=>MoonClass.reviewLearningAnswer(selected,uid,reply.value)));}}
function detail(parent,t){const box=cw09El('section','hubCard','',parent);cw09El('h3','',t.title,box);if((t.publishAt||0)>Date.now())cw09El('p','hubHint','예약 공개 · '+new Date(t.publishAt).toLocaleString('ko-KR'),box);if(owner())button(box,'이 과제 복사',()=>MoonClassroomHub.copyTask(selected));if(t.targetUid)cw09El('small','',selected.startsWith('p_')?'🔒 지정 학생 전용':'이전 과제 · 학급 공유 안내문',box);cw09El('p','schoolAnswer',t.prompt,box);if(t.kind==='assignment')resources(box,t.prompt);cw09El('p','hubHint',t.kind==='discussion'?'쓴 의견은 같은 학급 친구들에게 보여요.':'제출물과 선생님 답장은 본인과 선생님만 볼 수 있어요.',box);const mine=rows[sess().uid];if(!owner()&&!mine&&!t.archived){const taskId=selected,session=generation;const body=cw09Field(box,t.kind==='discussion'?'내 의견':'과제 답변','textarea',answers.get(taskId)||'',3000);body.oninput=()=>{if(session===generation)answers.set(taskId,body.value);};button(box,t.kind==='discussion'?'의견 올리기':'과제 제출',()=>act(async()=>{await MoonClass.submitLearningAnswer(taskId,t.kind,body.value);if(session===generation)answers.delete(taskId);}));}if(mine)cw09El('p','hubHint','✓ 제출 완료 · 한 주제에 한 번 제출해요.',box);if(t.archived)cw09El('p','hubHint','마감된 과제예요. 제출 기록은 계속 볼 수 있어요.',box);if(owner()&&!t.archived)button(box,'이 과제 마감',()=>act(()=>MoonClass.archiveLearningTask(selected,t.targetUid)));
const entries=Object.entries(rows).sort((a,b)=>(a[1].at||0)-(b[1].at||0));if(owner())cw09El('p','hubHint','제출 '+entries.length+'명 · 확인 '+entries.filter(([uid])=>reviews[uid]?.reviewed).length+'명',box);if(!entries.length)cw09El('p','hubHint','아직 올라온 글이 없어요.',box);const grid=cw09El('div',t.kind==='discussion'?'hubBoard':'hubRecords','',box);for(const [uid,r]of entries)recordCard(grid,uid,r,t);}
function legacy(parent){const fold=cw09El('details','hubCard','',parent);cw09El('summary','','과제 제출 기록',fold);cw09El('p','hubHint','이전 기록은 보존되어 있어요. 아래 자료는 다른 기기로 자동 공유되지 않습니다.',fold);if($('#role').value==='teacher'){schoolTeacherForm(fold);for(const a of cw09Data.items){const d=cw09El('details','hubLegacy','',fold);cw09El('summary','',a.title,d);for(const [key,people]of Object.entries(cw09Data.submissions)){if(key!==a.id&&!key.startsWith(a.id+'@'))continue;for(const [name,r]of Object.entries(people)){const c=cw09El('article','hubPost','',d);cw09El('strong','',name+' · '+new Date(r.at).toLocaleDateString('ko-KR'),c);cw09El('p','schoolAnswer',r.answer,c);const reply=cw09Field(c,'기존 과제 답장 · '+name,'textarea',r.feedback||'',300);button(c,r.reviewed?'답장 수정':'확인·답장 저장',()=>{if($('#role').value!=='teacher')return;cw09Data=cw09Load();const row=cw09Data.submissions[key]?.[name];if(row){row.reviewed=true;row.feedback=reply.value.trim();row.feedbackAt=Date.now();cw09Save();render();}});}}}return;}for(const a of cw09Data.items){const d=cw09El('details','hubLegacy','',fold);cw09El('summary','',a.title,d);cw09FormFor(a,d);}}
function render(){if(!dailyCard)return;meta();dailyCard.replaceChildren();window.MoonVillageLife?.renderTasks(dailyCard);cw09El('h2','','오늘의 과제',dailyCard);cw09El('p','todayDate',schoolToday()+' · 과제 제시 → 제출 → 선생님 확인',dailyCard);const nav=cw09El('nav','todayNav hubNav','',dailyCard);for(const [id,label]of [...((owner()||$('#role').value==='teacher')?[['assign','✉ 과제 보내기']]:[]),['tasks','과제'],['records',owner()?'제출 확인':'내 제출'],['board','우리 반 게시판']]){const b=button(nav,label,()=>{tab=id;selected='';stopRows();render();});b.classList.toggle('selected',tab===id);}if(owner()&&window.MoonOperations)button(dailyCard,'🛠 교사 운영함',()=>MoonOperations.open());else if(owner()&&window.MoonTaskDesk)button(dailyCard,'📋 학생별 제출 현황',()=>MoonTaskDesk.open());button(dailyCard,'마을로 돌아가기',()=>schoolPanelOpen(false));if(status)cw09El('p','hubStatus',status,dailyCard).setAttribute('role','status');
if(!sess().connected){cw09El('p','hubHint','같은 학급에 로그인하면 과제와 게시판을 함께 볼 수 있어요.',dailyCard);button(dailyCard,'학급 로그인',()=>MoonClass.open());}else{if((owner()||$('#role').value==='teacher')&&tab==='assign'){makeForm(dailyCard);return;}if(owner()&&tab==='board')oldMakeForm(dailyCard);const list=Object.entries(tasks).filter(([,t])=>owner()||!t.targetUid||t.targetUid===sess().uid).filter(([,t])=>tab==='board'?t.kind==='discussion':tab==='records'?true:t.kind==='assignment'&&!t.archived).sort((a,b)=>String(b[1].due).localeCompare(String(a[1].due))||(b[1].created||0)-(a[1].created||0));if(!list.length&&!sharedUnavailable)cw09El('p','hubHint',tab==='board'?'선생님이 의견 주제를 열면 여기에 글을 남길 수 있어요.':'아직 게시된 과제가 없어요.',dailyCard);for(const [id,t]of list){const row=cw09El('article','todayTask','',dailyCard),copy=cw09El('div','','',row);cw09El('strong','',t.title,copy);const count=t.kind==='assignment'&&window.MoonResources?.parse(t.prompt).items.length;if(count)cw09El('small','','자료 '+count+'개',copy);cw09El('small','',t.due+' · '+(t.targetUid?(MoonClass.roster().find(p=>p.uid===t.targetUid)?.name||'지정 학생')+' · ':'우리 반 전체 · ')+(t.kind==='discussion'?'공개 의견':'개인 과제')+(t.archived?' · 마감':''),copy);button(row,selected===id?'열려 있음':tab==='records'?'제출 보기':'열기',()=>choose(id));if(selected===id)detail(dailyCard,t);}}
legacy(dailyCard);if(sharedUnavailable){const info=cw09El('details','hubShareInfo','',dailyCard);cw09El('summary','','공유 상태',info);cw09El('p','hubHint','공유 과제는 현재 확인할 수 없어요. 이 기기에 저장된 과제 제출 기록은 계속 볼 수 있습니다.',info);}const extra=cw09El('details','hubCard','',dailyCard);cw09El('summary','','출석·독서·탐구 활동',extra);cw09El('p','hubHint','기존 활동과 모험 해금 기록은 그대로 유지돼요.',extra);const attended=campusPerson().attendance?.[schoolToday()];if(!attended&&$('#role').value==='student')button(extra,'출석하기 · 5 MC',async()=>{const r=await campusAttendance('😐 보통이에요','');status=r?.error||r?.message||'출석했어요.';render();});else if(attended)cw09El('p','hubHint','✓ 오늘 출석 완료',extra);button(extra,'독서 활동 입구',()=>{goMap('library');schoolPanelOpen(false);});button(extra,'탐구 문제',()=>{if(currentMap==='lab')MoonKnowledgeDungeon.open();else{goMap('lab');schoolPanelOpen(false);}});}
const localRender=cw09Render,legacyOpen=MoonToday.open,oldSwitch=switchTab;
switchTab=function(id){if(['classroom','activities','dailyWelcome'].includes(id)){const r=oldSwitch('dailyWelcome');render();return r;}return oldSwitch(id);};
cw06RenderClassroomPanel=function(){if(targetTab==='classroom')open();};
cw09Render=function(){if(targetTab==='dailyWelcome')render();else localRender();};
dailyRender=render;MoonToday.open=()=>open();MoonToday.render=render;
dailyTab.onclick=()=>open();cw09StageBtn.onclick=()=>open();cw09Tab.onclick=()=>open();cw06ClassTab.onclick=()=>open();
const oldRefresh=MoonLearning.refresh;MoonLearning.refresh=function(...args){const r=oldRefresh(...args);if(targetTab==='dailyWelcome')render();return r;};
const oldStageRefresh=cw09RefreshStage;cw09RefreshStage=function(...args){const r=oldStageRefresh(...args);meta();return r;};
window.addEventListener('moon-class-change',connect);window.addEventListener('moon-roster-change',renderUnlessEditing);for(const id of ['role','studentChoice'])$('#'+id).addEventListener('change',()=>{render();});
const style=cw09El('style');style.textContent='.hubNav{grid-template-columns:repeat(auto-fit,minmax(90px,1fr))}.hubCard{border:1px solid #cbd4ba;border-radius:12px;padding:13px;margin:12px 0;background:#fffdf3}.hubCard summary{cursor:pointer;font-weight:bold}.hubHint,.hubStatus{font-size:13px;line-height:1.6;color:#4e6553}.hubButton{padding:9px 12px;min-height:40px;border:1px solid #98ad8a;background:#eff3e4;color:#36553e;border-radius:9px;margin:4px 4px 4px 0}.hubCard textarea,.hubCard input,.hubCard select{box-sizing:border-box;width:100%;margin:7px 0 12px;min-height:40px}.hubCard textarea{min-height:110px}.hubBoard{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px}.hubPost{background:#fff2c8;border:1px solid #decf9f;border-radius:10px;padding:14px;margin:8px 0;overflow-wrap:anywhere}.hubPost small{display:block;color:#6c7058;font-size:11px;margin-top:5px}.hubPost:nth-child(3n+2){background:#e7f0dc}.hubPost:nth-child(3n){background:#f4e4db}.hubReview{font-size:13px;color:#365b3d}.hubLegacy{margin:10px 0}.hubCard .cw09Form{margin:10px 0!important}';document.head.append(style);
style.textContent+=`
.lessonMovie{width:min(680px,92vw);box-sizing:border-box;border:0;border-radius:16px;padding:14px;background:#fffef7;color:#224535}
.lessonMovie::backdrop{background:#112c32b0}
.lessonMovie iframe{display:block;border:0;width:100%;aspect-ratio:16/9;min-height:200px;margin:10px 0;background:#111}
.lessonMovie small{display:block;margin-bottom:8px}
.taskResources{display:grid;gap:6px;margin:8px 0 12px;font-size:13px;overflow-wrap:anywhere}
.taskResources small{font-size:12px;line-height:1.55;color:#415756}
.taskResource{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 10px;padding:10px 12px;border-radius:10px;background:#edf7f1;border:1px solid #9ccab8;color:#134d40;font-weight:700;text-decoration:none;min-height:44px;box-sizing:border-box}
.taskResource:hover,.taskResource:focus-visible{background:#d8f1e3;outline:2px solid #26735b}
.hubCard .schoolAnswer{overflow-wrap:anywhere;white-space:pre-wrap}
`;
window.MoonClassroomHub={open,render,connect,copyTask:id=>{const t=tasks[id];if(!owner()||!t)return false;draft={title:t.title,prompt:t.prompt,due:schoolToday(),targetUid:t.targetUid||'',publishAt:''};selected='';stopRows();open('assign');return true;},openTask:id=>{if(!tasks[id])return false;open(tasks[id].archived?'records':'tasks');choose(id);return true;}};connect();open();
})();


