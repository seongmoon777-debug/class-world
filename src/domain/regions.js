(function(root){
 'use strict';
 const regions=typeof module!=='undefined'&&module.exports?require('../../data/regions'):root.MoonRegions;
 const has=id=>Object.hasOwn(regions,id);
 const progress=(p,id)=>p.regions?.[id]||0;
 const percent=n=>[0,0,33,67,100][n];
 const canEnter=(id,level)=>has(id)&&level>=regions[id].level;
 const near=(x,y,a,b)=>Math.hypot(x-a,y-b)<=1.55;
 function solid(id,x,y){
  if(x<1||x>28||y<2||y>18.5)return true;
  if(id==='junam')return !(Math.abs(x-15)<1.28||Math.abs(y-11)<1.16||Math.hypot(x-15,y-16)<3||Math.hypot(x-15,y-4)<2.6||[5,24].some(a=>Math.hypot(x-a,y-11)<2));
  return Math.abs(y-7.5)<1.12&&Math.abs(x-15)>1.25;
 }
 function advance(p,a){
  const {id,level,x,y,stats,answer}=a;
  if(!canEnter(id,level))return {error:'입장 조건을 확인해 주세요.'};
  const n=progress(p,id),r=regions[id];
  if(a.visit){
   if(!n){p.regions||={};p.regions[id]=1}
   return {visited:true};
  }
  if(n!==a.stage||!n||n>=4)return {error:'여행지도를 다시 확인해 주세요.'};
  const [sx,sy,name,icon,q,answers,correct,hint,key,threshold]=r.sites[n-1];
  if(!near(x,y,sx,sy))return {error:'표지 가까이 다가가세요.'};
  if(answer==='skill'?!(stats[key]>=threshold):answers.length?answer!==correct:!(answer==='catch'&&a.bite))return {error:hint};
  p.regions[id]=n+1;
  if(n===3){
   p.journey||={};p.journey.items||=[];
   const item='regional-'+id;
   if(!p.journey.items.includes(item))p.journey.items.push(item);
   return {relic:r.relic[0]};
  }
  return {next:r.sites[n][2]};
 }
 const api={has,progress,percent,canEnter,near,solid,advance};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.RegionRules=api;
})(globalThis);
