/* Presentation only: move existing controls, retaining their actions and saved data. */
(()=>{'use strict';
if(new URLSearchParams(location.search).has('visit'))return;
const top=document.querySelector('.gameTop'),side=document.querySelector('.side'),toolbar=top?.querySelector('.villageToolbar');
if(!top||!side||!toolbar)return;
document.body.classList.add('villageShell');
const make=(tag,cls,text='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=text;return e;};
const dock=make('nav','villageDock');dock.setAttribute('aria-label','주요 메뉴');document.body.append(dock);
const menu=make('dialog','villageMenu');menu.setAttribute('aria-label','마을의 모든 활동');document.body.append(menu);
const heading=make('div','villageMenuHeading'),title=make('h2','','마을에서 무엇을 할까요?'),close=make('button','shellClose','닫기 ×');close.type='button';close.onclick=()=>menu.close();heading.append(title,close);menu.append(heading);
const copy=make('p','','친구와 함께하거나, 나만의 시간을 보내요.');menu.append(copy);
const grid=make('div','villageMenuGrid');menu.append(grid);
const originals=[...toolbar.querySelectorAll(':scope > button')];
const tasks=originals.find(b=>b.textContent.includes('과제'));
const bag=originals.find(b=>b===panelToggle);
const adventure=originals.find(b=>b.textContent.includes('탐험'));
const life=[...top.querySelectorAll(':scope > button')].find(b=>b.textContent.includes('생활'));
const paths={tasks:'M5 5h14v16H5z M9 3h6v4H9z M9 12h6 M9 16h4',bag:'M6 8h12l2 13H4z M9 8V5a3 3 0 0 1 6 0v3 M9 13h6',adventure:'M12 2l8 18-8-4-8 4z M12 7v9',life:'M12 21v-9 M12 15C3 16 2 8 3 5c7-1 10 4 9 10z M12 12c0-6 4-9 9-9 1 6-3 10-9 9',more:'M4 6h16 M4 12h16 M4 18h16'};
function dockButton(original,label,key){if(!original)return;const b=make('button','dockItem');b.type='button';b.dataset.section=key;b.setAttribute('aria-label',label);b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[key]+'"/></svg><span>'+label+'</span>';b.onclick=()=>{menu.close();original.click();};dock.append(b);return b;}
// Original controls stay connected so existing render functions can update them.
const sources=make('div','shellSources');sources.hidden=true;document.body.append(sources);
for(const b of [tasks,bag,adventure,life])if(b)sources.append(b);
const taskButton=dockButton(tasks,'오늘 할 일','tasks');dockButton(bag,'가방','bag');dockButton(adventure,'모험','adventure');dockButton(life,'생활','life');
const more=dockButton({click:()=>menu.showModal()},'더보기','more');more.setAttribute('aria-haspopup','dialog');
for(const b of [...top.querySelectorAll(':scope > button'),...toolbar.querySelectorAll(':scope > button')])grid.append(b);
const details=toolbar.querySelector('.campusMore');if(details){details.open=true;details.querySelector('summary').textContent='설정과 도움말';grid.append(details);}
toolbar.remove();
for(const e of document.querySelectorAll('.worldNav,.schoolHelp'))grid.append(e);
grid.addEventListener('click',e=>{if(e.target.closest('button'))menu.close();});
menu.addEventListener('click',e=>{if(e.target===menu){const r=menu.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)menu.close();}});
const sideClose=make('button','shellClose sideClose','닫기 ×');sideClose.type='button';sideClose.onclick=()=>schoolPanelOpen(false);side.prepend(sideClose);
const previous=schoolPanelOpen;schoolPanelOpen=function(open){const result=previous(open);side.inert=!open;taskButton?.setAttribute('aria-expanded',String(!!open));if(!open&&side.contains(document.activeElement))taskButton?.focus();return result;};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]')&&document.body.classList.contains('cwUiOpen'))schoolPanelOpen(false);});
schoolPanelOpen(false);
document.querySelector('.brand h1').textContent='문스쿨 모험마을';
const eyebrow=document.querySelector('.brand .eyebrow');if(eyebrow)eyebrow.textContent='작은 모험, 매일의 성장';
document.title='문스쿨 | 작은 모험, 매일의 성장';
})();