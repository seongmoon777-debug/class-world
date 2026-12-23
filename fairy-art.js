/* Original resident illustrations. All art inputs are fixed game data. */
const MoonFairies=(()=>{
 const looks={
  today:['새봄','eb6477','9d354d','ffcf55','fff0ad','flower',0],
  books:['책갈피','754428','402536','248369','b8ffcd','book',1],
  lab:['별빛','9872ed','462479','4650ba','baf9ff','moon',2],
  garden:['꽃잎','f394b7','ab3668','529537','fdffba','flower',3],
  board:['깃펜','5482bd','28395d','d74c61','c7f9ff','feather',1],
  shop:['단추','bc65b7','652771','e66946','ffe2bc','button',2],
  gym:['불꽃','ff8631','ac3928','cb3630','ffe765','flame',1],
  fish:['물결','47c7cb','166288','2283cb','a5ffed','drop',0],
  home:['버섯','e5a44a','81392d','c94b36','f8e59e','mushroom',0],
  pet:['숲발','9a6b4a','472e35','479d86','ffe7a8','ears',3],
  bongrim:['솔잎','8ac648','235838','378977','e5ff88','leaf',1],
  junam:['물안개','89d7f7','365baf','458daa','b6ffff','drop',2],
  cheonju:['진달래','d05595','70346e','914390','ffd0eb','flower',3]
 };
 const ornaments={
  book:'<path fill="#fff1b4" d="M-13-7Q-6-9 0-5Q6-9 13-7V8Q6 6 0 10Q-6 6-13 8Z"/><path d="M0-5V9M-9-2l5 1m8 0 5-1" fill="none"/>',
  moon:'<path fill="#ffe272" d="M4-13A13 13 0 1 0 13 5Q-6 7 4-13Z"/><path fill="#fff" d="M9-10 11-6 15-5 11-3 9 1 7-3 3-5 7-6Z"/>',
  feather:'<path fill="#fff8ca" d="M-7 9Q-12-10 11-15L10-3 4-2 8 1Q4 9-7 9Z"/><path d="M-11 13 5-8"/>',
  button:'<circle r="11" fill="#ffcf53"/><path stroke-width="3" d="M-4-4 4 4M4-4-4 4"/>',
  flame:'<path fill="#ffbb24" d="M-2 12Q-16 6-8-7L-5-1Q1-6-1-15Q15-3 9 7Q6 13-2 12Z"/><path fill="#fff59d" stroke="none" d="M-3 10Q-6 5 3-3Q10 9-3 10"/>',
  drop:'<path fill="#58ecfc" d="M0-14Q18 6 0 12Q-18 6 0-14Z"/><circle cx="-3" cy="2" r="3" fill="white" stroke="none"/>',
  leaf:'<path fill="#9ee859" d="M-9 9Q-17-11 12-12Q12 13-9 9Z"/><path d="M-11 13 6-6"/>',
  flower:Array.from({length:5},(_,i)=>'<ellipse transform="rotate('+i*72+')" cy="-7" rx="5" ry="7" fill="#fff6d6"/>').join('')+'<circle r="5" fill="#ffb624"/>',
  ears:'<path fill="#ffcd83" d="M-29 4Q-43-27-9-7L9-7Q43-27 29 4L13 2H-13Z"/>',
  mushroom:'<path fill="#ec5147" d="M-37 2Q-27-33 0-29Q25-31 37 2Q2 13-37 2Z"/><g fill="#fff4c9" stroke="none"><circle cy="-16" r="8"/><circle cx="-21" cy="-6" r="5"/><circle cx="20" cy="-6" r="6"/></g>'
 };
 const bangs=[
  'M31 51Q24 17 62 19Q91 18 90 52Q75 47 68 33Q60 48 46 49L51 41Q41 49 31 51Z',
  'M30 52Q19 29 40 23L35 16 51 19 61 9 65 18Q95 14 90 52L74 38 75 47 61 36Q53 46 43 48L46 39Z',
  'M30 54Q19 17 57 18Q91 12 91 54Q77 50 68 37Q52 29 30 54Z',
  'M30 53Q20 21 60 17Q99 23 90 53Q77 49 74 40Q67 53 55 44Q43 53 40 43Z'
 ];
 const cache=new Map();
 function art(id){
  if(cache.has(id))return cache.get(id);
  const [title,h,d,c,w,mark,style]=looks[id];
  const ink='#'+d;
  const mirror=shape=>shape+'<g transform="translate(120 0) scale(-1 1)">'+shape+'</g>';
  const side=mark==='ears'||mark==='mushroom';
  const wing=style%2?'M55 74Q38 26 4 35Q3 65 32 73Q0 73 19 97Q44 98 55 74Z':'M55 74Q37 35 7 28Q-1 68 31 72Q8 75 11 96Q45 102 55 74Z';
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="240" height="240">
  <defs>
   <linearGradient id="hair" x2=".4" y2="1"><stop stop-color="#${h}"/><stop offset="1" stop-color="${ink}"/></linearGradient>
   <linearGradient id="silk" x2=".7" y2="1"><stop stop-color="#fff"/><stop offset=".45" stop-color="#${w}"/><stop offset="1" stop-color="#${c}"/></linearGradient>
  </defs>
  <g stroke="${ink}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
  ${mirror(`<path d="${wing}" fill="url(#silk)" stroke-width="3"/><path d="M12 41Q17 61 45 71L22 84M20 54 28 48" fill="none" stroke="white" stroke-width="2"/><path d="M9 67 11 72 16 74 11 76 9 81 7 76 2 74 7 72Z" fill="#fff8ae" stroke-width="1"/>`)}
  ${style===3?mirror('<circle cx="34" cy="31" r="15" fill="url(#hair)"/>'):''}
  <path fill="url(#hair)" d="M30 65Q14 20 60 17Q103 19 90 63L${style===1?'80 69 40 69':'97 82Q48 94 23 82'}Z"/>
  ${mirror('<path fill="#ffe1bd" d="M38 49 19 44Q22 60 40 62Z"/><path fill="#fff0cc" d="M51 93 45 105Q44 115 52 110L61 95Z"/><path fill="#'+c+'" d="M47 101Q34 103 44 110Q50 116 54 106Z"/><path fill="#ffe1bd" d="M48 73 35 81Q27 88 37 90L53 83Z"/>')}
  <path fill="#${c}" d="M49 69H71Q73 82 84 94L67 91 60 101 52 91 36 94Q48 81 49 69Z"/>
  <path fill="#fff1b0" d="M44 71 60 77 76 71 71 83 60 79 49 83Z"/><path fill="#ffbf3e" d="M60 74 65 80 60 88 55 80Z"/>
  <ellipse cx="60" cy="51" rx="29" ry="23" fill="#ffe5c4"/>
  <path fill="url(#hair)" d="${bangs[style]}"/>
  ${mirror('<ellipse cx="47" cy="56" rx="3.8" ry="5.7" stroke="none" fill="#33263b"/><circle cx="46" cy="54" r="1.5" fill="white" stroke="none"/><ellipse cx="40" cy="62" rx="4.5" ry="2.4" stroke="none" fill="#f58a83"/>')}
  ${id==='books'?'<g fill="none" stroke="#643520" stroke-width="2"><circle cx="47" cy="56" r="9"/><circle cx="73" cy="56" r="9"/><path d="M56 55Q60 52 64 55"/></g>':''}
  ${id==='board'?'<path d="M29 38Q26 7 60 10Q83 10 86 29Q55 24 29 38" fill="#cc4161"/><path d="M27 39Q51 24 76 29Q66 36 27 39" fill="#ffbc6c"/>':''}
  ${id==='garden'?mirror('<path d="M60 20Q38 21 39 5Q56 4 60 20" fill="#83bd55"/>'):''}
  <path d="M56 63Q60 68 64 63" stroke="#8d4137" stroke-width="2" fill="none"/>
  <g transform="translate(${side?60:82} ${mark==='mushroom'?34:26})" stroke-width="2">${ornaments[mark]}</g>
  <path d="M31 6 33 12 39 14 33 16 31 22 29 16 23 14 29 12Z" fill="#ffed7c" stroke-width="1.5"/>
  </g></svg>`;
  const img=new Image();img.alt='';img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
  const entry={title,image:img};cache.set(id,entry);return entry
 }
 return {art};
})();
