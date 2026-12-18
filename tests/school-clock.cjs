const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const clock=require('../src/platform/school-clock.js'),pets=require('../animal-friends-core.js');
const source=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const key=source('school.js').split('\n').find(line=>line.startsWith('const schoolToday ='));
const campus=source('campus.js');
const attendance=campus.slice(campus.indexOf('function campusAttendance('),campus.indexOf('function campusBuy('));
const before=Date.parse('2026-12-31T14:59:59.999Z');
let now=before;
const p={attendance:{},animalFriends:{owned:{'friend-01':{}}}},s={rewards:{},coins:{}};
const attend=Function('globalThis','campusTransaction',key+'\n'+attendance+'\nreturn campusAttendance')({MoonSchoolClock:{dateKey:()=>clock.dateKey(now)}},fn=>fn(p,s,'demo'));
for(const [ms,day] of [[before,'2026-12-31'],[before+1,'2027-01-01'],[Date.parse('2024-02-28T15:00:00Z'),'2024-02-29']]){
 assert.equal(clock.dateKey(ms),day);
 assert.equal(pets.dayNumber(ms),Math.floor((ms+32400000)/86400000));
}
for(let i=0;i<30;i++){
 now=i===0?before:before+1+(i-1)*86400000;
 attend('😐 보통이에요','');attend('😐 보통이에요','수정');
 assert.equal(s.coins.demo,5*(i+1));
 if(i<5){assert.ok(!pets.feed(p,'friend-01','meal',now).error);assert.ok(pets.feed(p,'friend-01','meal',now).error);}
}
assert.equal(pets.growth(p.animalFriends,'friend-01',now).bond,50);
assert.equal(Object.keys(p.attendance).length,30);
console.log('KST boundaries, legacy keys and 30 daily rewards OK');
