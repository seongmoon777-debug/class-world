/* World positions use player coordinates. All guide UI is local and transient. */
const PlazaGuide=(()=>{
 const tower={x:41,y:31},home={x:31,y:31.65},guide={x:33,y:30.35};
 const lines=['여행지도를 보려면 날 눌러 봐!','오른쪽 길에 협동의 탑이 있어.','위쪽 길을 따라가면 교실이야.','레벨 3부터 봉림 숲에 갈 수 있어!'];
 const near=()=>currentMap==='plaza'&&Math.hypot(player.x-guide.x,player.y-guide.y)<=2.55&&player.y<32.35;
 const atTower=()=>currentMap==='plaza'&&Math.hypot(player.x-tower.x,player.y-tower.y)<2;
 const calm=matchMedia('(prefers-reduced-motion: reduce)');
 const host=document.createElement('button'),face=document.createElement('canvas'),speech=document.createElement('span'),name=document.createElement('b');
 host.type='button';host.id='plazaNarae';host.hidden=true;host.setAttribute('aria-label','도우미 나래와 대화 · 의창 여행지도');
 face.width=96;face.height=152;face.setAttribute('aria-hidden','true');
 host.append(face,speech,name);document.querySelector('#stage').append(host);
 host.onclick=()=>{if(currentMap==='plaza'&&window.MoonAtlas)MoonAtlas.atlas()};
 let last=-1,start=0,drawn=false;
 function fountain(t){
  const g=ctx;g.save();g.translate(31*TILE,29*TILE);
  function ring(x,y,w,h,color,stroke=false){
   g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);
   if(stroke){g.strokeStyle=color;g.lineWidth=2;g.stroke()}else{g.fillStyle=color;g.fill()}
  }
  ring(2,11,110,88,'#735b3d4d');ring(0,5,108,84,'#967653');ring(0,0,108,84,'#ead5a9');ring(0,-3,103,80,'#fffae6');
  ring(0,-2,93,71,'#217c92');ring(0,3,90,65,'#4fc0cf');ring(0,1,81,58,'#7adee0');
  for(let i=0;i<14;i++){
   const a=i*Math.PI/7;ring(100*Math.cos(a),77*Math.sin(a)-3,3.5,3,'#d7b679')
  }
  ring(0,7,29,13,'#267f91');ring(0,2,24,10,'#d4ba86');
  const stone=g.createLinearGradient(-16,0,16,0);
  stone.addColorStop(0,'#af9069');stone.addColorStop(.34,'#fff4da');stone.addColorStop(1,'#c8a36e');
  g.fillStyle=stone;g.fillRect(-15,-46,30,48);
  ring(0,-41,40,17,'#b79b6f');ring(0,-47,43,16,'#fff2d1');ring(0,-48,37,12,'#32acc4');
  g.lineCap='round';
  function jet(x,y,w,h,i){
   g.beginPath();g.moveTo(0,y);g.quadraticCurveTo(x*.66,y-h,x,w);
   g.lineWidth=5;g.strokeStyle='#49c3d7';g.stroke();
   g.lineWidth=2.4;g.strokeStyle='#f6ffff';g.stroke();
   const a=(t*.0014+i*.31)%1,r=1-a;
   ring(x*(a*a+1.32*r*a),r*r*y+2*r*a*(y-h)+a*a*w,3,4,'white');
   ring(x,w,6+7*a,2+4*a,'rgba(255,255,255,'+(1-a)+')',true)
  }
  for(const sign of [-1,1]){
   jet(sign*66,-48,6,18,sign+1);jet(sign*38,-48,42,7,sign+2);
   jet(sign*23,-53,-48,56,sign+3)
  }
  jet(0,-52,-49,82,5);ring(0,-57,8,6,'#e4ffff');
  g.restore()
 }
 function hide(){if(!host.hidden)host.hidden=true;last=-1}
 function render(){
  if(currentMap!=='plaza'){hide();return}
  const now=performance.now(),m=ctx.getTransform(),z=m.a/scale;
  const x=Math.round(((guide.x+.5)*TILE*m.a+m.e)/scale),y=Math.round(((guide.y+.7)*TILE*m.d+m.f)/scale);
  if(x>-100&&x<width+310&&y>-30&&y<height+250)fountain(calm.matches?420:now);
  if(x<17||x>width-17||y<42||y>height){hide();return}
  if(!drawn&&ROUND_SCHOOL.ready){
   face.getContext('2d').drawImage(roundAvatar({gender:'girl',hair:2,hairColor:1,cloth:3,battleHat:'gear-hat-3'},'down',0),0,0);drawn=true
  }
  if(last<0)start=now;
  const line=Math.floor((now-start)/5000)%lines.length;
  if(line!==last){speech.textContent=lines[line];last=line}
  const caption=near()?'나래 · E':'나래';
  if(name.textContent!==caption)name.textContent=caption;
  if(host.hidden)host.hidden=false;
  const h=Math.round(Math.max(54,Math.min(84,81*z)));
  host.style.height=h+'px';
  host.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-100%)';
  const offset=Math.min(Math.max(83,119-x),width-119-x);
  speech.style.left=(24+offset)+'px';
  speech.style.bottom=offset<40&&y>h+119?"calc(100% + 72px)":"calc(100% + 10px)";
  speech.hidden=y<h+48
 }
 return {tower,home,near,atTower,render,hide};
})();
