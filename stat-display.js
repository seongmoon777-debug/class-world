/* Keep earned growth separate from removable title, relic and clothing bonuses. */
(()=>{'use strict';if(new URLSearchParams(location.search).has('visit'))return;
// Fixed artwork, independent of the system emoji font.
const artwork={
 observation:'<path stroke="#71402a" stroke-width="5" d="m15 15 6 6"/><path stroke="#ef9953" d="m15 15 6 6"/><circle cx="10" cy="10" r="7.6" fill="#92e2ff" stroke="#225478"/><path stroke="white" d="M6 10q0-3 3-4"/>',
 persistence:'<path fill="#a78bf5" stroke="#50388d" d="M12 2 21 5v6q0 7-9 11-9-4-9-11V5Z"/><path fill="#644bc3" stroke="none" d="M12 4v16q7-4 7-9V6Z"/><path stroke="white" d="m8 11 3 3 5-6"/>',
 cooperation:'<g stroke="#1a6561" fill="#50cdb4"><path d="M2 20v-2a6 6 0 0 1 12 0v2Z"/><circle cx="8" cy="8" r="4.2"/></g><g stroke="#834b20" fill="#ffbb56"><path d="M11 21v-2a5.5 5.5 0 0 1 11 0v2Z"/><circle cx="16.5" cy="10" r="3.8"/></g>',
 knowledge:'<g stroke="#224a87"><path fill="#70b4ff" d="M2 4q6-1 10 2 4-3 10-2v15q-6-1-10 2-4-3-10-2Z"/><path d="M12 6v15"/></g><path stroke="white" d="m5 9 4 1m-4 3 4 1m6-4 4-1m-4 5 4-1"/>',
 creativity:'<path stroke="#96520f" fill="#ffda38" d="M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9Z"/><path stroke="#6a5042" d="M9 19h6m-5 3h4"/><path stroke="#fff" d="M8 8q0-3 3-3"/><path stroke="#e1830a" d="m2 3 1 1m18 0 1-1M1 10h1m20 0h1"/>',
 vitality:'<path fill="#ff6478" stroke="#982841" d="M12 21C9 18 2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-7 10-10 13Z"/><path stroke="#fff" d="M5 8q0-2 2-2"/>'
};
function paintIcon(card,key){
 const label=card.querySelector('.statName');
 if(!label||!artwork[key])return;
 let icon=label.querySelector('.statIcon');
 if(!icon){icon=document.createElement('span');icon.className='statIcon';label.prepend(icon);}
 if(icon.dataset.stat===key)return;
 icon.setAttribute('aria-hidden','true');
 icon.dataset.stat=key;
 icon.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">'+artwork[key]+'</svg>';
}
function breakdown(name=actorName()){const total=campusStats(name),person=campusPerson(name),relic=MoonJourneyCore.bonuses(person.journey),gear=MoonEquipmentCore.bonuses(person.equipment),tower=MoonTower.snapshot(),title=name===actorName()&&tower.session.connected?MoonTowerCore.getTitle(tower.tower,tower.equipped):null;return Object.fromEntries(Object.entries(total).map(([key,value])=>{const bonus=(relic[key]||0)+(gear[key]||0)+(MoonTowerCore.titleBonuses(title)[key]||0);return [key,{base:value-bonus,bonus,total:value}];}));}
function render(){const values=Object.entries(breakdown());document.querySelectorAll('.growthChip').forEach((card,i)=>{const [key,value]=values[i]||[];if(!value)return;paintIcon(card,key);const number=card.querySelector('strong');if(!number)return;number.replaceChildren();cw09El('span','statBase',String(value.base),number);if(value.bonus)cw09El('span','statBonus','(+'+value.bonus+')',number);card.setAttribute('aria-label',CAMPUS_STATS[key]+' · 기본 '+value.base+' · 장착 보너스 '+value.bonus+' · 합계 '+value.total);});const guide=document.querySelector('.statGuide');if(guide&&!guide.querySelector('.statBonusHelp'))cw09El('p','statBonusHelp','기본 능력치 옆 (+)는 호칭·유물·장비 보너스예요.',guide);}
const growth=MoonGrowth.render;MoonGrowth.render=function(...args){const r=growth(...args);render();return r;};const coin=updateCoin;updateCoin=function(...args){const r=coin(...args);render();return r;};document.addEventListener('change',event=>{if(['role','studentChoice'].includes(event.target.id))render();});
const style=cw09El('style');style.textContent='.growthChip{grid-template-columns:minmax(0,1fr) auto!important}.growthChip strong{display:flex;align-items:center;gap:2px;width:auto!important;white-space:nowrap}.statBonus{color:#9edaca;font-size:8px;font-weight:600}.statBase{font-variant-numeric:tabular-nums}@media(max-width:600px){.growthChip{grid-template-columns:1fr!important;gap:1px!important;padding:4px 2px!important}.growthChip .statBody{grid-column:1}.growthChip .statName{text-align:center;line-height:11px}.growthChip strong{grid-column:1!important;justify-content:center;line-height:11px!important;font-size:9px!important}.growthChip .statMeter{display:none}.statBonus{font-size:8px}}';style.textContent+=`
.growthDashboard .growthSix{container-type:inline-size}
.growthDashboard .growthChip .statName{display:inline-flex;align-items:center;gap:4px;line-height:18px}
.growthDashboard .growthChip .statIcon{display:inline-flex!important;width:20px;height:20px;flex:none}
.statIcon svg{display:block;width:100%;height:100%}
:root body.villageShell .growthChip .statBonus{color:#246953}
:root body.villageShell .growthDashboard .growthChip{padding:5px 4px!important;gap:2px!important}
.growthDashboard .growthChip .statText{white-space:nowrap}
.growthDashboard .growthChip strong{justify-content:flex-end}
@container (max-width:760px){
 .growthDashboard .growthChip{grid-template-columns:1fr!important;gap:1px!important;padding:3px 1px!important}
 .growthDashboard .growthChip .statBody{align-items:center}
 .growthDashboard .growthChip strong{grid-column:1!important;justify-content:center}
 .growthDashboard .growthChip .statName{gap:2px}
 .growthDashboard .growthChip .statIcon{width:17px;height:17px}
 .growthDashboard .growthChip .statMeter{display:none}
}
@container (max-width:340px){
 .growthDashboard .growthChip .statName{flex-direction:column;gap:0}
}
`;document.head.append(style);window.MoonStatDisplay={breakdown,render};render();
})();
