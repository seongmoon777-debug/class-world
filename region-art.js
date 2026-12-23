/* Static terrain is painted once per trip. Dynamic labels use the map type scale. */
const RegionArt=(()=>{
 let cached,previous;
 function terrain(id){
  const c=document.createElement('canvas'),t=TILE;
  c.width=30*t;c.height=20*t;
  const g=c.getContext('2d'),lake=id==='junam',peak=id==='cheonju',palette=MoonRegions[id].colors;
  let seed=78;
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
  const xy=(x,y)=>[(x+.5)*t,(y+.7)*t];
  function oval(x,y,w,h,color,a=0){
   g.beginPath();g.ellipse(x,y,w,h,a,0,7);g.fillStyle=color;g.fill()
  }
  function path(points,color,width){
   g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.lineWidth=width;g.lineCap=g.lineJoin='round';g.strokeStyle=color;g.stroke()
  }
  function rock(x,y,r){
   oval(x,y+3,r,r*.6,'#33365355');oval(x,y,r,r*.7,'#66657a');
   oval(x-2,y-r*.23,r*.88,r*.57,'#a6a4af');oval(x-r*.2,y-r*.46,r*.5,r*.19,'#d5d0cd')
  }
  function tree(x,y,s){
   g.save();g.translate(x,y);g.scale(s,s);
   oval(5,0,28,9,'#28383550');path([[0,0],[0,-42]],'#73482c',10);
   if(peak){
    for(let k=0;k<3;k++){
     const a=peak&&x%3>1?['#994d78','#d66898','#ff9ab3']:['#245258','#377370','#61958a'];
     oval(k*6-6,-24-12*k,27-3*k,20,a[k])
    }
   }else{
    for(let k=0;k<3;k++){
     const b=32-k*6,y=-15-k*16;
     g.fillStyle=['#1d5144','#297054','#46915d'][k];g.beginPath();g.moveTo(-b,y);g.quadraticCurveTo(0,y+14,b,y);g.lineTo(0,y-40);g.fill();
     path([[-b+6,y-2],[0,y-35]],'#cde58055',3)
    }
   }g.restore()
  }
  const gradient=g.createLinearGradient(0,0,0,c.height);palette.forEach((v,i)=>gradient.addColorStop(i/2,v));
  g.fillStyle=gradient;g.fillRect(0,0,c.width,c.height);
  for(let i=0;i<1800;i++){
   const x=rnd()*c.width,y=rnd()*c.height;
   oval(x,y,lake?3+rnd()*17:1+rnd()*6,lake?1.3:2,rnd()>.45?'#fffadb38':'#13394420')
  }
  function reeds(x,y){
   oval(x,y,22,5,'#1d5b6677');
   for(let i=-2;i<=2;i++){const h=10+rnd()*20;
    path([[x+i*4,y],[x+i*8,y-h]],'#677d3b',3);
    oval(x+i*8,y-h,2.8,7,'#f8d681',i*.16)}
  }
  if(lake){
   for(let i=0;i<110;i++){
    const x=rnd()*c.width,y=rnd()*c.height;
    if(Math.abs(x/t-15.5)<2||Math.abs(y/t-11.7)<2)continue;
    if(i%2)reeds(x,y);else{
     oval(x,y,13,6,'#24756c');oval(x,y-2,12,6,'#8ebc62');
     for(let k=-1;k<=1;k++)oval(x+k*3,y-7,3,5,'#ffe0e1',k*.75)
    }
   }
   const dock=(x,y,w,h)=>{g.fillStyle='#765039';g.fillRect(x-4,y-4,w+8,h+10);
    for(let j=0;j<h;j+=16)for(let i=0;i<w;i+=106){
     g.fillStyle=rnd()>.5?'#ddac75':'#d39a62';g.fillRect(x+i,y+j,Math.min(w-i,104),Math.min(h-j,15));
     g.fillStyle='#ffdf9d';g.fillRect(x+i,y+j,Math.min(w-i,104),2)
    }
   };
   dock(14.2*t,2.7*t,2.6*t,16.9*t);dock(.5*t,10.5*t,29*t,2.4*t);
   for(const [x,y] of [[15,4],[15,16],[5,11],[24,11]]){
    const [a,b]=xy(x,y),r=(y===16?3:y===4?2.6:2)*t;
    dock(a-r,b-r,2*r,Math.min(2*r,c.height-b+r));
    for(const dx of [-r,r])for(const dy of [-r,r]){
     path([[a+dx,b+dy],[a+dx,b+dy-18]],'#765239',12);oval(a+dx,b+dy-18,6,4,'#f2c18e')
    }
   }
  }else{
   const road=(peak?[[15,18],[15,15],[9,15],[5,11],[9,10],[15,11],[20,10],[24,11],[21,14],[15,15],[15,9],[15,6],[12,5],[15,4]]:[[15,18],[15,14],[10,14],[5,11],[24,11],[20,14],[15,14],[15,4]]).map(p=>xy(...p));
   path(road,'#544e4652',peak?69:80);path(road,peak?'#ccad94':'#dfbc85',peak?62:73);path(road,'#fff2cf65',peak?51:60);
   for(let i=1;i<road.length;i++){
    const [a,b]=road[i-1],[x,y]=road[i];
    for(let j=0;j<1;j+=.12){
     const vx=a+(x-a)*j,vy=b+(y-b)*j;
     if(peak){
      oval(vx,vy,16,9,'#a08277');oval(vx,vy-2,16,8,'#efddc4')
     }else oval(vx+rnd()*40-20,vy+rnd()*40-20,4,2,'#9a673f44')
    }
   }
   for(let i=0;i<230;i++){
    const x=rnd()*30,y=rnd()*20;
    if(y>1.7&&y<19.6&&x>1&&x<29&&(Math.abs(x-15.5)<2.9||Math.abs(y-11.7)<1.8||Math.abs(y-14)<3&&x>3&&x<27))continue;
    if(peak&&i%3===1)rock(x*t,y*t,12+rnd()*23);else tree(x*t,y*t,.5+rnd()*.68)
   }
   const y=8.2*t;
   g.fillStyle=peak?'#51485a':'#35818d';g.fillRect(0,y-52,c.width,104);
   for(let i=0;i<85;i++){
    const x=rnd()*c.width;
    if(peak)rock(x,y+rnd()*72-39,15+rnd()*26);
    else{oval(x,y+rnd()*84-42,9+rnd()*16,2,'#bdf6ed99');if(i%4===0)reeds(x,y+44)}
   }
   for(let i=-4;i<=4;i++)path([[14.25*t,y+i*15],[16.75*t,y+i*15]],i%2?'#b37d51':'#d4a46e',14);
   for(const x of [14.2*t,16.8*t]){
    path([[x,y-74],[x,y+74]],'#644632',7);
    for(const dy of [-70,0,70])oval(x,y+dy,7,6,'#efca87')
   }
  }
  return c
 }
 function paint(id,n){
  if(id!==previous){cached=terrain(id);previous=id}
  ctx.save();ctx.fillStyle=MoonRegions[id].colors[0];ctx.fillRect(-2000,-2000,6000,6000);ctx.imageSmoothingEnabled=true;ctx.drawImage(cached,0,0);
  const phase=performance.now()/1000;
  ctx.font='34px "Segoe UI Emoji",sans-serif';ctx.textAlign='center';
  for(let i=0;i<3;i++){
   const x=[7,20,26][i]*TILE+Math.sin(phase*.42+i)*47,y=[6,14,5][i]*TILE+Math.cos(phase*.64+i)*12;
   ctx.fillText((id==='junam'?['🦆','🐟','🦢']:id==='bongrim'?['🐇','🐿️','🦌']:['🦋','🌸','🦅'])[i],x,y)
  }
  ctx.restore();
  const r=MoonRegions[id];
  function mark(x,y,icon,name,active){
   x=(x+.5)*TILE;y=(y+.7)*TILE;
   ctx.save();ctx.fillStyle='#10282c55';ctx.beginPath();ctx.ellipse(x,y,23,7,0,0,7);ctx.fill();
   ctx.fillStyle='#fff';ctx.font='40px "Segoe UI Emoji",sans-serif';ctx.textAlign='center';if(icon==='guide'&&ROUND_SCHOOL.ready){
    const av={gender:id==='junam'?'boy':'girl',hair:id==='cheonju'?2:1,cloth:id==='bongrim'?2:1};
    ctx.drawImage(roundAvatar(av,'down',0),x-19,y-56,38,60)
   }else ctx.fillText(icon==='guide'?'🧭':icon,x,y-5);
   ctx.restore();
   MoonSigns.sign(x,y-(icon==='guide'?72:61),name,active?{bg:'#ffed9f',color:'#46361d',border:2}:MoonSigns.dark)
  }
  mark(13,16,'guide',r.guide,false);
  r.sites.forEach(([x,y,name,icon],i)=>mark(x,y,icon,(i+1<n?'✓ ':i+1===n?'◆ ':'')+name,i+1===n));
  MoonSigns.sign(15.5*TILE,18.65*TILE,'↓ 의창 마을');
 }
 function mini(id,n){
  const c=document.querySelector('#v05Mini');if(!c||cw08MiniCollapsed)return;
  const g=c.getContext('2d');g.save();g.setTransform(c.width/200,0,0,c.height/190,0,0);
  g.fillStyle='#fff8df';g.fillRect(0,0,200,190);
  if(previous===id)g.drawImage(cached,0,32,200,133);
  g.font='bold 15px sans-serif';g.fillStyle='#1d423a';g.fillText(MoonRegions[id].name,8,22);
  g.fillText('탐험 '+RegionRules.percent(n)+'%   ↓ 귀환',12,183);
  function dot(x,y,color,r){g.beginPath();g.arc((x+.5)*6.66,32+(y+.7)*6.65,r,0,7);g.fillStyle=color;g.fill();g.lineWidth=2;g.strokeStyle='#fff';g.stroke()}
  MoonRegions[id].sites.forEach(([x,y],i)=>dot(x,y,i+1===n?'#f6af10':'#28584a',6));
  for(const p of CW05.remote.values())if(p.map===id&&Date.now()-p.last<4200)dot(p.rx,p.ry,'#5e45d2',4);
  dot(player.x,player.y,'#d23438',5);g.restore()
 }
 return {paint,mini};
})();
