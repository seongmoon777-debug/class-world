/* Uichang Elementary lunch, from the public NEIS API. No student data is sent. */
(()=>{'use strict';
const dateKey=(d=new Date())=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).format(d).replace(/-/g,'');
const split=s=>String(s||'').split(/<br\s*\/?\s*>/i).map(s=>s.replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').trim()).filter(Boolean);
const parse=(body,date)=>{
  if(body.RESULT?.CODE==='INFO-200')return [];
  const rows=body.mealServiceDietInfo?.flatMap(p=>p.row||[]);
  if(!rows)throw Error('meal unavailable');
  return rows.filter(r=>r.SD_SCHUL_CODE==='9022479'&&r.MLSV_YMD===date&&r.MMEAL_SC_CODE==='2').flatMap(r=>split(r.DDISH_NM));
};
let day='',items=[],status='불러오는 중…',busy=false,last=0,art=null;
const cacheKey='moon-school-meal-v1';
function panel(){
 const lines=items.length?items.map(s=>s.replace(/\s*\([\d.\s]+\)/g,'')):[status];
 art=lines;
}
let board,key;
function drawBoard(){
 const m=ctx.getTransform(),d=scale||1,z=m.a/d;
 const x=Math.round(36.53*TILE*m.a+m.e),y=Math.round(14.9*TILE*m.d+m.f);
 if(x < -140*d||x>ctx.canvas.width+140*d||y<0)return;
 const size=Math.max(14,Math.round(14*z)),next=JSON.stringify([art,day,size,d]);
 if(next!==key){
  key=next;board=document.createElement('canvas');
  const g=board.getContext('2d'),font='600 '+size+'px '+MoonSigns.family;
  const width=size*12,step=size+5,rows=[];
  g.font=font;
  for(const line of art){
   let row='';
   for(const ch of line){
    if(g.measureText(row+ch).width>width-16){rows.push(row);row=''}
    row+=ch;
   }
   rows.push(row);
  }
  const height=58+rows.length*step;
  board.width=Math.ceil(width*d);board.height=Math.ceil(height*d);g.scale(d,d);
  g.fillStyle='#785839';g.fillRect(12,height-12,6,12);g.fillRect(width-18,height-12,6,12);
  g.beginPath();g.roundRect(1,1,width-2,height-12,6);g.fill();g.clip();
  g.fillStyle='#fffbed';g.fillRect(3,3,width-6,height-16);
  g.fillStyle='#214834';g.fillRect(0,0,width,24);
  g.textAlign='center';g.textBaseline='middle';g.font=font;g.fillStyle='white';
  g.fillText('의창초 오늘의 식단',width/2,12);
  g.fillStyle='#384e42';g.font='600 12px '+MoonSigns.family;
  g.fillText(day.slice(4,6)+'월 '+day.slice(6,8)+'일 · 점심',width/2,34);
  g.font=font;g.fillStyle='#142f25';rows.forEach((line,i)=>g.fillText(line,width/2,44+Math.round(step/2)+step*i));
 }
 ctx.save();ctx.resetTransform();ctx.drawImage(board,x-Math.round(board.width/2),y-board.height);ctx.restore();
}
async function refresh(){
  const today=dateKey();if(busy||today===day&&Date.now()-last<30*60*1000)return;
  busy=true;last=Date.now();
  if(today!==day){day=today;items=[];status='불러오는 중…';try{const c=JSON.parse(localStorage.getItem(cacheKey));if(c?.day===day&&Array.isArray(c.items))items=c.items;}catch{}panel();}
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),10000);
  try{
    const response=await fetch(`https://open.neis.go.kr/hub/mealServiceDietInfo?Type=json&ATPT_OFCDC_SC_CODE=S10&SD_SCHUL_CODE=9022479&MMEAL_SC_CODE=2&MLSV_YMD=${today}`,{signal:controller.signal,credentials:'omit'});
    if(!response.ok)throw Error('meal unavailable');
    const next=parse(await response.json(),today);
    if(today!==dateKey())return;
    items=next;status='등록된 급식이 없어요';try{localStorage.setItem(cacheKey,JSON.stringify({day,items}));}catch{}
  }catch{status=items.length?'':'급식을 불러오지 못했어요';}
  finally{clearTimeout(timer);busy=false;panel();}
}
const before=worldBase;worldBase=function(){before();if(currentMap==='plaza'&&art)drawBoard();};
setInterval(refresh,1500);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
Promise.resolve(window.MoonSignReady).then(panel);refresh();
window.MoonMeals={dateKey,parse,refresh};
})();