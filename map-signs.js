/* World coordinates in, crisp screen-sized type out. No change to collision or zoom. */
const MoonSigns=(()=>{
 const family='"Malgun Gothic","Apple SD Gothic Neo","Noto Sans KR",sans-serif';
 function sign(x,y,text,opt={}){
  const m=ctx.getTransform(),d=scale||1,z=m.a/d;
  const px=Math.round(m.a*x+m.e),py=Math.round(m.d*y+m.f);
  if(px < -150*d||px>ctx.canvas.width+150*d||py < -60*d||py>ctx.canvas.height+60*d)return;
  const size=Math.round(Math.min(opt.max||18,Math.max(opt.min||14,(opt.size||18)*z)));
  const lines=Array.isArray(text)?text:[text],pad=opt.pad||7;
  ctx.save();ctx.setTransform(d,0,0,d,px,py);
  ctx.font='600 '+size+'px '+family;ctx.textAlign='center';ctx.textBaseline='middle';
  const limit=opt.limit||198;
  let w=0;
  const labels=lines.map(value=>{
   let s=String(value),tail=opt.tail||'';
   if(ctx.measureText(s+tail).width>limit){
    const chars=Array.from(s);
    while(chars.length&&ctx.measureText(chars.join('')+'…'+tail).width>limit)chars.pop();
    s=chars.join('')+'…';
   }
   w=Math.max(w,ctx.measureText(s+tail).width);return s+tail;
  });
  w=Math.ceil(w/2+pad)*2;
  const step=size+4,h=Math.ceil((step*labels.length+4)/2)*2;
  ctx.beginPath();ctx.roundRect(-w/2,-h/2,w,h,5);
  ctx.fillStyle=opt.bg||'#fffbea';ctx.fill();
  ctx.lineWidth=opt.border||1;ctx.strokeStyle=opt.edge||'#896537';ctx.stroke();
  ctx.fillStyle=opt.color||'#163b30';
  labels.forEach((s,i)=>ctx.fillText(s,0,Math.round((i-(labels.length-1)/2)*step)));
  ctx.restore();
 }
 const dark={bg:'#204638',color:'#ffffff',edge:'#f5dea2'};
 return {sign,dark,family};
})();
