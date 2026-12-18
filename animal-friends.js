/* Original canvas animal designs. All collection records are additive and local. */
(()=>{'use strict';const core=MoonAnimalCore;let selected=core.catalog[0].id,follow=null,lastMap='',lastActor='',lastTime=0;
const profile=()=>campusPerson().animalFriends||{owned:{},days:{}};
const identity=()=>actorName();
const caught=slot=>!!profile().days?.[String(core.dayNumber())]?.[slot];
function paint(g,item,x,y,size=32,stage=0){g.save();g.translate(x,y);g.scale(size/32,size/32);g.lineWidth=1.2;g.strokeStyle='#38493f';const oval=(x,y,rx,ry,color)=>{g.fillStyle=color;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill();};const tri=(x,y)=>{g.fillStyle=item.color;g.beginPath();g.moveTo(x-5,y+7);g.lineTo(x,y-5);g.lineTo(x+5,y+7);g.closePath();g.fill();g.stroke();};oval(0,12,12,3,'#213a422a');if(stage===2){
 for(const sign of [-1,1]){
  g.save();g.scale(sign,1);g.fillStyle='#fff7c1';g.strokeStyle='#b07837';g.beginPath();g.moveTo(7,10);g.quadraticCurveTo(20,10,20,-5);g.quadraticCurveTo(11,-4,7,6);g.fill();g.stroke();g.restore();
 }
}
oval(0,5,10,9,item.color);oval(-5,12,3,2,'#556d5a');oval(5,12,3,2,'#556d5a');
 if(item.ears==='long'){oval(-6,-12,3,9,item.color);oval(6,-12,3,9,item.color);}else if(item.ears==='point'){tri(-8,-10);tri(8,-10);}else if(item.ears==='flop'){oval(-11,-2,4,8,item.color);oval(11,-2,4,8,item.color);}else if(item.ears==='antler'){g.strokeStyle='#98714b';for(const s of [-1,1]){g.beginPath();g.moveTo(s*7,-7);g.lineTo(s*10,-19);g.moveTo(s*9,-15);g.lineTo(s*14,-18);g.stroke();}}else if(item.ears==='spike'){for(let i=-1;i<=1;i++)tri(i*8,-11);}else if(item.ears==='crest'){oval(0,-14,3,7,'#d58a63');}else if(item.ears!=='small'){oval(-10,-8,5,5,item.color);oval(10,-8,5,5,item.color);}
 oval(0,-3,12,11,item.color);oval(0,6,6,5,'#fff0dc');if(item.pattern===0)oval(0,-9,3,3,'#fff0dc');if(item.pattern===1){oval(-7,-3,4,4,'#6c625844');oval(7,-3,4,4,'#6c625844');}if(item.pattern===2){g.strokeStyle='#597956';g.beginPath();g.moveTo(-3,-12);g.lineTo(3,-8);g.stroke();}if(item.pattern===3){oval(-9,2,2,1,'#e58f88');oval(9,2,2,1,'#e58f88');}if(item.pattern===4)oval(0,-10,5,2,'#fff4cf');
 oval(-4,-3,1.5,2,'#263b35');oval(4,-3,1.5,2,'#263b35');oval(0,1,1.6,1,'#835c51');g.strokeStyle='#835c51';g.beginPath();g.arc(0,2,2,0,Math.PI);g.stroke();if(stage){
 const accent=['#ce574b','#367f9d','#39865c'][item.food];
 oval(0,7,8,2.2,accent);oval(5,9,2.5,4,accent);oval(0,8,2,2,'#ffe092');
 if(stage===1){oval(-3,-15,4,2.4,'#377749');oval(2,-17,3.5,2.5,'#8ac644');}
 else{g.fillStyle='#ffd565';g.strokeStyle='#98652d';g.beginPath();g.moveTo(-6,-12);g.lineTo(-8,-19);g.lineTo(-3,-16);g.lineTo(0,-22);g.lineTo(3,-16);g.lineTo(8,-19);g.lineTo(6,-12);g.closePath();g.fill();g.stroke();oval(0,-15,1.7,1.7,accent);}
}
if(item.rarity==='전설'){g.fillStyle='#b58a28';g.font='12px sans-serif';g.fillText('✦',9,-13);}g.restore();}
function portrait(item,size=44,stage=0){const c=document.createElement('canvas');c.width=size*2;c.height=size*2;c.style.width=size+'px';c.style.height=size+'px';c.setAttribute('aria-hidden','true');paint(c.getContext('2d'),item,size,size*1.14,size*1.3,stage);return c;}
const album=document.createElement('dialog');album.className='animalAlbum';album.setAttribute('aria-label','동물 친구 도감');document.body.append(album);
const meet=document.createElement('dialog');meet.className='animalAlbum animalMeet';meet.setAttribute('aria-label','동물 친구 만나기');document.body.append(meet);
function notice(parent,text){return cw09El('p','',text,parent);}
function equip(id){const r=campusTransaction(p=>{if(id&&!p.animalFriends?.owned?.[id])return {error:'아직 만나지 못한 친구예요.'};p.animalFriends||={owned:{},days:{}};p.animalFriends.active=id;return {};});if(r.error)doorMessage(r.error);follow=null;render();}
function starter(id){const r=campusTransaction(p=>{p.animalFriends||={owned:{},days:{}};if(Object.keys(p.animalFriends.owned||{}).length)return {error:'첫 친구는 이미 만났어요.'};if(!core.catalog.slice(0,3).some(i=>i.id===id))return {error:'첫 친구를 다시 골라 주세요.'};p.animalFriends.owned={[id]:{metAt:Date.now()}};p.animalFriends.active=id;return {message:'첫 동물 친구가 생겼어요!'};});if(!r.error)selected=id;doorMessage(r.error||r.message);render(r.error||r.message);}
function care(detail,item,feedback){
 const actor=identity(),p=campusPerson(),g=core.growth(p.animalFriends,item.id),[crop,name]=core.treats[item.food];
 const head=cw09El('div','petHead','',detail);
 head.append(portrait(item,74,g.stage));
 const body=cw09El('div','','',head);
 cw09El('h3','',g.title+' '+item.name+' · '+item.species,body);
 const target=g.stage===0?15:50;
 cw09El('strong','',g.stage===2?'친밀도 50 · 최종 진화 완료':'친밀도 '+g.bond+' / '+target+' · '+(g.stage?'별빛':'새싹')+'까지 '+(target-g.bond),body);
 const bar=cw09El('progress','','',body);bar.max=target;bar.value=g.bond;bar.setAttribute('aria-label','친밀도');
 notice(detail,g.stage?'함께 다니면 숲 수집물마다 경험치 +'+g.stage:'새싹 15 · 별빛 50에서 자동 진화해요.');
 if(g.stage<2){
  const actions=cw09El('div','petActions','',detail);
  function action(kind,label,disabled){
   const b=cw09Button(actions,label,()=>{
    if(actor!==identity()||item.id!==selected)return;
    const result=campusTransaction(person=>core.feed(person,item.id,kind));
    if(result.evolved&&profile().active===item.id)localFlash={id:item.id,actor,at:performance.now()};
    render(result.error||result.message);
   });
   b.disabled=disabled||$('#role').value!=='student';
  }
  const count=p.idleLife?.bag?.[crop]||0;
  action('meal',g.fed?'오늘 밥 먹었어요':core.foods[item.food]+' 주기 · 무료 +'+Math.min(10,50-g.bond),g.fed);
  action('treat',g.snacked?'오늘 간식 먹었어요':name+' 1개 주기 · +'+Math.min(5,50-g.bond),g.snacked||count<1);
  notice(detail,'하루에 밥과 간식 한 번씩 · 텃밭 '+name+' '+count+'개 보유');
 }
 if(feedback)cw09El('p','petFeedback',feedback,detail).setAttribute('role','status');
}
function openAlbum(){
 selected=profile().active||Object.keys(profile().owned||{})[0]||core.catalog[0].id;
 render();album.showModal();album.scrollTop=0;
}
function render(feedback=''){album.replaceChildren();cw09Button(album,'닫기',()=>album.close());cw09El('h2','','동물 친구 · '+Object.keys(profile().owned||{}).length+'/30',album);const record=profile(),counts=[0,0,0];
 for(const pet of core.catalog)if(record.owned?.[pet.id])counts[core.growth(record,pet.id).stage]++;
 notice(album,counts.some(Boolean)?'🐣 아기 '+counts[0]+'　🌱 새싹 '+counts[1]+'　⭐ 별빛 '+counts[2]+'　·　숲에서 하루 3마리 만나기':'숲에서 하루 3마리 만나기 · 모은 친구 중 1마리와 함께 다녀요.');if(!Object.keys(profile().owned||{}).length){const welcome=cw09El('section','animalWelcome','',album);notice(welcome,'첫 친구를 골라 주세요. 무료로 함께할 수 있어요!');for(const item of core.catalog.slice(0,3)){const b=cw09Button(welcome,item.name,()=>starter(item.id));b.prepend(portrait(item,32));b.disabled=$('#role').value!=='student';}}
 const grid=cw09El('div','animalGrid','',album);for(const item of core.catalog){const owned=!!profile().owned?.[item.id],active=profile().active===item.id;const b=cw09Button(grid,'',()=>{selected=item.id;render();album.scrollTop=0;});b.className='animalTile'+(owned?' owned':' locked')+(active?' active':'');const stage=core.growth(profile(),item.id).stage;b.append(portrait(item,44,stage));if(stage)b.dataset.stage=stage===1?'🌱':'⭐';cw09El('span','',item.name,b);b.title=item.species+' · '+item.rarity+' · '+(active?'함께 다니는 중':owned?'만난 친구':'미발견');b.setAttribute('aria-label',b.title+' · '+item.name);b.setAttribute('aria-pressed',String(selected===item.id));}
 const item=core.catalog.find(i=>i.id===selected)||core.catalog[0],detail=cw09El('section','animalDetail','',album);grid.before(detail);if(!profile().owned?.[item.id]){cw09El('h3','',item.name+' · '+item.rarity,detail);notice(detail,item.species+' 친구 · 좋아하는 먹이: '+core.foods[item.food]);}if(profile().owned?.[item.id]){care(detail,item,feedback);const b=cw09Button(detail,profile().active===item.id?'잠시 쉬게 하기':'함께 다니기',()=>equip(profile().active===item.id?'':item.id));b.disabled=$('#role').value!=='student';}else{
 const preview=cw09El('div','petStages','',detail);
 for(const [stage,label] of ['아기','새싹 · 15','별빛 · 50'].entries()){
  const tile=cw09El('div','','',preview);tile.append(portrait(item,48,stage));cw09El('span','',label,tile);
 }
 notice(detail,'친밀도 15와 50에 진화해요. 숲에서 발자국 옆에 서서 E를 눌러 만나 보세요.');
}notice(album,'성장 기록은 이 기기에 저장돼요. 온라인에서는 함께 걷는 동물의 진화 모습도 보여요.');}
function befriend(slot,food){if($('#role').value!=='student'||currentMap!=='moonforest'||!core.spots[slot]||Math.hypot(player.x-core.spots[slot].x,player.y-core.spots[slot].y)>1.2)return {error:'학생 캐릭터로 친구 가까이 다가가 주세요.'};if(window.MoonLearning&&!MoonLearning.require('숲 탐험'))return {error:'오늘의 학습을 먼저 마쳐 주세요.'};const item=core.encounter(identity(),slot);if(food!==item.food)return {error:'이 친구는 '+core.foods[item.food]+'를 좋아해요. 다시 골라 주세요.'};return campusTransaction((p,s,name)=>{p.animalFriends||={owned:{},days:{}};const result=core.claim(p.animalFriends,item,slot);if(result.error)return result;if(result.duplicate)s.coins[name]=(Number(s.coins[name])||0)+3;return {message:result.duplicate?item.name+'와 다시 만났어요! 3 MC를 받았어요.':item.name+'와 친구가 되었어요! 도감에서 함께 다닐 수 있어요.'};});}
function encounter(slot,message=''){const item=core.encounter(identity(),slot);pressed.clear();meet.replaceChildren();cw09Button(meet,'닫기',()=>meet.close());meet.append(portrait(item,80));cw09El('h2','',item.name+'를 만났어요!',meet);notice(meet,message||'좋아하는 '+core.foods[item.food]+'를 건네며 친구가 되어 보세요.');if(!caught(slot))for(const [i,food]of core.foods.entries())cw09Button(meet,food+' 건네기',()=>{const r=befriend(slot,i);encounter(slot,r.error||r.message);refresh();});else cw09Button(meet,'도감 보기',()=>{meet.close();selected=item.id;render();album.showModal();album.scrollTop=0;});if(!meet.open)meet.showModal();}
const button=cw09Button(document.querySelector('.gameTop'),'🐾 동물 친구',openAlbum);button.className='animalShortcut';
function refresh(){button.textContent='🐾 친구 '+Object.keys(profile().owned||{}).length+'/30';}
const oldInteract=interact;interact=function(){if(currentMap==='moonforest'&&!nearby()){const slot=core.spots.findIndex(s=>!caught(core.spots.indexOf(s))&&Math.hypot(player.x-s.x,player.y-s.y)<=1.2);if(slot>=0){encounter(slot);return;}}return oldInteract();};
let localFlash=null;
function companionAt(item,x,y,stage,flash){
 paint(ctx,item,x,y,24+stage*3,stage);
 if(!stage||flash==null)return;
 const t=(performance.now()-flash)/1800;
 if(t<0||t>=1||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
 ctx.save();ctx.translate(x,y-5);ctx.globalAlpha*=Math.sin(Math.PI*t);
 for(let i=0;i<8;i++){
  ctx.rotate(Math.PI/4);ctx.save();ctx.translate(0,19+12*t);
  ctx.fillStyle=i%2?'#fffde0':stage===2?'#ffca37':'#a4ff97';
  ctx.beginPath();ctx.moveTo(0,-5);ctx.lineTo(1,-1);ctx.lineTo(4,0);ctx.lineTo(1,1);
  ctx.lineTo(0,5);ctx.lineTo(-1,1);ctx.lineTo(-4,0);ctx.lineTo(-1,-1);ctx.fill();ctx.restore();
 }
 ctx.restore();
}
const oldWorld=worldBase;worldBase=function(){oldWorld();for(const [key,peer]of CW05.remote){if(!key.startsWith('net:')||Date.now()-peer.last>20000||peer.map!==currentMap||peer.page!==(currentMap==='neighborhood'?campusPage:0))continue;const friend=core.catalog.find(i=>i.id===peer.companion);if(friend&&Number.isFinite(peer.rx)&&Number.isFinite(peer.ry))companionAt(friend,(peer.rx-.65)*TILE,(peer.ry+.45)*TILE,peer.petStage||0,peer.petFlash);}if(currentMap==='moonforest')core.spots.forEach((s,i)=>{if(caught(i))return;paint(ctx,core.encounter(identity(),i),(s.x+.5)*TILE,(s.y+.4)*TILE,26);txt('친구 · E',(s.x+.5)*TILE,(s.y+1)*TILE,12,'#fff6df');});const p=profile(),item=core.catalog.find(i=>i.id===p.active);if(!item||!p.owned?.[item.id]||$('#role').value!=='student'){follow=null;return;}const now=performance.now(),dt=Math.min(.1,(now-lastTime)/1000);lastTime=now;const name=actorName();if(!follow||lastMap!==currentMap||lastActor!==name||Math.hypot(follow.x-player.x,follow.y-player.y)>5)follow={x:player.x-.65,y:player.y+.45};lastMap=currentMap;lastActor=name;const candidates=[[-.65,.45],[.65,.45],[0,.7],[0,0]],offset=candidates.find(([x,y])=>!solid(player.x+x,player.y+y))||[0,0],target={x:player.x+offset[0],y:player.y+offset[1]},k=1-Math.exp(-dt*7);follow.x+=(target.x-follow.x)*k;follow.y+=(target.y-follow.y)*k;if(solid(follow.x,follow.y))follow=target;const stage=core.growth(p,item.id).stage;companionAt(item,follow.x*TILE,follow.y*TILE,stage,localFlash?.id===item.id&&localFlash.actor===name?localFlash.at:null);};
const oldCoin=updateCoin;updateCoin=function(...args){const r=oldCoin(...args);refresh();return r;};document.addEventListener('change',e=>{if(['role','studentChoice'].includes(e.target.id)){follow=null;refresh();if(album.open)render();}});
const style=document.createElement('style');style.textContent='.animalAlbum{box-sizing:border-box;width:min(560px,94vw);max-height:86vh;overflow:auto;background:#fffbed;color:#2d4b3c;border:2px solid #8ba77e;border-radius:18px;padding:18px}.animalAlbum::backdrop{background:#162a3d88}.animalAlbum p{font-size:13px;line-height:1.6}.animalAlbum button{border:1px solid #b0c3a3;border-radius:9px;padding:8px;background:#f2f6e8;color:#2d4b3c}.animalGrid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;margin:12px 0}.animalTile{display:flex;flex-direction:column;align-items:center;min-width:0;padding:4px!important}.animalTile span{font-size:10px;white-space:nowrap}.animalTile.locked canvas{filter:grayscale(1);opacity:.32}.animalTile.active{background:#d6edc7;border:2px solid #56854b}.animalTile[aria-pressed=true]{outline:2px solid #c5a14c;outline-offset:1px}.animalDetail,.animalWelcome{padding:12px;border-radius:12px;background:#edf2df;margin:10px 0}.animalWelcome button{display:inline-flex;align-items:center;margin:3px;font-size:12px}.animalMeet{text-align:center;width:min(380px,92vw)}.animalMeet button{margin:5px}.animalShortcut{padding:6px 10px;border:1px solid #b1c39e;border-radius:10px;background:#f5f4df;color:#355439;font-size:12px}@media(max-width:380px){.animalGrid{grid-template-columns:repeat(4,minmax(0,1fr))}}';style.textContent+=`
.petStages{display:flex;justify-content:space-around;gap:6px}.petStages>div{display:grid;justify-items:center;gap:3px;font-size:12px}.animalTile{position:relative}.animalTile[data-stage]::after{content:attr(data-stage);position:absolute;right:3px;top:2px;font-size:12px}
.animalAlbum .petHead{display:flex;align-items:center;gap:12px}.petHead>div{flex:1}.petHead h3{margin:0 0 5px;font-size:17px}.petHead strong{font-size:13px}.petHead progress{display:block;width:100%;height:12px;margin-top:6px;accent-color:#39865c}
.animalAlbum .animalDetail p{color:#456050;font-size:13px;margin:7px 0}.animalAlbum .petActions{display:flex;gap:6px;flex-wrap:wrap}.animalAlbum .petActions button{background:#285b49;color:white;min-height:40px;flex:auto}
.animalAlbum .animalDetail .petFeedback{background:#ffedbb;color:#664621;padding:9px;border-radius:10px}
`;document.head.append(style);
window.addEventListener('moon-day-change',()=>{if(album.open){const top=album.scrollTop;render();album.scrollTop=top;}});
window.MoonAnimals={core,paint,activeStage:()=>core.forestBonus(profile()),activeId:()=>$('#role').value==='student'&&profile().owned?.[profile().active]?profile().active:'',befriend,starter,equip,open:openAlbum};refresh();
})();