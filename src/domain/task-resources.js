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
 const api={parse,limit};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 else root.MoonResources=api;
})(globalThis);
