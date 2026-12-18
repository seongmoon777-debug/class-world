/* One set of layered shapes for shop thumbnails and worn gear. */
const MoonGearArt=(()=>{
 const colors=['#b97843','#389967','#6861cb','#bc5189','#299ab2','#db8d21','#8362be','#6388a8','#ef8038','#e8a320','#379658','#25aec4','#6eb1e5','#5951bb','#df5539','#c57ad0'];
 function draw(g,item,side=false,back=false,worn=false){
  const i=item.index,k=item.drawIndex??i,c=colors[i]||item.color;
  g.save();g.lineJoin=g.lineCap='round';
  function shade(col,n){return 'rgb('+col.match(/../g).map(x=>Math.round(n>0?parseInt(x,16)*(1-n)+255*n:parseInt(x,16)*(1+n))).join(',')+')'}
  function grad(col,metal=false,x=2,w=44){
   const a=g.createLinearGradient(x,6,x+w,13);
   (metal?[-.34,.38,.85,.12,-.22,.48,-.38]:[-.2,.36,.07,-.07,-.4]).forEach((v,j)=>a.addColorStop(j/(metal?6:4),shade(col.slice(1),v)));return a;
  }
  const ink=shade(c.slice(1),-.58),gold=grad('#ffbe39',true),deep='#734122',light='#fff3c2',shadow='#20173742',metal=[6,7,9,12].includes(i),base=grad(c,metal);
  function p(d,f,s=ink,w=1.5){
   const path=new Path2D(d);if(f){g.fillStyle=f;g.fill(path)}
   if(s){g.lineWidth=w;g.strokeStyle=s;g.stroke(path)}
  }
  function line(d,s=light,w=1.5){p(d,null,s,w)}
  function gem(x,y,r){
   g.save();g.translate(x,y);g.scale(r/5,r/5);
   p('M0 -6 5 0 0 6 -5 0Z',gold,deep,1);
   p('M0 -4 3 0 0 4 -3 0Z',i%2?'#1ba9aa':'#ce3853',null);
   p('M0 -4 0 0 -3 0Z','#fffc',null);g.restore()
  }
  const face=side?34:24;
  if(item.kind==='hat'){
   if([7,9,15].includes(i)){
    p('M6 33 3 10 15 20 24 5 33 20 45 10 42 33Q24 40 6 33Z',gold,deep);
    p('M7 29 6 17 16 24 24 11 32 24 42 17 41 29Z',base);
   }else if([2,5,13].includes(i)){
    p('M8 33Q16 1 34 4L40 13 30 11 40 33Z',base);
    line('M16 22Q21 8 30 8','#ffffff94',2.5);
   }else if(i===1){
    p('M21 15 20 8 26 7 26 15Z',gold,deep);
    p('M8 34C-9 17 27 3 41 19Q50 27 39 34Z',base);
   }else{
    if(i===12)p('M19 13Q15 2 25 3T29 14Z','#fff7df');
    p('M6 34Q3 11 23 10Q44 9 42 34Z',base);
    line('M11 25Q13 15 21 14','#ffffff94',2.6);
    if(metal)line('M25 11Q30 18 29 30',gold,4);
   }
   p('M6 26Q24 31 42 26L42 34Q24 40 6 34Z',i===12?'#fff7df':gold,deep);
   if([0,2,3,5,10,11,13,14].includes(i)){
    p('M2 33Q23 39 46 33L45 37Q23 46 3 37Z',base);
    line('M4 34Q22 40 44 34',light,1.4)
   }
   if([3,8,10,11,14].includes(i)){
    p('M11 31Q-1 18 8 5Q19 12 15 18L12 17 16 22Z',i===10?'#a6df56':'#ffeab5');
    line('M12 28 8 10',ink,1)
   }
   if(i===15){p('M12 18Q0 0 10 2L18 19M30 19Q39 -5 41 5L37 19Z','#fff1ed',ink)}
   if(!back)gem(face,30,6);
  }else if(item.kind==='cloth'){
   const cape=[1,2,6,10,13,14].includes(i),armor=[4,7,9].includes(i);
   p(cape?'M12 6 36 6 46 43Q25 48 2 43Z':'M12 6 36 6 42 41Q25 46 6 41Z',base);
   p('M12 8Q18 20 13 41L7 41ZM36 9 41 41 34 42Q38 31 36 9Z',shadow,null);
   line('M8 39Q25 43 40 39',gold,2);
   if(!back){
    line('M'+face+' 13V40',gold,2);
    p('M8 28Q24 32 40 28L41 33Q24 37 7 33Z','#684333','#452c29',1);
    gem(face,32,4);
    if(armor)for(const y of [16,22])line('M10 '+y+'q15 9 28 0',light,2)
   }else gem(24,23,8);
   p('M4 19 9 7 17 4Q24 12 31 4L39 7 44 19Q35 22 24 16Q13 22 4 19Z',armor?grad('#a0c2d3',true):base);
   line('M6 17Q13 20 24 14Q35 20 42 17',gold,2);
   line('M14 6Q24 17 34 6',i===12?'white':light,3);
   if(!back)gem(face,14,5)
  }else if(item.kind==='shoes'){
   const toe=side||!worn;
   p('M7 10H32L31 24Q'+(toe?'46 25 45':'40 26 40')+' 38Q26 44 5 39Z',base);
   p('M5 35Q26 40 '+(toe?'45':'40')+' 34V40Q25 46 5 41Z','#ffefce',deep,2);
   p('M4 7Q18 11 34 7V15Q18 20 4 15Z',i===12?'white':gold,deep);
   if(i===7||i===9)line('M7 22Q19 26 31 22',gold,4);
   if(!back){line('M17 21h13m-13 5h13',light,2.5);line('M23 32q6-3 11-1','#ffffffa0',3)}
   if([2,6,13,15].includes(i))p('M14 29Q4 26 2 17L14 21Z',light);
  }else{
   if(k===4){
    p('M14 2Q47 24 14 46Q37 24 14 2Z',base);
    line('M14 3 10 24 14 45','#fff3cf',1.5);
    line('M6 24H40',deep,2);p('M42 24 34 20V28Z',gold,deep,1);gem(28,24,4)
   }else if(k===8){
    p('M9 10 36 5 40 37 13 43Z',light,deep);
    p('M7 7 35 3 38 35 10 40Z',base);
    line('M13 7 16 38M18 10 31 8 33 30 20 33Z',gold,2);gem(25,20,7)
   }else{
    line('M24 13V44',deep,5);line('M23 13V43',gold,2);
    if([1,3,6].includes(k)){
     p('M12 8Q23 28 36 8Q33 22 24 23Q15 22 12 8Z',gold,deep);
     p('M24 2 32 9 29 15 24 18 17 14 16 8Z',grad(c,true,16,16));
     line('M19 10 23 6','white',2);
     if(i===11)line("M18 18Q7 16 10 6M30 18Q41 16 38 6","#ff845d",3);
     if(i===10)p('M22 23Q9 26 9 16Z','#82dc56')
    }else{
     const w=k===7?8:k===2?7:5,y=k===2?11:2,h=k===7?19:32;
     p('M24 '+y+'l'+w+' 9L28 '+h+'H20L'+(24-w)+' '+(y+9)+'Z',grad(i===0?c:i===9?'#ffc33f':'#a7dbed',true,17,14));
     line('M24 '+(y+4)+'V'+(h-2),'white',1.4);
     p('M13 28 24 31 35 28 33 34 15 34Z',gold,deep);gem(24,32,4)
    }
   }
  }
  g.restore()
 }
 function icon(item){
  const el=document.createElement('canvas');el.width=el.height=96;
  el.style.cssText='display:inline-block;position:static;background:transparent;image-rendering:auto;width:36px;height:36px;flex:none;vertical-align:middle';
  el.setAttribute('aria-hidden','true');const g=el.getContext('2d');g.scale(2,2);
  g.fillStyle='#44301e20';g.beginPath();g.ellipse(24,43,16,3,0,0,Math.PI*2);g.fill();
  if(item.kind==='weapon'&&![4,8].includes(item.drawIndex??item.index)){g.translate(24,24);g.rotate(.65);g.translate(-24,-24)}
  draw(g,item);return el
 }
 function wear(g,{hat,cloth,shoes,weapon},side,back,pose){
  function place(item,x,y,w,h,angle=0){
   g.save();g.translate(x,y);g.rotate(angle);g.scale(w/48,h/48);g.translate(-24,-24);
   draw(g,item,side,back,true);g.restore()
  }
  if(cloth)place(cloth,48,82,side?37:49,48);
  if(hat)place(hat,48,13,side?68:76,33);
  if(shoes)for(const sign of [-1,1]){
   const swing=pose.wave*sign;
   place(shoes,48+(side?sign*3+swing*pose.stride+2:sign*10+swing*2),139-Math.max(0,swing)*pose.lift,side?25:22,20)
  }
  if(weapon){
   const k=weapon.drawIndex??weapon.index,swing=-pose.wave;
   const x=side?51+swing*pose.stride*1.05:71;
   const y=103-pose.bend-Math.max(0,swing)*pose.lift*.7;
   if(k===4)place(weapon,x-3,y,38,46);
   else if(k===8)place(weapon,x+3,y-6,30,35,-.16);
   else place(weapon,x+5,y-16,41,57,.29);
   if(k!==8){g.save();g.fillStyle="#ffca99";g.beginPath();g.ellipse(x+1,y,4,4.5,0,0,Math.PI*2);g.fill();g.restore()}
  }
 }
 return {icon,wear};
})();
