/* Moon School city: cached scenery only; account and activity records stay intact. */
(()=>{'use strict';
// Keep legacy room IDs and records, but expose exactly one shop on the village map.
for(let i=portals.plaza.length-1;i>=0;i--)if(['salon','accessory'].includes(portals.plaza[i].to))portals.plaza.splice(i,1);
const names={classroom:'의창 교실',library:'봉림 도서관',gym:'팔룡 체육관',lab:'대산 배움터',accessory:'별별 소품집',outfit:'소답 상점',salon:'단정 미용실'};
const colors={classroom:'#ce6849',library:'#378c88',gym:'#357cb1',lab:'#7760ad',accessory:'#d69231',outfit:'#bd5881',salon:'#659c52'};
const cv=document.createElement('canvas');cv.width=82*TILE;cv.height=74*TILE;const g=cv.getContext('2d'),T=TILE;
function box(x,y,w,h,c,r=0){g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill();}
function oval(x,y,rx,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill();}
function line(points,c,w){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x*T,y*T):g.moveTo(x*T,y*T));g.stroke();}
function label(s,x,y,size=26,c='#254238'){g.font=`600 ${size}px "Noto Sans KR","Malgun Gothic","Apple SD Gothic Neo","Noto Sans CJK KR","Nanum Gothic",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.fillText(s,x,y);}
function tree(x,y,size=1){x*=T;y*=T;oval(x+8,y+8,25*size,12*size,'#254e3820');box(x-4,y-28*size,8,30*size,'#8b6744',3);oval(x,y-43*size,27*size,31*size,'#307251');oval(x-8,y-51*size,18*size,21*size,'#4c9860');}
function bench(x,y){x*=T;y*=T;box(x-28,y,56,12,'#785337',3);box(x-28,y-13,56,10,'#ba8551',3);box(x-23,y+10,5,10,'#4b5848');box(x+18,y+10,5,10,'#4b5848');}
function lamp(x,y){x*=T;y*=T;oval(x,y,10,5,'#26453625');box(x-3,y-48,6,48,'#354f50',3);box(x-11,y-61,22,18,'#fff0af',5);box(x-14,y-65,28,6,'#354f50',3);}

// A north campus, a civic square and two residential districts.
const entrances={library:[19,12],classroom:[31,12],lab:[43,12],outfit:[13,28],gym:[49,28]};
for(const p of portals.plaza)if(entrances[p.to])[p.x,p.y]=entrances[p.to];
const plots=[];
for(const y of [37,43,52,58])for(const x of [17,23,28,35,40,46])plots.push({id:'village-'+plots.length,x,y});
for(const y of [24,35,46])for(const x of [66,72])plots.push({id:'village-'+plots.length,x,y});
const roads=[
 [[31.5,13],[31.5,24.5]],[[31.5,34],[31.5,60.5]],
 [[13.5,30],[26.5,30]],[[36,30],[69,30]],
 [[19.5,14],[43.5,14]],[[19.5,14],[19.5,23.5]],[[43.5,14],[43.5,23.5]],
 [[13.5,23.5],[49.5,23.5]],[[13.5,23.5],[10,23.5],[10,30],[13.5,30]],[[49.5,23.5],[53,23.5],[53,30],[49.5,30]],
 [[13.5,30],[13.5,45.5]],[[49.5,30],[49.5,49]],
 [[13.5,39.5],[49.5,39.5]],[[13.5,45.5],[49.5,45.5]],
 [[17,54.5],[46,54.5]],[[17,60.5],[46,60.5]],
 [[31.5,49],[72,49]],[[69,26.5],[69,49]],[[66,26.5],[72,26.5]],[[66,37.5],[72,37.5]],
 [[19.5,12.7],[19.5,14]],[[43.5,12.7],[43.5,14]],
 [[13.5,28.7],[13.5,30]],[[49.5,28.7],[49.5,30]]
];
for(const p of plots)roads.push([[p.x,p.y+1.3],[p.x,p.y+(p.y===46?3:2.5)]]);
function riverX(y){return 61+Math.sin(y*.15)*1.7;}
function clear(x,y){
 return !plots.some(p=>Math.abs(x-p.x)<2.8&&Math.abs(y-p.y)<3.5)&&
 !portals.plaza.some(p=>Math.abs(x-p.x)<3.6&&Math.abs(y-p.y)<5)&&
 !roads.some(r=>r.slice(1).some(([u,v],i)=>{const [a,b]=r[i];return x>=Math.min(a,u)-1.25&&x<=Math.max(a,u)+1.25&&y>=Math.min(b,v)-1.25&&y<=Math.max(b,v)+1.25}));
}
function drawScene(){
box(0,0,cv.width,cv.height,'#568b65');
oval(40*T,36*T,38*T,34*T,'#a6c881');
oval(40*T,36*T,37.5*T,33.5*T,'#a4c889');
// Small grass clusters give the avenues a quiet, continuous ground.
for(let i=0;i<520;i++){
 const x=(i*37.37)%80+1,y=(i*19.17)%70+2;
 if(((x-40)/37)**2+((y-36)/33)**2>1)continue;
 oval(x*T,y*T,4,2,'#689e6538');oval(x*T+6,y*T-3,2,3,'#f8eca04d');
}
const river=Array.from({length:59},(_,i)=>[riverX(i+8),i+8]);line(river,'#d3dda9',5*T);line(river,'#68b9bc',3.9*T);line(river,'#9bd6cb',2.8*T);
for(let y=11;y<64;y+=2.7){line([[riverX(y)-.7,y],[riverX(y)+.3,y]],'#e9faf0aa',3);}
for(const [color,extra] of [['#cabb96',.14],['#f7ebcf',0]])roads.forEach((r,i)=>line(r,color,((i<4?1.95:i<22?1.4:.82)+extra)*T));
for(const y of [30,49]){const x=riverX(y);box((x-2.7)*T,(y-.9)*T,5.4*T,1.8*T,'#b98a56',7);for(let i=0;i<14;i++)box((x-2.65+i*.4)*T,(y-.85)*T,2,1.7*T,'#875f40');for(const dy of [-1,1]){box((x-2.85)*T,(y+dy)*T,5.7*T,8,'#765b3f',3);for(let i=0;i<5;i++)box((x-2.7+i*1.35)*T,(y+dy)*T-13,8,25,'#866544',3);}}
// Trees frame the village and mark the banks without covering front doors.
for(let i=0;i<88;i++){const a=i*Math.PI*2/88,x=40+Math.cos(a)*37.5,y=36+Math.sin(a)*33.3;if(clear(x,y))tree(x,y,1.1+(i%3)*.18);}
for(const x of [10,16,22,28,35,41,47,53,56,65,75])for(const y of [9,17,20,27,33,41,47,56,63]){
 if(((x-40)/35)**2+((y-36)/31)**2>1||!clear(x,y)||Math.abs(x-riverX(y))<3||Math.hypot(x-31,y-29)<6||Math.abs(x-37)<3&&y<17)continue;
 tree(x,y,1.18);if(clear(x+1.1,y+.5))tree(x+1.1,y+.5,.83);
}
// Central square and fountain retain their existing collision/raid interaction.
oval(31*T,29.5*T,5.3*T,5.5*T,'#ceb995');oval(31*T,29.5*T,5.1*T,5.3*T,'#f2e1bf');
for(let x=27;x<=36;x++)for(let y=25;y<=34;y++)box(x*T,y*T,2,2,'#c7b89b');
oval(31*T,29.2*T,2.45*T,2*T,'#b4a98d');oval(31*T,29*T,2.25*T,1.85*T,'#fdf7df');oval(31*T,29*T,1.95*T,1.55*T,'#3d9daf');oval(31*T,28.8*T,1.7*T,1.25*T,'#7bd0d0');
box(31*T-12,27.9*T,24,45,'#e5d9b8',6);oval(31*T,27.9*T,40,13,'#fff3d6');oval(31*T,27.85*T,31,7,'#56b8c2');
// Matching benches, lanterns and planted borders face the fountain.
for(const x of [24,38])for(const y of [26.5,33]){
 box((x-1.6)*T,(y-.48)*T,3.2*T,T,'#f5e1bc',19);
 box((x-1.5)*T,(y-.38)*T,3*T,.8*T,'#579061',16);
 for(let i=-3;i<=3;i++)oval((x+i*.39)*T,y*T,7,7,i%2?'#fff2be':'#ec9778');
}
for(const x of [27,35]){bench(x,32.7);lamp(x,26);}
for(const x of [16,22,28,35,41,47]){if(clear(x,18))tree(x,18,1.1);}
function building(p){const x=(p.x+.5)*T,y=(p.y+.7)*T,c=colors[p.to],w=p.to==='classroom'?236:198;
 oval(x,y+9,w*.58,22,'#284b3826');box(x-w/2-12,y-10,w+24,28,'#c8baa0',8);
 box(x-w/2,y-128,w,123,'#fff4d9',8);box(x-w/2,y-48,w,43,'#e9d5b2',3);
 // Strong silhouettes, low roofs, clear door aligned to the interaction point.
 g.fillStyle=c;g.beginPath();g.moveTo(x-w/2-16,y-125);g.quadraticCurveTo(x-w*.32,y-195,x,y-211);g.quadraticCurveTo(x+w*.32,y-195,x+w/2+16,y-125);g.closePath();g.fill();
 for(let z=-w/2+28;z<w/2;z+=33)line([[(x+z)/T,(y-179)/T],[(x+z-9)/T,(y-131)/T]],'#ffffff25',3);
 box(x-w/2-16,y-130,w+32,10,'#384c46',3);
 box(x+w*.25,y-207,18,49,'#a66d54',3);for(const dx of [-w*.32,w*.32]){box(x+dx-20,y-98,40,45,'#fffdf0',4);box(x+dx-16,y-94,32,35,'#6cb6c8',2);box(x+dx-1,y-94,3,35,'#f9f2dc');box(x+dx-16,y-77,32,3,'#f9f2dc');box(x+dx-24,y-49,48,9,'#b67e53',3);for(let i=-1;i<=1;i++){oval(x+dx+i*13,y-51,8,8,'#649957');oval(x+dx+i*13,y-57,5,5,i%2?'#eeac9d':'#fff0b1');}}
 box(x-24,y-61,48,61,'#47655d',5);box(x-17,y-53,34,47,'#a7c8b6',3);oval(x+11,y-24,3,3,'#fbe7a2');box(x-30,y,60,7,'#fffae9',2);
 const title=names[p.to];g.font='600 25px "Noto Sans KR","Malgun Gothic",sans-serif';const tw=Math.max(164,g.measureText(title).width+36);box(x-tw/2-3,y-127,tw+6,45,'#92734e',10);box(x-tw/2,y-125,tw,39,'#fff9e9',8);label(title,x,y-105,25,'#294237');
 if(p.to==='classroom'){box(x-25,y-225,50,45,'#fff5d9',6);oval(x,y-203,17,17,'#384f51');oval(x,y-203,14,14,'#fff9e5');line([[x/T,(y-213)/T],[x/T,(y-203)/T],[(x+8)/T,(y-200)/T]],'#384f51',3);}
 if(p.to==='library'){for(let i=0;i<6;i++)box(x-38+i*13,y-167,9,22,['#ffe6a1','#df997c','#abcda5'][i%3],2);}
 if(p.to==='gym'){oval(x,y-158,18,18,'#f1ba64');line([[(x-17)/T,(y-158)/T],[(x+17)/T,(y-158)/T]],'#87604a',2);}
 if(p.to==='lab')label('✦',x,y-157,32,'#fff0ac');
}
for(const p of portals.plaza)if(names[p.to])building(p);
// Home approach intentionally remains the existing, live neighborhood entrance.

// Ground street captions are omitted: stable house plots and garden signs occupy these lanes.
}
drawScene();
CW05_DIM.plaza=[82,74];
const before=worldBase;worldBase=function(){if(currentMap==='plaza'){ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(cv,0,0);ctx.restore();return;}before();};
maps.plaza.name='의창 마을';maps.plaza.desc='명서 골목 · 소답 상점길 · 북면 산책길 · 감계 동네';
for(const p of portals.plaza)if(names[p.to]){p.label=names[p.to];maps[p.to].name=names[p.to];}
window.MoonCity={version:'0.58.0',plots,names,roads,riverX,dimensions:[82,74],redraw:drawScene};

const priorSolid=solid;
solid=function(x,y){if(currentMap!=='plaza')return priorSolid(x,y);if(((x-40)/37)**2+((y-36)/33)**2>1||Math.hypot(x-31,y-29)<2.45)return true;if(y>=8&&y<=66&&Math.abs(x-riverX(y))<1.95&&!([30,49].some(b=>Math.abs(y-b)<.85)))return true;return portals.plaza.some(p=>names[p.to]&&Math.abs(x-(p.x+.5))<(p.to==='classroom'?2.57:2.15)&&y>p.y-3.3&&y<p.y-.05);};
if(currentMap==='plaza'&&solid(player.x,player.y)){player={x:31,y:35};cw05LastCamera=null;}
const ui=document.createElement('style');ui.textContent=`
body,button,input,select,textarea,.panel,.gameTop{font-family:'Gowun Dodum','Malgun Gothic',sans-serif!important;letter-spacing:0!important}
h1,h2,h3,.gameTop,.villageToolbar button{font-weight:600!important}
.villageToolbar button{font-size:14px!important;border-radius:14px!important;min-height:40px;background:#fff9eb!important;color:#425a45!important;border-color:#d8c8aa!important}
body{background:#f2efdf!important;color:#405244!important}.gameTop{background:#edf1dc!important;color:#3c5949!important;border-color:#c4cfb0!important}
#mapName{font-size:22px!important;font-weight:600!important}.gameTop .villageToolbar{gap:8px!important}
#stage{border-color:#b0bea0!important}button{font-size:14px}.panel h2{font-size:21px!important}
`;document.head.append(ui);
if(currentMap==='plaza')$('#mapName').textContent=maps.plaza.icon+' '+maps.plaza.name;
})();

