/* Reuse the existing grounded running gait and movement state. */
(()=>{'use strict';
schoolRunRefresh=function(){
 runButton.textContent=CW_MOVE.running?'🏃 달리기 · R':'🚶 걷기 · R';
 runButton.title='R: 걷기/달리기 전환 · Shift: 누르는 동안 달리기';
 runButton.setAttribute('aria-pressed',String(CW_MOVE.running));
};
document.addEventListener('keydown',e=>{
 if(e.code!=='KeyR'&&e.key?.toLowerCase()!=='r')return;
 if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||schoolTyping()||document.querySelector('dialog[open],#creatorOverlay.open'))return;
 e.preventDefault();CW_MOVE.toggle=!CW_MOVE.toggle;schoolRunRefresh();
},true);
schoolRunRefresh();
if(movementHelp)movementHelp.textContent='방향키·WASD 또는 조이스틱으로 이동해요. R로 달리기를 켜고 꺼요. Shift를 누르며 달릴 수도 있어요. 문 앞에서 E로 출입해요.';
})();