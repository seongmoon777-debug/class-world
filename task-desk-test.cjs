const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),core=require('./task-desk-core.js');
const roster=[{uid:'a',name:'A'},{uid:'b',name:'B'},{uid:'c',name:'C'}];
assert.deepEqual(core.students(roster,{}, {b:{},c:{}},{c:{reviewed:true}}).map(r=>r.status),['미제출','확인 필요','확인 완료']);
assert.deepEqual(core.students(roster,{targetUid:'b'},{},{ }).map(r=>r.uid),['b']);
assert.equal(core.students([],{targetUid:'missing'})[0].status,'미제출');
assert.equal(core.students([],{}, {former:{name:'Former'}})[0].name,'Former');
const tasks={all:{kind:'assignment',title:'All',created:1},mine:{kind:'assignment',targetUid:'a',created:2},other:{kind:'assignment',targetUid:'b',created:3},closed:{kind:'assignment',archived:true,created:4},board:{kind:'discussion',created:5}};
const mail=core.letters(tasks,{closed:{reviews:{a:{feedback:'Good',at:10},b:{at:20}}}},'a');
assert.deepEqual(mail.map(m=>m.key),['reply:closed:10','task:mine:2','task:all:1']);
// Exercise the async view while its close button has focus; it must leave loading.
class El{constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.textContent='';this.open=false;}append(e){this.children.push(e);}replaceChildren(){this.children=[];}setAttribute(){}addEventListener(){}showModal(){this.open=true;}close(){this.open=false;}contains(e){return this.children.includes(e);}}
const body=new El(),head=new El(),top=new El(),doc={body,head,activeElement:null,createElement:t=>new El(t),querySelector:()=>top};
let session={connected:true,code:'CLASS',uid:'teacher',owner:true},taskCB,rowsCB,reviewCB,unsub=0;const listeners={};
const env={document:doc,location:{search:''},URLSearchParams,Date,setTimeout,localStorage:{getItem:()=>null,setItem(){}},MoonTaskDeskCore:core,MoonClass:{session:()=>session,classRoster:()=>roster,classRosterError:()=>false,watchLearningTasks:f=>(taskCB=f,()=>unsub++),watchLearningRows:(id,kind,f)=>(rowsCB=f,()=>unsub++),watchLearningReviews:(id,f)=>(reviewCB=f,()=>unsub++)},MoonClassroomHub:{openTask:()=>true},cw09El:(tag,cl,text,parent)=>{const e=new El(tag);e.textContent=text;parent?.append(e);return e;},cw09Button:(parent,text,fn)=>{const e=new El('button');e.textContent=text;e.onclick=fn;parent.append(e);return e;},cw09Field:(parent,label,tag)=>{const e=new El(tag);parent.append(e);return e;},addEventListener:(name,fn)=>listeners[name]=fn};env.window=env;
vm.runInNewContext(fs.readFileSync(__dirname+'/task-desk.js','utf8'),env);
env.MoonTaskDesk.open();const dialog=body.children[0];doc.activeElement=dialog.children[0];taskCB({t:{kind:'assignment',title:'Task',created:1}});rowsCB({b:{},c:{}});reviewCB({c:{reviewed:true}});
const text=e=>[e.textContent,...e.children.map(text)].join(' ');
assert.match(text(dialog),/미제출 1명.*확인 필요 1명.*확인 완료 1명/);
const oldRows=rowsCB;session={connected:false};listeners['moon-class-change']();oldRows({a:{}});assert.match(text(dialog),/학급에 로그인/);assert.equal(unsub,3);
for(const f of ['online-school.js','animal-friends.js','classroom-hub.js','task-desk.js','task-desk-core.js'])new vm.Script(fs.readFileSync(__dirname+'/'+f,'utf8'));
const rule=JSON.parse(fs.readFileSync(__dirname+'/database.rules.json')).rules.classes.$class.presence.$uid.$session.companion['.validate'];
const valid=v=>Function('newData','return '+rule)({isString:()=>typeof v==='string',val:()=>typeof v==='string'?{valueOf:()=>v,matches:r=>r.test(v)}:v});
for(let i=1;i<=30;i++)assert(valid('friend-'+String(i).padStart(2,'0')));
for(const v of ['friend-00','friend-31','x',42])assert(!valid(v));
console.log('PASS: submission statuses, targeted assignments, legacy students, own replies, archived tasks, async rendering, logout cleanup, stale callback isolation, companion bounds, syntax.');
