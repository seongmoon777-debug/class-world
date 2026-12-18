/* Six visible growth attributes, idempotent level rewards and quick wardrobe. */
(() => {
 'use strict';
 Object.assign(CAMPUS_STATS,{knowledge:'지식',creativity:'창의력',vitality:'활력'});
 const baseStats=campusStats;campusStats=function(name=actorName()){const s=baseStats(name),counts={knowledge:0,creativity:0,vitality:0};for(const [id,people] of Object.entries(cw09Data.submissions)){const r=people[name],a=cw09Data.items.find(a=>id===a.id||id.startsWith(a.id+'@'));if(!r||!a)continue;if(a.kind==='quiz'&&r.correct===true)counts.knowledge++;if(['text','reading'].includes(a.kind))counts.creativity++;if(a.place==='gym'&&a.kind==='check')counts.vitality++;}counts.knowledge+=Object.keys(campusPerson(name).dailyQuiz||{}).length;counts.vitality+=Object.keys(campusPerson(name).attendance||{}).length;for(const k in counts)s[k]=1+Math.min(7,Math.floor(counts[k]/3));return s;};
 const icons={observation:'🔍',persistence:'🌱',cooperation:'🤝',knowledge:'📚',creativity:'🎨',vitality:'💚'};
 const hud=document.createElement('section');hud.className='growthDashboard';hud.setAttribute('aria-label','레벨과 여섯 능력치');document.querySelector('.moonGrowth').after(hud);
 let settling=false;
 const levelCoins=10;
 function payLevels(p,s,name){
  const key='level-paid|'+name;
  const last=Math.max(1,Number(p.levelRewardsThrough??1),Number(s.rewards?.[key]??1));
  const current=MoonLevels.current(name,s.xp[name]).level;
  const balance=Number(s.coins[name]??0);
  if(![last,current,balance].every(Number.isSafeInteger)||balance<0)return {error:'레벨 보상 기록을 확인해 주세요.'};
  const bonus=Math.max(0,current-last)*levelCoins;
  if(!Number.isSafeInteger(balance+bonus))return {error:'문코인 잔액을 확인해 주세요.'};
  const paid=Math.max(last,current);
  p.levelRewardsThrough=paid;
  s.rewards||={};s.rewards[key]=paid;
  if(bonus)s.coins[name]=balance+bonus;
  return bonus?{message:'레벨 보상 '+bonus+' MC'}:{};
 }
 function settle(){
  if(settling||$('#role').value!=='student')return;
  if(window.MoonClass){window.MoonPayouts?.level();return;}
  const paid=Number(campusPerson().levelRewardsThrough)||1;
  if(MoonForest.level()<=paid)return;
  settling=true;
  try{campusTransaction(payLevels);}finally{settling=false;}
 }
 function render(){settle();hud.replaceChildren();const growth=MoonLevels.current(),heading=cw09El('div','growthHeading','',hud);cw09El('strong','',`총레벨 ${growth.level}`,heading);const track=cw09El('progress','','',heading);track.max=growth.required;track.value=growth.current;track.setAttribute('aria-label','다음 레벨 경험치');cw09El('span','',`${growth.current}/${growth.required} XP · 레벨업 +${levelCoins} MC`,heading);const grid=cw09El('div','growthSix','',hud);for(const [key,value] of Object.entries(campusStats())){const card=cw09El('div','growthChip','',grid);cw09El('span','',icons[key]+' '+CAMPUS_STATS[key],card);cw09El('strong','',String(value),card);} }
 const oldUpdate=updateCoin;updateCoin=function(...args){settle();const r=oldUpdate(...args);render();return r;};document.addEventListener('change',()=>{render();});window.addEventListener('storage',()=>{campusData=campusLoad();render();});
 itemLabels.cloth[5]='햇살 줄무늬옷';itemLabels.cloth[6]='풀잎 탐험옷';clothColors[5]='#f2b52f';clothColors[6]='#2f9d78';itemLabels.acc[4]='반짝 별 모자';
 const presets=[{key:'cloth',index:5,name:'햇살 줄무늬옷',icon:'🌞'},{key:'cloth',index:6,name:'풀잎 탐험옷',icon:'🌿'},{key:'acc',index:4,name:'반짝 별 모자',icon:'⭐'},{key:'shoes',index:1,name:'하늘 운동화',icon:'👟'}];
 function claim(){if(window.MoonLearning&&!MoonLearning.require('가방'))return {error:'오늘의 학습을 먼저 마쳐 주세요.'};return campusTransaction((p,s,name)=>{if(p.demoWardrobe)return {message:'이미 받은 꾸러미예요.'};const owned=s.owned[name]||={};for(const it of presets){const list=owned[it.key]||=[Number(s.avatars[name]?.[it.key])||0];if(!list.includes(it.index))list.push(it.index);}p.demoWardrobe=true;return {message:'시범 꾸미기 꾸러미를 받았어요!'};});}
 function equip(key,index){if(window.MoonLearning&&!MoonLearning.require('꾸미기'))return {error:'오늘의 학습을 먼저 마쳐 주세요.'};if(!['cloth','acc','shoes','hair','hairColor'].includes(key)||!Number.isInteger(index)||!((state.owned[actorName()]||{})[key]||[]).includes(index))return {error:'보유한 아이템만 착용할 수 있어요.'};const r=campusBuyCosmetic(key,index);renderAvatar();return r;}
 const bag=document.createElement('dialog');bag.id='quickWardrobe';bag.setAttribute('aria-label','빠른 가방');document.body.append(bag);
 function showBag(message=''){if(window.MoonLearning&&!MoonLearning.require('가방'))return;pressed.clear();bag.replaceChildren();cw09Button(bag,'닫기',()=>bag.close());cw09El('h2','','🎒 내 가방',bag);const preview=cw09El('canvas','quickPreview','',bag);preview.width=144;preview.height=180;drawPreview(preview,currentAvatar());if(message)cw09El('p','',message,bag).setAttribute('role','status');if(!campusPerson().demoWardrobe)cw09Button(bag,'🎁 시범 아이템 4개 받기',()=>{const r=claim();showBag(r.error||r.message);});
  const nav=cw09El('div','bagCategories','',bag);for(const [key,label] of [['cloth','옷'],['acc','모자·소품'],['shoes','신발'],['hair','머리'],['hairColor','머리색']]){const section=cw09El('details','bagCategory','',nav);section.open=['cloth','acc','shoes'].includes(key);cw09El('summary','',label,section);const owned=(state.owned[actorName()]||{})[key]||[];if(!owned.length)cw09El('p','','아직 아이템이 없어요.',section);for(const i of owned){const active=currentAvatar()[key]===i,b=cw09Button(section,(active?'✓ ':'')+(itemLabels[key]?.[i]||label+' '+i),()=>{const r=equip(key,i);showBag(r.error||r.message);});b.disabled=active||$('#role').value!=='student';}}
  cw09Button(bag,'통합 상점 열기',()=>{bag.close();window.MoonMarket?.open('style');});if(!bag.open)bag.showModal();
 }
 panelToggle.onclick=()=>showBag();panelToggle.setAttribute('aria-label','빠른 가방 열기');
 const decoratedFrames=new WeakMap();const originalAvatar=roundAvatar;roundAvatar=function(av,...args){const base=originalAvatar(av,...args);if(![5,6].includes(av.cloth)&&av.acc!==4)return base;if(decoratedFrames.has(base))return decoratedFrames.get(base);const c=document.createElement('canvas');c.width=base.width;c.height=base.height;const g=c.getContext('2d');g.drawImage(base,0,0);const dir=args[0]||'down';if(dir==='left'){g.translate(96,0);g.scale(-1,1);}const side=['left','right'].includes(dir);if(av.cloth===5){g.strokeStyle='#fff8df';g.lineWidth=3;for(const y of [73,83,93]){g.beginPath();g.moveTo(side?36:29,y);g.lineTo(side?60:66,y);g.stroke();}}if(av.cloth===6){g.fillStyle='#ffe1a0';g.beginPath();g.arc(side?56:58,75,4,0,Math.PI*2);g.fill();}if(av.acc===4){g.fillStyle='#5c53ab';g.beginPath();g.ellipse(48,17,28,14,0,Math.PI,0);g.fill();g.fillRect(18,15,60,5);g.fillStyle='#ffe080';g.font='17px sans-serif';g.textAlign='center';g.fillText('★',48,14);}decoratedFrames.set(base,c);return c;};
 const names={plaza:'도란도란 광장',classroom:'새싹 교실',library:'책숲 도서관',gym:'튼튼 체육관',lab:'똑똑 배움터',salon:'방긋 미용실',outfit:'알록 옷가게',accessory:'반짝 소품집',neighborhood:'옹기종기 우리 동네'};
 for(const [id,name] of Object.entries(names))if(maps[id])maps[id].name=name;for(const p of portals.plaza)if(names[p.to])p.label=names[p.to];
 // Cache a restrained plaza drawing; existing portal/collision coordinates stay aligned.
 const art=document.createElement('canvas');art.width=62*TILE;art.height=58*TILE;const g=art.getContext('2d'),cx=31*TILE,cy=29*TILE;
 g.fillStyle='#e5dcc7';g.fillRect(0,0,art.width,art.height);g.fillStyle='#c5bf9f';g.beginPath();g.arc(cx,cy,24*TILE,0,Math.PI*2);g.fill();g.strokeStyle='#eae0c8';g.lineWidth=2.4*TILE;g.beginPath();g.arc(cx,cy,18*TILE,0,Math.PI*2);g.stroke();
 for(const p of portals.plaza){if(p.to==='neighborhood')continue;const x=(p.x+.5)*TILE,y=(p.y+.7)*TILE;g.strokeStyle='#eee4ce';g.lineWidth=1.5*TILE;g.beginPath();g.moveTo(cx,cy);g.lineTo(x,y);g.stroke();}
 g.fillStyle='#c4d6bd';g.beginPath();g.arc(cx,cy,3.1*TILE,0,Math.PI*2);g.fill();g.fillStyle='#64b8c9';g.beginPath();g.arc(cx,cy,2.45*TILE,0,Math.PI*2);g.fill();g.strokeStyle='#e2f6ee';g.lineWidth=4;g.beginPath();g.arc(cx,cy,1.7*TILE,0,Math.PI*2);g.stroke();
 const colors=['#427f91','#627fb3','#bd824b','#558e78','#ac7194','#b68f45','#7773ac'];let i=0;for(const p of portals.plaza){if(p.to==='neighborhood')continue;const x=(p.x+.5)*TILE,y=(p.y+.7)*TILE,color=colors[i++%colors.length];g.fillStyle='#36584b33';g.beginPath();g.ellipse(x,y+12,110,20,0,0,Math.PI*2);g.fill();g.fillStyle='#fff3d9';g.beginPath();g.roundRect(x-93,y-118,186,118,12);g.fill();g.fillStyle=color;g.beginPath();g.moveTo(x-111,y-109);g.lineTo(x,y-184);g.lineTo(x+111,y-109);g.closePath();g.fill();g.fillStyle='#8bbdc1';for(const dx of [-60,40]){g.fillRect(x+dx,y-86,25,31);}g.fillStyle='#4b7269';g.beginPath();g.roundRect(x-18,y-65,36,65,7);g.fill();g.fillStyle='#ffdf82';g.fillRect(x+7,y-30,4,4);g.fillStyle='#244a41';g.beginPath();g.roundRect(x-106,y-222,212,32,10);g.fill();g.fillStyle='#fffbea';g.font='bold 18px sans-serif';g.textAlign='center';g.fillText(names[p.to]||p.label,x,y-200);}
 const image=new Image();image.onload=()=>{CW09.art.plaza=image;};image.src=art.toDataURL();
 const style=cw09El('style');style.textContent='.moonGrowth{display:none!important}.growthDashboard{padding:9px 14px;background:#f5faf5;color:#254b43;border-bottom:1px solid #cadace}.growthHeading{display:flex;align-items:center;gap:10px;font-size:12px}.growthHeading strong{font-size:15px}.growthHeading progress{width:90px;height:9px;accent-color:#428c72}.growthSix{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin-top:8px}.growthChip{display:flex;justify-content:space-between;gap:8px;padding:7px 9px;border-radius:9px;background:#fff;border:1px solid #e0e9e2;font-size:12px}.growthChip strong{color:#286b58}#quickWardrobe{width:min(470px,88vw);max-height:80vh;overflow:auto;border:2px solid #638f7b;border-radius:18px;padding:20px;background:#fffbee;color:#294b41}#quickWardrobe::backdrop{background:#18374577}.quickPreview{display:block;width:108px;height:135px;float:right;border-radius:14px;margin:0 0 10px 12px}.bagCategories{clear:both}.bagCategory{margin:10px 0;border-top:1px solid #d4dfd2;padding-top:10px}.bagCategory summary{cursor:pointer;font-weight:bold}#quickWardrobe button{margin:5px;padding:9px;border-radius:9px}.bagCategory button:disabled{background:#d5ead8;opacity:1;color:#366146}@media(max-width:600px){.growthSix{grid-template-columns:repeat(3,1fr)}.growthHeading{gap:6px;flex-wrap:wrap}.growthHeading progress{width:65px}.growthDashboard{padding:8px 10px}.growthChip{font-size:11px;padding:6px}}';document.head.append(style);
 renderQuick();cw08UpdateZone();$('#mapName').textContent=maps[currentMap].name;render();window.MoonGrowth={settle,render,claim,equip,showBag,presets};
})();


