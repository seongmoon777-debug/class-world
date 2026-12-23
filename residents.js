/* Residents use existing actions, including their original access checks. */
(()=>{
 'use strict';
 if(new URLSearchParams(location.search).has('visit'))return;
 const stage=document.querySelector('#stage'),dialog=document.createElement('dialog');
 dialog.id='residentTalk';dialog.setAttribute('aria-labelledby','residentName');document.body.append(dialog);
 const actions={
  today:()=>{MoonToday.open();schoolPanelOpen(true)},
  books:()=>doorApproach('library'),lab:()=>doorApproach('lab'),gym:()=>doorApproach('gym'),
  garden:()=>MoonGarden.open(),board:()=>MoonResearch.open(),shop:()=>MoonMarket.open(),
  fish:()=>MoonIdle.open(),home:()=>homeVisitMine(),pet:()=>MoonAnimals.open()
 };
 function make(parent,tag,text=''){
  const el=document.createElement(tag);el.textContent=text;parent.append(el);return el
 }
 function portrait(parent,r){
  const image=MoonFairies.art(r.id).image.cloneNode();image.className='fairyPortrait';parent.append(image);return image
 }
 function talk(r){
  if(currentMap!=='plaza'||document.querySelector('dialog[open],#creatorOverlay.open'))return;
  pressed.clear();dialog.replaceChildren();
  const close=make(dialog,'button','닫기 ×');close.className='residentClose';close.onclick=()=>dialog.close();
  portrait(dialog,r);make(dialog,'small',MoonFairies.art(r.id).title+' 요정 · '+r.role);make(dialog,'h2',r.name).id='residentName';
  let i=active===r?line:0;
  const words=make(dialog,'p',r.lines[i]);words.setAttribute('aria-live','polite');
  make(dialog,'button','더 듣기').onclick=()=>{i=(i+1)%r.lines.length;words.textContent=r.lines[i]};
  const b=make(dialog,'button',r.action);b.className='residentAction';
  b.onclick=()=>{dialog.close();if(currentMap==='plaza')actions[r.id]()};
  dialog.showModal()
 }
 const people=VillageResidents.map(r=>{
  const b=make(stage,'button');b.type='button';b.className='resident';b.hidden=true;b.dataset.person=r.id;
  b.setAttribute('aria-label',r.role+' '+r.name+'와 대화');b.onclick=()=>talk(r);
  portrait(b,r);const label=make(b,'b',r.name),bubble=make(b,'span');bubble.hidden=true;
  return {r,b,label,bubble}
 });
 let active=null,since=0,line=0;
 function closest(){
  if(currentMap!=='plaza'||nearby()||PlazaGuide.near()||PlazaGuide.atTower())return null;
  let best=2.05,result=null;
  for(const r of VillageResidents){
   const d=Math.hypot(player.x-r.x,player.y-r.y);
   if(d<best){best=d;result=r}
  }
  return result
 }
 const base=worldBase;
 worldBase=function(){
  base();
  const now=performance.now(),next=closest();
  if(active!==next){since=now;active=next}
  if(active)line=Math.floor((now-since)/5000)%active.lines.length;
  const m=ctx.getTransform(),z=m.a/scale,h=Math.round(Math.min(84,Math.max(56,89*z)));
  for(const {r,b,label,bubble} of people){
   const x=Math.round((m.e+(r.x+.5)*TILE*m.a)/scale),y=Math.round((m.f+(r.y+.7)*TILE*m.d)/scale);
   const hidden=currentMap!=='plaza'||x<20||x>width-20||y<36||y>height-20;
   if(b.hidden!==hidden)b.hidden=hidden;
   if(hidden)continue;
   const align={today:-55,books:55,lab:-40,garden:-80,board:78,shop:60,gym:-55,home:50}[r.id]||0;
   const pos=x+','+y+','+h+','+width;
   if(b.dataset.pos!==pos){
    b.dataset.pos=pos;b.style.height=h+'px';
    b.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-100%)';
    bubble.style.left=(23+Math.min(Math.max(align,116-x),width-116-x))+'px'
   }
   const show=active===r&&y>h+62;
   if(bubble.hidden===show)bubble.hidden=!show;
   if(show&&bubble.textContent!==r.lines[line])bubble.textContent=r.lines[line];
   const caption=r.name+(active===r?' · E':'');
   if(label.textContent!==caption)label.textContent=caption
  }
 };
 const previous=interact;
 interact=function(){
  if(dialog.open)return;
  const r=closest();
  if(r&&!document.querySelector('dialog[open],#creatorOverlay.open'))return talk(r);
  return previous()
 };
 for(const id of ['role','studentChoice'])$('#'+id)?.addEventListener('change',()=>dialog.close());
 window.MoonResidents={prompt:()=>active&&currentMap==='plaza'?active.name+' 대화 E':''}
})();
