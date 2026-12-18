/* Seoul calendar for existing local records. No storage or reward writes. */
(function(root){
 'use strict';
 const DAY=86400000,KST=9*3600000;
 const dayNumber=(ms=Date.now())=>Math.floor((Number(ms)+KST)/DAY);
 const dateKey=(ms=Date.now())=>new Date(dayNumber(ms)*DAY).toISOString().slice(0,10);
 function watch(host,read=Date.now){
  let last=dateKey(read()),timer;
  function check(){
   const ms=read(),today=dateKey(ms);
   host.clearTimeout(timer);
   timer=host.setTimeout(check,Math.max(1,(dayNumber(ms)+1)*DAY-KST-ms));
   if(today===last)return;
   last=today;
   host.dispatchEvent(new CustomEvent('moon-day-change',{detail:today}));
  }
  function visible(){if(!host.document.hidden)check();}
  host.addEventListener('focus',check);
  host.addEventListener('pageshow',check);
  host.document.addEventListener('visibilitychange',visible);
  check();
  return ()=>{
   host.clearTimeout(timer);
   host.removeEventListener('focus',check);
   host.removeEventListener('pageshow',check);
   host.document.removeEventListener('visibilitychange',visible);
  };
 }
 if(typeof module!=='undefined'&&module.exports)module.exports={dayNumber,dateKey,watch};
 else{root.MoonSchoolClock=Object.freeze({dayNumber,dateKey});watch(root);}
})(globalThis);
