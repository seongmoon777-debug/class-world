/* Keep earned growth separate from removable title, relic and clothing bonuses. */
(()=>{'use strict';if(new URLSearchParams(location.search).has('visit'))return;
function breakdown(name=actorName()){const total=campusStats(name),person=campusPerson(name),relic=MoonJourneyCore.bonuses(person.journey),gear=MoonEquipmentCore.bonuses(person.equipment),tower=MoonTower.snapshot(),title=name===actorName()&&tower.session.connected?MoonTowerCore.getTitle(tower.tower,tower.equipped):null;return Object.fromEntries(Object.entries(total).map(([key,value])=>{const bonus=(relic[key]||0)+(gear[key]||0)+(MoonTowerCore.titleBonuses(title)[key]||0);return [key,{base:value-bonus,bonus,total:value}];}));}
function render(){const values=Object.entries(breakdown());document.querySelectorAll('.growthChip').forEach((card,i)=>{const [key,value]=values[i]||[];if(!value)return;const number=card.querySelector('strong');if(!number)return;number.replaceChildren();cw09El('span','statBase',String(value.base),number);if(value.bonus)cw09El('span','statBonus','(+'+value.bonus+')',number);card.setAttribute('aria-label',CAMPUS_STATS[key]+' · 기본 '+value.base+' · 장착 보너스 '+value.bonus+' · 합계 '+value.total);});const guide=document.querySelector('.statGuide');if(guide&&!guide.querySelector('.statBonusHelp'))cw09El('p','statBonusHelp','기본 능력치 옆 (+)는 호칭·유물·장비 보너스예요.',guide);}
const growth=MoonGrowth.render;MoonGrowth.render=function(...args){const r=growth(...args);render();return r;};const coin=updateCoin;updateCoin=function(...args){const r=coin(...args);render();return r;};document.addEventListener('change',event=>{if(['role','studentChoice'].includes(event.target.id))render();});
const style=cw09El('style');style.textContent='.growthChip{grid-template-columns:minmax(0,1fr) auto!important}.growthChip strong{display:flex;align-items:center;gap:2px;width:auto!important;white-space:nowrap}.statBonus{color:#9edaca;font-size:8px;font-weight:600}.statBase{font-variant-numeric:tabular-nums}@media(max-width:600px){.growthChip{grid-template-columns:1fr!important;gap:1px!important;padding:4px 2px!important}.growthChip .statBody{grid-column:1}.growthChip .statName{text-align:center;line-height:11px}.growthChip strong{grid-column:1!important;justify-content:center;line-height:11px!important;font-size:9px!important}.growthChip .statMeter{display:none}.statBonus{font-size:8px}}';style.textContent+=`
.growthDashboard .growthSix{container-type:inline-size}
.growthDashboard .growthChip .statName{display:inline-flex;align-items:center;gap:4px;line-height:18px}
.growthDashboard .growthChip .statIcon{display:inline-block;font:15px/18px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif;flex:none}
.growthDashboard .growthChip strong{justify-content:flex-end}
@container (max-width:620px){
 .growthDashboard .growthChip{grid-template-columns:1fr!important;gap:1px!important;padding:3px 1px!important}
 .growthDashboard .growthChip .statBody{align-items:center}
 .growthDashboard .growthChip strong{grid-column:1!important;justify-content:center}
 .growthDashboard .growthChip .statName{gap:2px}
 .growthDashboard .growthChip .statIcon{font-size:13px}
 .growthDashboard .growthChip .statMeter{display:none}
}
@container (max-width:275px){
 .growthDashboard .growthChip .statName{flex-direction:column;gap:0}
}
`;document.head.append(style);window.MoonStatDisplay={breakdown,render};render();
})();
