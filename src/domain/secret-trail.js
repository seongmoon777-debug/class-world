/* Stage is the only persistent field. The pond, movement and collected lights belong to one run. */
(function(root){
 'use strict';
 const level=2,reward=3;
 const steps=[
  {room:'plaza',place:'의창 마을',title:'사라진 반딧불',story:'나는 물길을 지키는 초롱이야. 바람에 반딧불 세 마리가 길을 잃었어. 함께 집을 찾아 줄래?'},
  {room:'library',place:'봉림 도서관',title:'사서의 생태 수첩',story:'반딧불은 빛으로 서로 신호를 보낸대. 친구들의 신호가 잘 보일 곳은 어디일까?',answers:['가로등 아래','어두운 갈대밭','불 켜진 운동장'],correct:1,hint:'주변이 어두우면 작은 빛이 더 잘 보여.'},
  {room:'gym',place:'팔룡 체육관',title:'코치의 징검다리',story:'습지의 징검다리는 세 걸음씩 반복돼. 왼발, 왼발, 오른발, 왼발, 왼발… 다음은?',answers:['왼발','두 발 모으기','오른발'],correct:2,hint:'처음 세 걸음과 다음 세 걸음을 비교해 봐.'},
  {room:'plaza',place:'의창 마을',title:'주남 비밀 습지',story:'어두운 갈대밭에 발자국이 나타났어! 반딧불 셋을 찾아 오른쪽 위 둥지로 데려다줘.'}
 ];
 // 7 by 5 stepping stones. Every opening connects to the nest at 6.
 const routes=[
  ['...#...','.#...#.','...#...','.#.#.#.','...#...'],
  ['.....#.','.###.#.','...#...','.#...#.','...#...'],
  ['.#.....','...###.','.#.....','.#.###.','...#...']
 ];
 const stage=p=>p.secretTrail??0;
 const step=p=>steps[Math.min(stage(p),3)];
 function start(index){
  const tiles=routes[index].join('');
  const targets=[[0,18,34],[2,14,32],[4,16,34]][index];
  return {tiles,targets,at:28,found:[]};
 }
 function move(run,to){
  if(!Number.isInteger(to)||run.tiles[to]!=='.'||Math.abs(to%7-run.at%7)+Math.abs(Math.floor(to/7)-Math.floor(run.at/7))!==1)return false;
  run.at=to;
  if(run.targets.includes(to)&&!run.found.includes(to))run.found.push(to);
  return true;
 }
 function advance(p,action){
  const n=stage(p),s=step(p);
  if(n!==action.stage||!s||s.room!==action.room)return {error:'현재 진행 장소와 기록을 다시 확인해 주세요.'};
  if(n===0&&action.answer!=='accept')return {error:'먼저 부탁을 받아 주세요.'};
  if(s.answers&&action.answer!==s.correct)return {error:s.hint};
  if(n>=3){
   const r=action.run;
   if(!(action.level>=level&&r?.at===6&&r.targets.length===3&&r.targets.every(v=>r.found.includes(v))))return {error:'반딧불 셋을 모아 둥지로 가세요.'};
   if(n===4)return {again:true};
   p.forgeStones=(p.forgeStones||0)+reward;
  }
  p.secretTrail=n+1;return {won:n===3};
 }
 const api={level,reward,steps,routes,stage,step,start,move,advance};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.MoonTrail=api;
})(globalThis);
