/* Coordinates match the embedded 1012 × 690 room art.
   Keep the original scene, hit areas and lesson text independent of typography. */
const MoonRoomType=(()=>{
 const family='"Noto Sans KR","Malgun Gothic","Apple SD Gothic Neo",sans-serif';
 const boards={
  lab:['대산 배움터','질문하고 실험하며 미래를 탐구해요','창작','생각',252,763,119],
  library:['봉림 도서관','마음에 든 문장을 골라 봐요','독서','탐구',258,760,124],
  gym:['팔룡 체육관','친구와 함께 신나게 운동해요','협동','도전',264,748,109]
 };
 const supports=room=>room==='classroom'||Object.hasOwn(boards,room);
 let last;
 function scope(room){
  if(last===room)return;
  last=room;
  document.body.classList.toggle('readingRoom',supports(room));
 }
 function paint(g,room,d,title){
  const classroom=room==='classroom';
  if(!supports(room))return;
  const m=g.getTransform(),z=m.a/d;
  const X=x=>Math.round(m.e+m.a*x)/d,Y=y=>Math.round(m.f+m.d*y)/d;
  const size=(n,min,max)=>Math.min(max,Math.max(min,Math.round(n*z)));
  g.save();g.setTransform(d,0,0,d,0,0);
  g.textAlign='center';g.textBaseline='middle';
  function box(x,y,w,h,r,color){
   g.fillStyle=color;g.beginPath();g.roundRect(x-w/2,y-h/2,w,h,r);g.fill()
  }
  function font(n,weight=600){g.font=weight+' '+n+'px '+family}
  function write(s,x,y,n,color='#fffdf2',weight=600){
   font(n,weight);g.fillStyle=color;g.fillText(s,x,y)
  }
  const mid=X(506);
  if(classroom){
   box(mid,Y(38),352*z,38*z,4,'#233c32');
   write('우리의 배움이 시작되는 곳',mid,Y(38),size(18,13,18),'#ffedbe',400);
   // Keep the lower edge of the chalkboard clear of the teacher.
   box(mid,Y(121),293*z,75*z,4,'#1b3b30');
   const heading=size(25,17,25),space=280*z;
   font(heading);
   const s=String(title||'오늘의 활동').trim()||'오늘의 활동';
   const rows=[''];
   for(const ch of s){
    const i=rows.length-1;
    if(g.measureText(rows[i]+ch).width<=space)rows[i]+=ch;
    else if(!i)rows.push(ch.trimStart());
    else{
     const a=Array.from(rows[1]);
     while(a.length&&g.measureText(a.join('')+'…').width>space)a.pop();
     rows[1]=a.join('')+'…';break;
    }
   }
   if(rows.length===1){
    write('오늘의 배움',mid,Y(101),size(18,13,17),'#fbe2a0',400);
    write(rows[0],mid,Y(136),heading);
   }else rows.forEach((row,i)=>write(row,mid,Y(121)+(i-.5)*(heading+3),heading));
   const n=size(16,12,16);
   font(n);g.fillStyle='#fffdf2';
   for(let i=0;i<30;i++){
    const x=X(142+146*(i%6)),y=Y(307+66*Math.floor(i/6));
    if(x<-20||y<-15||x>g.canvas.width/d+20||y>g.canvas.height/d+15)continue;
    box(x,y,n*2.1,n+3,4,'#2b483e');
    g.fillStyle='#fffdf2';g.fillText(String(i+1).padStart(2,'0'),x,y)
   }
  }else{
   const [name,note,left,right,lx,rx,by]=boards[room];
   box(mid,Y(132),342*z,97*z,5,'#14332f');
   write(name,mid,Y(115),size(30,19,30),'#ffebaf');
   let small=size(19,12,19);
   font(small,400);
   while(small>11&&g.measureText(note).width>326*z)font(--small,400);
   write(note,mid,Y(153),small,'#fffdf2',400);
   for(const [x,s] of [[lx,left],[rx,right]]){
    box(X(x),Y(by),80*z,42*z,2,'#364931');
    write(s,X(x),Y(by),size(19,13,19),'#fff1c9')
   }
   if(room==='library'){
    box(mid,Y(340),132*z,99*z,8,'#f6e2b8');
    write('독서 기록',mid,Y(319),size(22,14,20),'#294437');
    write('책 제목과',mid,Y(349),size(17,12,16),'#443626',400);
    write('나의 생각',mid,Y(373),size(17,12,16),'#443626',400)
   }
  }
  const y=Y(classroom?644:637),n=size(19,14,18);
  box(X(508),y,Math.max(47,53*z),Math.max(20,22*z),4,'#193d32');
  write('광장',X(508),y,n);
  g.restore()
 }
 return {paint,scope,supports}
})();
