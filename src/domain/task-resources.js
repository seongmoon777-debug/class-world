/* Plain-text assignment resources. No network, HTML or database writes. */
(function(root){
 'use strict';
 const limit=5;
 const videoHosts=new Set(['youtube.com','www.youtube.com','m.youtube.com','music.youtube.com','youtu.be']);
 function parse(text){
  const items=[],seen=new Set();
  let rejected=0;
  const candidates=String(text||'').match(/(?:https?:\/\/|www\.)[^\s<>"“”‘’]+/gi)||[];
  for(let raw of candidates){
   raw=raw.replace(/[.,!?;:。。，、！？」』'…]+$/u,'');
   for(const [open,close] of [['(',')'],['[',']'],['{','}']]){
    while(raw.endsWith(close)&&raw.split(close).length>raw.split(open).length)raw=raw.slice(0,-1);
   }
   try{
    if(!/^https:\/\/[^/\\?#]/i.test(raw)||/[\\\u0000-\u001f\u007f]/.test(raw))throw Error();
    const url=new URL(raw);
    if(url.protocol!=='https:'||url.username||url.password||!url.hostname.includes('.')||url.hostname.endsWith('.'))throw Error();
    if(seen.has(url.href))continue;
    seen.add(url.href);
    const video=!url.port&&videoHosts.has(url.hostname);
    items.push({href:url.href,host:url.host,video});
   }catch{rejected++;}
  }
  return {items:items.slice(0,limit),extra:Math.max(0,items.length-limit),rejected};
 }
 function embed(href){
  let url;
  try{url=new URL(href);}catch{return '';}
  if(url.protocol!=='https:'||url.port||url.username||url.password||!videoHosts.has(url.hostname))return '';
  const id=url.hostname==='youtu.be'?url.pathname.slice(1):url.pathname==='/watch'?url.searchParams.get('v'):url.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]+)\/?$/)?.[1];
  if(!id||!/^[-\w]{11}$/.test(id))return '';
  const stamp=url.searchParams.get('start')||url.searchParams.get('t')||'';
  const parts=/^(?:(\d{1,3})h)?(?:(\d{1,5})m)?(?:(\d{1,6})s?)?$/.exec(stamp);
  const start=parts?3600*Number(parts[1]||0)+60*Number(parts[2]||0)+Number(parts[3]||0):0;
  return 'https://www.youtube-nocookie.com/embed/'+id+'?playsinline=1'+(start?'&start='+start:'');
 }
 const api={parse,limit,embed};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 else root.MoonResources=api;
})(globalThis);
