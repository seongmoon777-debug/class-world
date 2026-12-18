/* Only the server advances through. An unchanged receipt belongs to the
   original requester, even if a second device receives the same snapshot. */
(function(root){
 'use strict';
 function advance(old,request){
  const {kind,through,paid,token}=request;
  if(!['attendance','level'].includes(kind)||!Number.isSafeInteger(through)||
     !Number.isSafeInteger(paid)||paid<0||paid>through||!token)throw Error('보상 기록을 확인해 주세요.');
  if(old&&old.through>=through)return;
  const floor=kind==='attendance'?through-1:1;
  return {through,from:Math.max(floor,paid,old?.through||0),token};
 }
 function amount(request,receipt){
  if(!receipt||receipt.token!==request.token||receipt.through!==request.through)return 0;
  const units=receipt.through-Math.max(request.paid,receipt.from);
  if(!Number.isSafeInteger(units)||units<=0)return 0;
  return request.kind==='attendance'?5:10*units;
 }
 const api={advance,amount};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 else root.MoonRewardClaims=api;
})(globalThis);
