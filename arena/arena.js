/* marvel.io — Marvel Türkiye arena oyunu */
'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const ui=$('#ui'), cv=$('#cv'), ctx=cv.getContext('2d');
let WORLD=3600, TAU=Math.PI*2;
const rnd=(a,b)=>a+Math.random()*(b-a), ri=(a,b)=>(a+Math.random()*(b-a+1))|0, clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y), pr=p=>16+Math.min(24,(p.lvl||1)*.9);
const esc=s=>String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const HUES=['#FF3B4E','#4da3ff','#39d98a','#ff6bd6','#FFB627','#7C6CFF'];
const HEROES={
 aci:{n:'Acemi',em:'🥊',c:'#b8b3c7',spd:.9,dmg:.7,range:82,arc:1.2,cd:.6,hp:0,boltSpd:480,boltR:6,boltLife:.45,tier:0,perk:'Yakın yumruk'},
 cap:{n:'Kaptan Amerika',em:'🛡️',c:'#4da3ff',spd:1.0,dmg:1.0,range:175,arc:.4,cd:.6,bolt:true,boltSpd:620,boltR:9,hp:10,tier:1,perk:'Kalkan fırlatır'},
 spd:{n:'Spider-Man',em:'🕷️',c:'#ff6bd6',spd:1.12,dmg:.85,range:95,arc:1.0,cd:.45,slow:.5,hp:10,tier:1,perk:'Ağ yavaşlatma'},
 ice:{n:'Iceman',em:'🧊',c:'#9adcff',spd:.9,dmg:.95,range:85,arc:1.2,cd:.55,slow:.8,slowDur:2.2,hp:30,tier:1,perk:'Buz duvarı'},
 wol:{n:'Wolverine',em:'🐺',c:'#39d98a',spd:1.15,dmg:.95,range:85,arc:1.1,cd:.34,lifesteal:.12,hp:20,boltSpd:540,boltR:6,boltLife:.45,tier:2,perk:'Pençe + can çalma'},
 im:{n:'Iron Man',em:'🦾',c:'#FF3B4E',spd:1.05,dmg:1.05,range:185,arc:.5,cd:.42,bolt:true,hp:10,tier:2,perk:'Lazer'},
 thor:{n:'Thor',em:'🔨',c:'#7C6CFF',spd:.95,dmg:1.3,range:215,arc:.4,cd:.75,bolt:true,boltSpd:420,boltR:13,hp:30,tier:2,perk:'Çekiç fırlatır'},
 hulk:{n:'Hulk',em:'💚',c:'#2fbf4a',spd:.8,dmg:1.8,range:95,arc:1.5,cd:.8,slam:true,hp:60,boltSpd:460,boltR:9,boltLife:.5,tier:3,perk:'Yakın yumruk canavarı'},
 dead:{n:'Deadpool',em:'🗡️',c:'#ff5b6e',spd:1.1,dmg:.8,range:185,arc:.4,cd:.3,bolt:true,boltSpd:800,boltR:5,hp:15,tier:2,perk:'Hızlı silah'},
 ant:{n:'Ant-Man',em:'🐜',c:'#ffd34d',spd:1.25,dmg:.8,range:80,arc:1.1,cd:.4,blink:true,hp:5,boltSpd:700,boltR:5,boltLife:.35,tier:2,perk:'Işınlanma darbesi'},
 pan:{n:'Black Panther',em:'🐆',c:'#5a4632',spd:1.1,dmg:1.15,range:95,arc:1.3,cd:.5,knock:1,hp:25,boltSpd:560,boltR:6,boltLife:.45,tier:2,perk:'Vibranium pençe'},
 doc:{n:'Doctor Strange',em:'🔮',c:'#ff9f1c',spd:1.0,dmg:1.1,range:195,arc:.45,cd:.5,bolt:true,pierce:true,hp:20,tier:3,perk:'Büyülü mermi'},
 moon:{n:'Moon Knight',em:'🌑',c:'#c9b8ff',spd:1.05,dmg:1.2,range:175,arc:.5,cd:.45,bolt:true,hp:20,tier:3,perk:'Ay gücü'},
 torch:{n:'Human Torch',em:'🔥',c:'#ff7a3d',spd:1.0,dmg:1.15,range:180,arc:.5,cd:.45,bolt:true,hp:15,tier:3,perk:'Alev mermisi'},
 storm:{n:'Storm',em:'⚡',c:'#ffe14d',spd:1.15,dmg:.9,range:165,arc:.6,cd:.4,bolt:true,chain:true,hp:15,tier:2,perk:'Zincir yıldırım'},
 sup:{n:'Kaptan Marvel',em:'⭐',c:'#4da3ff',spd:1.05,dmg:1.3,range:215,arc:.35,cd:.55,bolt:true,pierce:true,dual:true,boltR:8,hp:25,tier:3,perk:'Çift foton patlaması'},
 gamb:{n:'Gambit',em:'🃏',c:'#c9a06a',spd:1.05,dmg:1.1,range:190,arc:.45,cd:.38,bolt:true,boltSpd:700,boltR:6,hp:15,tier:2,perk:'Hızlı kart atar'},
 mag:{n:'Magneto',em:'🧲',c:'#c0392b',spd:1.0,dmg:1.15,range:200,arc:.45,cd:.6,bolt:true,slow:.5,slowDur:1.6,hp:25,tier:2,perk:'Manyetik alan'},
 beast:{n:'Beast',em:'🦁',c:'#8a6a3a',spd:1.12,dmg:.95,range:90,arc:1.3,cd:.4,hp:15,boltSpd:540,boltR:6,boltLife:.45,tier:1,perk:'Hızlı pençe'},
 witch:{n:'Scarlet Witch',em:'🪄',c:'#ff5bd6',spd:1.05,dmg:1.2,range:205,arc:.45,cd:.55,bolt:true,pierce:true,hp:15,tier:3,perk:'Kırmızı büyü mermisi'},
 cable:{n:'Cable',em:'🔫',c:'#8a5a2b',spd:1.0,dmg:1.4,range:220,arc:.35,cd:.7,bolt:true,boltSpd:800,boltR:7,hp:20,tier:3,perk:'Gelecek silahı'},
 vis:{n:'Vision',em:'🤖',c:'#ffd34d',spd:1.0,dmg:1.15,range:195,arc:.45,cd:.5,bolt:true,pierce:true,hp:30,tier:3,perk:'İnce ışık'},
 surf:{n:'Silver Surfer',em:'🏄',c:'#ffe14d',spd:1.08,dmg:1.35,range:230,arc:.4,cd:.65,bolt:true,pierce:true,boltSpd:680,boltR:10,hp:30,tier:3,perk:'Kozmik dalga'},
 doom:{n:'Doctor Doom',em:'🎭',c:'#7C6CFF',spd:1.0,dmg:1.5,range:210,arc:.45,cd:.8,bolt:true,boltSpd:520,boltR:12,hp:40,tier:4,perk:'Demir yumruk'},
 sam:{n:'Silver Samurai',em:'⚔️',c:'#c0c8d8',spd:1.15,dmg:1.3,range:100,arc:1.2,cd:.4,hp:25,boltSpd:620,boltR:6,boltLife:.45,tier:4,perk:'Işık kılıç'},
 apoc:{n:'Apocalypse',em:'☢️',c:'#8a5a2b',spd:.85,dmg:2.0,range:105,arc:1.5,cd:.9,slam:true,hp:70,boltSpd:420,boltR:11,boltLife:.55,tier:4,perk:'Mutant gücü canavarı'},
 sent:{n:'Sentry',em:'💥',c:'#4da3ff',spd:1.0,dmg:1.4,range:240,arc:.35,cd:.6,bolt:true,pierce:true,boltSpd:720,boltR:9,hp:30,tier:4,perk:'Süper güç lazeri'},
 hyper:{n:'Hyperion',em:'🌞',c:'#ffd34d',spd:1.08,dmg:1.5,range:235,arc:.4,cd:.55,bolt:true,pierce:true,boltSpd:640,boltR:10,hp:35,tier:5,perk:'Güneş gücü'},
 angela:{n:'Angela',em:'🪽',c:'#c9b8ff',spd:1.12,dmg:1.25,range:105,arc:1.2,cd:.38,blink:true,hp:20,tier:5,perk:'Işınlanma + kılıç'},
 dare:{n:'Daredevil',em:'🤸',c:'#c0392b',spd:1.18,dmg:.9,range:85,arc:1.2,cd:.35,hp:15,boltSpd:660,boltR:5,boltLife:.4,tier:2,perk:'Çift bıçak dansı'},
 nova:{n:'Nova',em:'💫',c:'#8ad8ff',spd:1.05,dmg:.95,range:200,arc:.5,cd:.5,bolt:true,boltSpd:560,boltR:7,dual:true,hp:15,tier:3,perk:'Çift enerji topu'},
 loki:{n:'Loki',em:'😈',c:'#7C6CFF',spd:1.1,dmg:1.1,range:195,arc:.45,cd:.45,bolt:true,boltSpd:640,boltR:6,hp:15,tier:3,perk:'Hızlı illüzyon atışı'},
 thanos:{n:'Thanos',em:'👊',c:'#8a5a2b',spd:.85,dmg:2.2,range:195,arc:.5,cd:1.1,bolt:true,heavy:true,boltSpd:300,boltR:16,boltLife:1.3,hp:50,tier:4,perk:'Dev yumruk topu'},
 groot:{n:'Groot',em:'🌳',c:'#2fbf4a',spd:.8,dmg:1.6,range:95,arc:1.6,cd:.7,bolt:true,splash:true,boltSpd:480,boltR:11,boltLife:.5,hp:55,tier:4,perk:'Ağaç darbesi alan hasarı'},
 rocket:{n:'Rocket',em:'🦝',c:'#ffb627',spd:1.15,dmg:.8,range:195,arc:.5,cd:.32,bolt:true,multi:3,boltSpd:760,boltR:4,boltLife:.5,hp:10,tier:4,perk:'Üçlü hızlı atış'},
 venom:{n:'Venom',em:'🐍',c:'#1a2b1a',spd:1.08,dmg:1.5,range:90,arc:1.3,cd:.55,bolt:true,lifesteal:.18,boltSpd:520,boltR:8,boltLife:.45,hp:35,tier:4,perk:'Zehirli pençe + can çalma'},
 shehulk:{n:'She-Hulk',em:'💪',c:'#39d98a',spd:1.15,dmg:1.6,range:105,arc:1.4,cd:.5,dual:true,boltSpd:600,boltR:9,boltLife:.5,hp:35,tier:5,perk:'Çift güçlü yumruk'},
 prof:{n:'Professor X',em:'🧠',c:'#c9b8ff',spd:.95,dmg:1.2,range:280,arc:.35,cd:.8,bolt:true,pierce:true,boltSpd:660,boltR:5,boltLife:1.3,hp:20,tier:5,perk:'Dev menzilli telepati'},
};
const TEAMS=[{n:'MAVİ',c:'#4da3ff'},{n:'KIRMIZI',c:'#FF3B4E'},{n:'YEŞİL',c:'#39d98a'},{n:'SARI',c:'#FFD34D'}];
const UPGRADES=[
 {id:'dmg',em:'⚔️',n:'Hasar +%18',d:'Saldırı gücü artar',br:'a'},
 {id:'spd',em:'👟',n:'Hız +%10',d:'Koşma hızı artar',br:'d'},
 {id:'hp',em:'❤️',n:'Can +30',d:'Maksimum can artar ve iyileşir',br:'h'},
 {id:'aspd',em:'⚡',n:'Saldırı hızı +%15',d:'Daha sık vurursun',br:'a'},
 {id:'mag',em:'🧲',n:'Mıknatıs +%50',d:'Madenleri uzaktan çekersin',br:'u'},
];
/* Marvel silahları — sandıklardan düşer, maç boyu senin */
const WEAPONS={
 mjolnir:{em:'🔨',n:'MJOLNİR',d:'Dev çekirç darbeler',c:'#ffd34d',dmg:2.1,spd:.5,r:10,pierce:1,cd:.85,knock:1},
 vibra:{em:'🛡️',n:'VİBRANYUM',d:'Delici seri atış',c:'#9adcff',pierce:3,cd:.75,dmg:.85},
 web:{em:'🕸️',n:'ÖRÜMCEK AĞI',d:'3lü hızlı atış',c:'#e8ecff',multi:3,dmg:.4,cd:.55,spd:1.25},
 reactor:{em:'⚡',n:'ARK REAKTÖR',d:'Çılgın seri ateş',c:'#ff9a3d',cd:.45,dmg:.6},
 ice:{em:'❄️',n:'BÜZ IKSIRI',d:'Yavaşlatan atışlar',c:'#8fd8ff',slow:1,slowDur:1.8,cd:.8,dmg:.8},
 storm:{em:'🌩️',n:'ŞİMŞEK',d:'Zincirleme yıldırım',c:'#c9a7ff',chain:1,cd:.8,dmg:.7},
};
/* ---------- ÇİZGİ ROMAN GÖRÜNÜMÜ: kahraman figürleri, zemin, efektler ---------- */
const INK='#07060b';
/* her kahramanın kostüm rengi (gövde), ikinci renk (amblem/eldiven) ve amblemi */
const ART={
 aci:['#8a8f9e','#f1ece0','fist'],cap:['#2b5fd9','#e9e9f2','cap'],spd:['#d9283a','#2b4fd9','spider'],ice:['#8fd6ff','#ffffff','snow'],
 wol:['#f2c230','#2b5fd9','claw'],im:['#c8202e','#f2c230','reactor'],thor:['#3b4a6b','#c8202e','hammer'],hulk:['#3fa03a','#6b3fa0','fist'],
 dead:['#c8202e','#141218','dp'],ant:['#c8202e','#2a2a33','ant'],pan:['#1d1b26','#a08bff','claw'],doc:['#2b3fa0','#c8202e','eye'],
 moon:['#ecebf2','#b8b4c8','moon'],torch:['#ff6a1a','#ffd34d','flame'],storm:['#1d1b26','#e9e9f2','bolt'],sup:['#2b4fd9','#c8202e','star'],
 gamb:['#5a2b6b','#e8a54a','card'],mag:['#c8202e','#6b3fa0','helm'],beast:['#2b4fd9','#16141c','paw'],witch:['#c8205a','#ff8ab8','crown'],
 cable:['#3b4a6b','#f2c230','cross'],vis:['#2fae4a','#c8202e','gem'],surf:['#c8cfdc','#ffffff','board'],doom:['#5c6272','#2fae4a','mask'],
 sam:['#c8cfdc','#c8202e','blade'],apoc:['#2b3fa0','#8a90a0','A'],sent:['#f2c230','#2b4fd9','sun'],hyper:['#2b4fd9','#f2c230','sun'],
 angela:['#f2c230','#c8202e','wing'],dare:['#a01020','#16141c','DD'],nova:['#1d1b26','#f2c230','nova'],loki:['#2fae4a','#f2c230','horns'],
 thanos:['#6b3fa0','#f2c230','gaunt'],groot:['#8a5a2b','#4cbf3a','leaf'],rocket:['#8a6a4a','#f2a030','gun'],venom:['#141218','#f1f1f6','venom'],
 shehulk:['#3fa03a','#f1f1f6','fist'],prof:['#2b2b40','#f2c230','X']};
const artOf=id=>ART[id]||ART.aci;
function star(c,x,y,r1,r2,n,rot){c.beginPath();for(let i=0;i<n*2;i++){const r=i%2?r2:r1,a=(rot||-Math.PI/2)+i*Math.PI/n;c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);}c.closePath();}
/* amblem çizici: merkez (0,0), boyut s (yarıçap) */
function drawSym(c,sym,s,c2,c1){c.save();c.lineJoin='round';c.lineCap='round';c.strokeStyle=INK;c.lineWidth=Math.max(2,s*.16);c.fillStyle=c2;
 const fs=()=>{c.fill();c.stroke();};
 switch(sym){
 case 'cap':c.beginPath();c.arc(0,0,s,0,TAU);c.fillStyle='#c8202e';fs();c.beginPath();c.arc(0,0,s*.72,0,TAU);c.fillStyle='#e9e9f2';c.fill();c.beginPath();c.arc(0,0,s*.48,0,TAU);c.fillStyle='#2b5fd9';c.fill();star(c,0,0,s*.42,s*.17,5);c.fillStyle='#fff';c.fill();break;
 case 'star':star(c,0,0,s,s*.42,5);c.fillStyle='#f2c230';fs();break;
 case 'spider':c.lineWidth=s*.13;for(const sd of[-1,1])for(let i=0;i<4;i++){const a=(-.75+i*.5);c.beginPath();c.moveTo(sd*s*.15,0);c.quadraticCurveTo(sd*s*.7,a*s*.5,sd*s*.95,a*s*1.15);c.strokeStyle=INK;c.stroke();}
  c.beginPath();c.ellipse(0,-s*.18,s*.2,s*.24,0,0,TAU);c.fillStyle=INK;c.fill();c.beginPath();c.ellipse(0,s*.3,s*.26,s*.36,0,0,TAU);c.fill();break;
 case 'snow':c.lineWidth=s*.18;c.strokeStyle='#fff';for(let i=0;i<3;i++){c.save();c.rotate(i*Math.PI/3);c.beginPath();c.moveTo(-s,0);c.lineTo(s,0);c.moveTo(s*.6,0);c.lineTo(s*.85,-s*.25);c.moveTo(s*.6,0);c.lineTo(s*.85,s*.25);c.moveTo(-s*.6,0);c.lineTo(-s*.85,-s*.25);c.moveTo(-s*.6,0);c.lineTo(-s*.85,s*.25);c.stroke();c.restore();}break;
 case 'claw':for(let i=-1;i<=1;i++){c.beginPath();c.moveTo(i*s*.42-s*.12,-s);c.lineTo(i*s*.42+s*.12,-s);c.lineTo(i*s*.42+s*.05,s);c.lineTo(i*s*.42-s*.05,s);c.closePath();c.fillStyle=c2;fs();}break;
 case 'reactor':c.beginPath();c.arc(0,0,s,0,TAU);c.fillStyle='#bff3ff';c.shadowColor='#7fe3ff';c.shadowBlur=s;fs();c.shadowBlur=0;c.beginPath();c.arc(0,0,s*.45,0,TAU);c.fillStyle='#fff';c.fill();c.lineWidth=s*.1;for(let i=0;i<6;i++){const a=i*TAU/6;c.beginPath();c.moveTo(Math.cos(a)*s*.5,Math.sin(a)*s*.5);c.lineTo(Math.cos(a)*s*.95,Math.sin(a)*s*.95);c.stroke();}break;
 case 'hammer':c.beginPath();c.rect(-s*.16,-s*.1,s*.32,s*1.05);c.fillStyle='#8a5a2b';fs();c.beginPath();c.rect(-s*.8,-s*.75,s*1.6,s*.72);c.fillStyle='#c8cfdc';fs();break;
 case 'fist':c.beginPath();c.roundRect?c.roundRect(-s*.75,-s*.6,s*1.5,s*1.2,s*.3):c.rect(-s*.75,-s*.6,s*1.5,s*1.2);c.fillStyle=c2;fs();c.lineWidth=s*.1;for(let i=1;i<4;i++){c.beginPath();c.moveTo(-s*.75+i*s*.375,-s*.6);c.lineTo(-s*.75+i*s*.375,-s*.05);c.stroke();}c.beginPath();c.moveTo(-s*.75,-s*.05);c.lineTo(s*.75,-s*.05);c.stroke();break;
 case 'dp':c.beginPath();c.arc(0,0,s,0,TAU);c.fillStyle=INK;fs();c.beginPath();c.arc(0,0,s*.78,0,TAU);c.fillStyle='#c8202e';c.fill();c.fillStyle=INK;c.fillRect(-s*.12,-s*.8,s*.24,s*1.6);
  for(const sd of[-1,1]){c.beginPath();c.ellipse(sd*s*.42,-s*.08,s*.2,s*.13,sd*.5,0,TAU);c.fillStyle='#fff';c.fill();}break;
 case 'ant':c.beginPath();c.arc(0,0,s,0,TAU);c.fillStyle='#c8202e';fs();c.beginPath();c.arc(0,0,s*.7,0,TAU);c.fillStyle='#2a2a33';c.fill();c.beginPath();c.moveTo(0,-s*.5);c.lineTo(s*.38,s*.45);c.lineTo(-s*.38,s*.45);c.closePath();c.fillStyle='#c8202e';c.fill();break;
 case 'eye':c.beginPath();c.moveTo(-s,0);c.quadraticCurveTo(0,-s*.95,s,0);c.quadraticCurveTo(0,s*.95,-s,0);c.closePath();c.fillStyle='#f2c230';fs();c.beginPath();c.arc(0,0,s*.36,0,TAU);c.fillStyle='#2fae4a';c.shadowColor='#7CFC9A';c.shadowBlur=s*.8;fs();c.shadowBlur=0;break;
 case 'moon':c.beginPath();c.arc(0,0,s,Math.PI*.3,Math.PI*1.7);c.arc(s*.35,0,s*.72,Math.PI*1.55,Math.PI*.45,true);c.closePath();c.fillStyle='#fff';fs();break;
 case 'flame':c.beginPath();c.moveTo(0,-s*1.1);c.bezierCurveTo(s*.9,-s*.2,s*.8,s*.9,0,s);c.bezierCurveTo(-s*.8,s*.9,-s*.9,-s*.2,0,-s*1.1);c.fillStyle='#ffd34d';fs();c.beginPath();c.moveTo(0,-s*.3);c.bezierCurveTo(s*.45,s*.1,s*.4,s*.7,0,s*.72);c.bezierCurveTo(-s*.4,s*.7,-s*.45,s*.1,0,-s*.3);c.fillStyle='#fff6c8';c.fill();break;
 case 'bolt':c.beginPath();c.moveTo(s*.25,-s);c.lineTo(-s*.45,s*.12);c.lineTo(-s*.02,s*.12);c.lineTo(-s*.25,s);c.lineTo(s*.48,-s*.15);c.lineTo(s*.05,-s*.15);c.closePath();c.fillStyle='#ffe14d';fs();break;
 case 'card':c.save();c.rotate(-.25);c.beginPath();c.rect(-s*.55,-s*.8,s*1.1,s*1.6);c.fillStyle='#fff';fs();c.beginPath();c.moveTo(0,-s*.45);c.lineTo(s*.3,0);c.lineTo(0,s*.45);c.lineTo(-s*.3,0);c.closePath();c.fillStyle='#c8202e';c.fill();c.restore();break;
 case 'helm':c.beginPath();c.moveTo(-s,s*.4);c.lineTo(-s*.85,-s*.6);c.quadraticCurveTo(0,-s*1.25,s*.85,-s*.6);c.lineTo(s,s*.4);c.lineTo(s*.45,s*.4);c.lineTo(s*.4,-s*.1);c.lineTo(-s*.4,-s*.1);c.lineTo(-s*.45,s*.4);c.closePath();c.fillStyle=c2;fs();break;
 case 'paw':c.beginPath();c.ellipse(0,s*.25,s*.55,s*.45,0,0,TAU);c.fillStyle=c2==='#16141c'?'#fff':c2;fs();for(let i=0;i<4;i++){const a=-Math.PI/2+(i-1.5)*.55;c.beginPath();c.arc(Math.cos(a)*s*.78,Math.sin(a)*s*.78+s*.05,s*.2,0,TAU);fs();}break;
 case 'crown':c.beginPath();c.moveTo(-s,s*.5);c.lineTo(-s*.8,-s*.6);c.lineTo(-s*.35,0);c.lineTo(0,-s);c.lineTo(s*.35,0);c.lineTo(s*.8,-s*.6);c.lineTo(s,s*.5);c.closePath();c.fillStyle=c2;fs();break;
 case 'cross':c.beginPath();c.arc(0,0,s*.8,0,TAU);c.fillStyle='#ff5b3d';c.shadowColor='#ff5b3d';c.shadowBlur=s;fs();c.shadowBlur=0;c.lineWidth=s*.2;c.beginPath();c.moveTo(-s,0);c.lineTo(s,0);c.moveTo(0,-s);c.lineTo(0,s);c.stroke();break;
 case 'gem':c.beginPath();c.moveTo(0,-s*.7);c.lineTo(s*.6,0);c.lineTo(0,s*.7);c.lineTo(-s*.6,0);c.closePath();c.fillStyle='#ffd34d';c.shadowColor='#ffd34d';c.shadowBlur=s;fs();c.shadowBlur=0;break;
 case 'board':c.save();c.rotate(-.6);c.beginPath();c.ellipse(0,0,s*1.05,s*.38,0,0,TAU);c.fillStyle='#fff';fs();c.restore();break;
 case 'mask':c.beginPath();c.roundRect?c.roundRect(-s*.7,-s*.8,s*1.4,s*1.6,s*.3):c.rect(-s*.7,-s*.8,s*1.4,s*1.6);c.fillStyle='#8a90a0';fs();c.fillStyle=INK;c.fillRect(-s*.5,-s*.25,s*.35,s*.12);c.fillRect(s*.15,-s*.25,s*.35,s*.12);c.fillRect(-s*.3,s*.25,s*.6,s*.1);break;
 case 'blade':c.save();c.rotate(.7);c.beginPath();c.rect(-s*.1,-s*1.05,s*.2,s*1.5);c.fillStyle='#e9eef8';fs();c.beginPath();c.rect(-s*.35,s*.42,s*.7,s*.14);c.fillStyle='#c8202e';fs();c.restore();break;
 case 'A':c.font='900 '+Math.round(s*2)+'px Bangers, Impact, sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineWidth=s*.3;c.strokeText('A',0,s*.08);c.fillStyle='#c8cfdc';c.fillText('A',0,s*.08);break;
 case 'X':c.beginPath();c.arc(0,0,s,0,TAU);c.fillStyle='#f2c230';fs();c.lineWidth=s*.3;c.strokeStyle=INK;c.beginPath();c.moveTo(-s*.5,-s*.5);c.lineTo(s*.5,s*.5);c.moveTo(s*.5,-s*.5);c.lineTo(-s*.5,s*.5);c.stroke();break;
 case 'DD':c.font='900 '+Math.round(s*1.6)+'px Bangers, Impact, sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineWidth=s*.26;c.strokeText('DD',0,s*.08);c.fillStyle='#ff4d5e';c.fillText('DD',0,s*.08);break;
 case 'sun':c.fillStyle=c2;for(let i=0;i<10;i++){c.save();c.rotate(i*TAU/10);c.beginPath();c.moveTo(-s*.15,-s*.6);c.lineTo(0,-s*1.05);c.lineTo(s*.15,-s*.6);c.closePath();fs();c.restore();}c.beginPath();c.arc(0,0,s*.58,0,TAU);fs();break;
 case 'wing':for(const sd of[-1,1]){c.beginPath();c.moveTo(0,s*.3);c.quadraticCurveTo(sd*s*.6,-s*.9,sd*s*1.05,-s*.7);c.quadraticCurveTo(sd*s*.8,-s*.1,sd*s*.9,s*.2);c.quadraticCurveTo(sd*s*.5,s*.1,0,s*.3);c.fillStyle='#fff';fs();}break;
 case 'nova':star(c,0,0,s,s*.3,8);c.fillStyle='#ffd34d';fs();c.beginPath();c.arc(0,0,s*.3,0,TAU);c.fillStyle='#fff';c.fill();break;
 case 'horns':for(const sd of[-1,1]){c.beginPath();c.moveTo(sd*s*.25,s*.5);c.quadraticCurveTo(sd*s*.3,-s*.3,sd*s*1.05,-s*1);c.quadraticCurveTo(sd*s*.55,-s*.1,sd*s*.62,s*.5);c.closePath();c.fillStyle='#f2c230';fs();}break;
 case 'gaunt':c.beginPath();c.roundRect?c.roundRect(-s*.7,-s*.7,s*1.4,s*1.4,s*.3):c.rect(-s*.7,-s*.7,s*1.4,s*1.4);c.fillStyle='#f2c230';fs();
  ['#c8202e','#2b5fd9','#2fae4a','#ff9f1c','#a03ae0','#ffe14d'].forEach((g,i)=>{c.beginPath();c.arc(-s*.42+(i%3)*s*.42,i<3?-s*.25:s*.25,s*.14,0,TAU);c.fillStyle=g;c.fill();});break;
 case 'leaf':c.beginPath();c.moveTo(0,-s);c.quadraticCurveTo(s*.95,-s*.1,0,s);c.quadraticCurveTo(-s*.95,-s*.1,0,-s);c.fillStyle='#4cbf3a';fs();c.lineWidth=s*.1;c.beginPath();c.moveTo(0,-s*.7);c.lineTo(0,s*.75);c.stroke();break;
 case 'gun':c.beginPath();c.rect(-s*.9,-s*.25,s*1.6,s*.5);c.fillStyle='#8a90a0';fs();c.beginPath();c.rect(-s*.3,s*.15,s*.35,s*.7);c.fillStyle='#5c6272';fs();c.beginPath();c.arc(s*.75,0,s*.22,0,TAU);c.fillStyle='#ff9f1c';fs();break;
 case 'venom':c.lineWidth=s*.22;c.strokeStyle='#fff';for(const sd of[-1,1]){c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(sd*s*.7,-s*.3,sd*s*1.05,-s*.95);c.stroke();c.beginPath();c.moveTo(0,s*.1);c.quadraticCurveTo(sd*s*.7,s*.4,sd*s*.95,s*1);c.stroke();}c.beginPath();c.ellipse(0,0,s*.28,s*.5,0,0,TAU);c.fillStyle='#fff';c.fill();break;
 default:c.beginPath();c.arc(0,0,s*.6,0,TAU);c.fillStyle=c2;fs();}
 c.restore();}
/* gövde + amblem: her kahraman için bir kez çizilir, sonra kopyalanır */
const __hspr={};const SPR_R=46,SPR_S=128;
function heroSprite(id){if(__hspr[id])return __hspr[id];const [c1,c2,sym]=artOf(id),cv2=document.createElement('canvas');cv2.width=cv2.height=SPR_S;const c=cv2.getContext('2d'),R=SPR_R;c.translate(SPR_S/2,SPR_S/2);
 c.beginPath();c.arc(0,0,R+4.5,0,TAU);c.fillStyle=INK;c.fill();
 const g=c.createRadialGradient(-R*.35,-R*.4,R*.1,0,0,R);g.addColorStop(0,shade(c1,.25));g.addColorStop(.6,c1);g.addColorStop(1,shade(c1,-.25));c.beginPath();c.arc(0,0,R,0,TAU);c.fillStyle=g;c.fill();
 /* çizgi roman taraması (sağ alt gölge) */
 c.save();c.beginPath();c.arc(0,0,R,0,TAU);c.clip();c.fillStyle='rgba(0,0,0,.22)';for(let y=-R;y<R;y+=6)for(let x=-R;x<R;x+=6){const k=(x+y)/(R*1.4);if(k<.15)continue;c.beginPath();c.arc(x+((y/6)%2?3:0),y,Math.min(2.6,k*2.4),0,TAU);c.fill();}c.restore();
 c.beginPath();c.arc(0,0,R-5,Math.PI*1.05,Math.PI*1.55);c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=4;c.lineCap='round';c.stroke();
 drawSym(c,sym,R*.56,c2,c1);
 return __hspr[id]=cv2;}
function shade(hex,k){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const f=v=>Math.round(clamp(k>0?v+(255-v)*k:v*(1+k),0,255));return '#'+((1<<24)|(f(r)<<16)|(f(g)<<8)|f(b)).toString(16).slice(1);}
function heroAvatar(id){try{return heroSprite(id).toDataURL();}catch(e){return '';}}
/* oyuncuyu çiz: eller (yöne bakar), gövde, maske gözleri, silah */
function drawHero(p,prr,mv,va){const [c1,c2]=artOf(p.hero),f=p.face||0,sc=prr/SPR_R,hurt=p.hurt>0;
 const hand=(a,d,r)=>{const hx=p.x+Math.cos(f+a)*prr*d,hy=p.y+Math.sin(f+a)*prr*d;ctx.beginPath();ctx.arc(hx,hy,r,0,TAU);ctx.fillStyle=hurt?'#fff':c2;ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=INK;ctx.stroke();};
 const w=p.weapon&&WEAPONS[p.weapon];
 if(w){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(f);ctx.lineJoin='round';ctx.beginPath();ctx.roundRect?ctx.roundRect(prr*.55,prr*.18,prr*1.15,prr*.36,prr*.1):ctx.rect(prr*.55,prr*.18,prr*1.15,prr*.36);ctx.fillStyle=w.c||'#ffd34d';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=INK;ctx.stroke();ctx.restore();}
 ctx.save();ctx.translate(p.x,p.y);ctx.rotate(va);ctx.scale(1+.1*mv,1-.06*mv);ctx.rotate(-va);ctx.drawImage(heroSprite(p.hero),-SPR_S/2*sc,-SPR_S/2*sc,SPR_S*sc,SPR_S*sc);
 if(hurt){ctx.globalAlpha=.65;ctx.beginPath();ctx.arc(0,0,prr,0,TAU);ctx.fillStyle='#fff';ctx.fill();ctx.globalAlpha=1;}ctx.restore();
 hand(.85,.92,prr*.34);hand(-.85,.92,prr*.34);
 /* maske gözleri: baktığı yönü gösterir */
 ctx.save();ctx.translate(p.x,p.y);ctx.rotate(f);for(const sd of[-1,1]){ctx.save();ctx.translate(prr*.48,sd*prr*.3);ctx.rotate(sd*.35);ctx.beginPath();ctx.ellipse(0,0,prr*.2,prr*.12,0,0,TAU);ctx.fillStyle='#fff';ctx.fill();ctx.lineWidth=2.5;ctx.strokeStyle=INK;ctx.stroke();ctx.restore();}ctx.restore();}
/* zemin dokusu: çizgi roman kâğıdı + yarım ton noktalar */
let __gpat=null,__regions=null;
function groundPattern(){if(__gpat)return __gpat;const S=320,c2=document.createElement('canvas');c2.width=c2.height=S;const c=c2.getContext('2d');
 c.fillStyle='#302a52';c.fillRect(0,0,S,S);c.fillStyle='rgba(255,255,255,.045)';for(let y=0;y<S;y+=10)for(let x=0;x<S;x+=10){c.beginPath();c.arc(x+((y/10)%2?5:0),y,1.6,0,TAU);c.fill();}
 let s=91;const R=()=>(s=(s*16807)%2147483647)/2147483647;c.strokeStyle='rgba(7,6,11,.28)';c.lineWidth=2;c.lineCap='round';
 for(let i=0;i<14;i++){const x=R()*S,y=R()*S,a=R()*TAU,l=10+R()*26;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+Math.cos(a+.6)*l*.6,y+Math.sin(a+.6)*l*.6,x+Math.cos(a)*l,y+Math.sin(a)*l);c.stroke();}
 c.fillStyle='rgba(255,211,77,.05)';for(let i=0;i<6;i++){c.beginPath();c.arc(R()*S,R()*S,1.5+R()*2,0,TAU);c.fill();}
 return __gpat=ctx.createPattern(c2,'repeat');}
/* haritaya dağılmış renkli bölgeler (çim, beton, kum) — sadece görsel */
function regions(){if(__regions&&__regions.w===WORLD)return __regions.list;let s=(G&&G.seed||7)>>>0||7;const R=()=>(s=(s*1664525+1013904223)>>>0)/4294967296;const list=[];
 const COLS=[['#2f5a40','#3f7a52'],['#3c3860','#4e4a78'],['#5a4a32','#76603f'],['#2c4a6a','#3d6290'],['#5a2f4a','#77405f']];
 for(let i=0;i<26;i++){const cx=R()*WORLD,cy=R()*WORLD,r=180+R()*320,n=9,pts=[];for(let k=0;k<n;k++){const a=k/n*TAU,rr=r*(.72+R()*.42);pts.push([cx+Math.cos(a)*rr,cy+Math.sin(a)*rr]);}list.push({cx,cy,r:r*1.2,pts,c:COLS[(R()*COLS.length)|0]});}
 __regions={w:WORLD,list};return list;}
const __dp={};function dotPat(c0,c1){const k=c0+c1;if(__dp[k])return __dp[k];const S=28,cc=document.createElement('canvas');cc.width=cc.height=S;const c=cc.getContext('2d');c.fillStyle=c0;c.fillRect(0,0,S,S);c.fillStyle=c1;for(const [x,y] of [[3,3],[17,3],[10,17],[24,17]]){c.beginPath();c.arc(x,y,2,0,TAU);c.fill();}return __dp[k]=ctx.createPattern(cc,'repeat');}
function drawGround(){ctx.fillStyle=groundPattern();ctx.fillRect(0,0,WORLD,WORLD);
 const x0=cam.x-60,y0=cam.y-60,x1=cam.x+VW+60,y1=cam.y+VH+60;
 for(const g of regions()){if(g.cx+g.r<x0||g.cx-g.r>x1||g.cy+g.r<y0||g.cy-g.r>y1)continue;ctx.beginPath();const p=g.pts,n=p.length;
  ctx.moveTo((p[n-1][0]+p[0][0])/2,(p[n-1][1]+p[0][1])/2);for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];ctx.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2);}ctx.closePath();
  ctx.fillStyle=dotPat(g.c[0],g.c[1]);ctx.fill();
  ctx.lineWidth=6;ctx.strokeStyle=INK;ctx.globalAlpha=.55;ctx.stroke();ctx.globalAlpha=1;}
 /* dünya sınırı: kalın mürekkep çerçeve + tehlike şeridi */
 ctx.lineWidth=14;ctx.strokeStyle=INK;ctx.strokeRect(-7,-7,WORLD+14,WORLD+14);ctx.setLineDash([26,18]);ctx.lineWidth=6;ctx.strokeStyle='#FFD34D';ctx.strokeRect(-7,-7,WORLD+14,WORLD+14);ctx.setLineDash([]);}
/* çizgi roman patlama yazısı */
const POWS=['POW!','BAM!','KAPOW!','WHAM!','BOOM!','ZAP!','SMASH!','KRAK!'];
function burstWord(f){const k=Math.min(1,(1.2-f.l)*6),sc=.4+.75*k+(f.l<.3?f.l:0);ctx.save();ctx.translate(f.x,f.y);ctx.rotate(f.rot||-.15);ctx.scale(sc,sc);
 star(ctx,0,0,58,36,12);ctx.fillStyle=f.bg||'#FFD34D';ctx.fill();ctx.lineWidth=5;ctx.strokeStyle=INK;ctx.stroke();
 ctx.font='34px Bangers, Impact, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=7;ctx.strokeText(f.t,0,2);ctx.fillStyle=f.c||'#FF3B4E';ctx.fillText(f.t,0,2);ctx.restore();ctx.textBaseline='alphabetic';}

/* ---------- BR: sokaklar, mahalle isimleri, ağaçlar, çatılar ---------- */
const ROOFC=[['#c8402e','#9a2a1c'],['#2b5fd9','#1d3f99'],['#3f8a4a','#2a6233'],['#7a5a3a','#5a3f26'],['#5c6272','#3f4452']];
function inView(x,y,r){return x+r>cam.x&&x-r<cam.x+VW&&y+r>cam.y&&y-r<cam.y+VH;}
function drawStreets(){if(!G.roads||!G.roads.length)return;
 for(const t of G.towns){if(!inView(t.x,t.y,Math.max(t.w,t.h)))continue;ctx.fillStyle='rgba(0,0,0,.18)';ctx.fillRect(t.x-t.w/2-14,t.y-t.h/2-14,t.w+28,t.h+28);
  ctx.fillStyle=dotPat('#3a6b48','#4d8a5c');ctx.fillRect(t.x-t.w/2,t.y-t.h/2,t.w,t.h);}
 /* asfalt + kaldırım + şerit */
 for(const r of G.roads){if(!inView(r.x+r.w/2,r.y+r.h/2,Math.max(r.w,r.h)/2))continue;ctx.fillStyle='#8a8a9c';ctx.fillRect(r.x-6,r.y-6,r.w+12,r.h+12);}
 for(const r of G.roads){if(!inView(r.x+r.w/2,r.y+r.h/2,Math.max(r.w,r.h)/2))continue;ctx.fillStyle='#2b2a36';ctx.fillRect(r.x,r.y,r.w,r.h);}
 for(const r of G.roads){if(!inView(r.x+r.w/2,r.y+r.h/2,Math.max(r.w,r.h)/2))continue;ctx.strokeStyle='rgba(255,211,77,.75)';ctx.lineWidth=4;ctx.setLineDash([26,22]);ctx.beginPath();
  if(r.v){ctx.moveTo(r.x+r.w/2,r.y+8);ctx.lineTo(r.x+r.w/2,r.y+r.h-8);}else{ctx.moveTo(r.x+8,r.y+r.h/2);ctx.lineTo(r.x+r.w-8,r.y+r.h/2);}ctx.stroke();ctx.setLineDash([]);}
 for(const t of G.towns){if(!inView(t.x,t.y,Math.max(t.w,t.h)))continue;ctx.lineWidth=8;ctx.strokeStyle=INK;ctx.strokeRect(t.x-t.w/2,t.y-t.h/2,t.w,t.h);
  ctx.save();ctx.translate(t.x,t.y-t.h/2-34);ctx.rotate(-.03);ctx.font='44px Bangers, Impact, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  const tw=ctx.measureText(t.n).width+40;ctx.fillStyle=INK;ctx.fillRect(-tw/2+6,-26+6,tw,52);ctx.fillStyle='#FFD34D';ctx.fillRect(-tw/2,-26,tw,52);ctx.lineWidth=4;ctx.strokeStyle=INK;ctx.strokeRect(-tw/2,-26,tw,52);ctx.fillStyle=INK;ctx.fillText(t.n,0,3);ctx.restore();ctx.textBaseline='alphabetic';}}
function drawDecorLow(){if(!G.decor)return;for(const d of G.decor){if(d.k==='tree'||!inView(d.x,d.y,d.r))continue;
 ctx.beginPath();ctx.arc(d.x+4,d.y+5,d.r,0,TAU);ctx.fillStyle='rgba(0,0,0,.3)';ctx.fill();ctx.beginPath();
 if(d.k==='rock'){ctx.moveTo(d.x-d.r,d.y+d.r*.3);ctx.lineTo(d.x-d.r*.5,d.y-d.r*.8);ctx.lineTo(d.x+d.r*.6,d.y-d.r*.7);ctx.lineTo(d.x+d.r,d.y+d.r*.2);ctx.lineTo(d.x+d.r*.3,d.y+d.r*.8);ctx.lineTo(d.x-d.r*.6,d.y+d.r*.7);ctx.closePath();ctx.fillStyle='#6a6780';}
 else{ctx.arc(d.x,d.y,d.r,0,TAU);ctx.fillStyle='#2f8a3e';}ctx.fill();ctx.lineWidth=4;ctx.strokeStyle=INK;ctx.stroke();}}
/* ağaç tepeleri oyuncuların üstünde; yakındaysan yarı saydam */
function drawTrees(){if(!G.decor)return;const mp=me();for(const d of G.decor){if(d.k!=='tree'||!inView(d.x,d.y,d.r*1.3))continue;const near=mp&&Math.hypot(mp.x-d.x,mp.y-d.y)<d.r*1.25;ctx.globalAlpha=near?.38:1;
 ctx.beginPath();ctx.arc(d.x+6,d.y+8,d.r*1.15,0,TAU);ctx.fillStyle='rgba(0,0,0,.25)';ctx.fill();
 ctx.beginPath();for(let k=0;k<9;k++){const a=k/9*TAU,rr=d.r*(k%2?1.02:1.18);ctx.lineTo(d.x+Math.cos(a)*rr,d.y+Math.sin(a)*rr);}ctx.closePath();ctx.fillStyle='#2f9a42';ctx.fill();ctx.lineWidth=5;ctx.strokeStyle=INK;ctx.stroke();
 ctx.beginPath();ctx.arc(d.x-d.r*.3,d.y-d.r*.3,d.r*.45,0,TAU);ctx.fillStyle='#5fc46a';ctx.fill();ctx.globalAlpha=1;}}
/* çatılar: dışarıdan bakınca içini göremezsin; içeri girince çatı kalkar */
function drawRoofs(){if(!G.houses)return;const mp=me(),mine=mp&&houseAt(mp.x,mp.y);
 for(const hs of G.houses){if(hs===mine||!inView(hs.x+hs.w/2,hs.y+hs.h/2,Math.max(hs.w,hs.h)))continue;const [c1,c2]=ROOFC[(hs.roof||0)%ROOFC.length],o=8,hz=hs.w>=hs.h;
  ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(hs.x-o+10,hs.y-o+12,hs.w+o*2,hs.h+o*2);
  ctx.fillStyle=c1;ctx.fillRect(hs.x-o,hs.y-o,hs.w+o*2,hs.h+o*2);
  ctx.save();ctx.beginPath();ctx.rect(hs.x-o,hs.y-o,hs.w+o*2,hs.h+o*2);ctx.clip();
  ctx.fillStyle=c2;if(hz)ctx.fillRect(hs.x-o,hs.y+hs.h/2,hs.w+o*2,hs.h/2+o);else ctx.fillRect(hs.x+hs.w/2,hs.y-o,hs.w/2+o,hs.h+o*2);
  ctx.strokeStyle='rgba(0,0,0,.25)';ctx.lineWidth=2;if(hz){for(let yy=hs.y-o+14;yy<hs.y+hs.h+o;yy+=14){ctx.beginPath();ctx.moveTo(hs.x-o,yy);ctx.lineTo(hs.x+hs.w+o,yy);ctx.stroke();}}else{for(let xx=hs.x-o+14;xx<hs.x+hs.w+o;xx+=14){ctx.beginPath();ctx.moveTo(xx,hs.y-o);ctx.lineTo(xx,hs.y+hs.h+o);ctx.stroke();}}
  ctx.restore();ctx.lineWidth=7;ctx.strokeStyle=INK;ctx.strokeRect(hs.x-o,hs.y-o,hs.w+o*2,hs.h+o*2);
  ctx.lineWidth=5;ctx.beginPath();if(hz){ctx.moveTo(hs.x-o,hs.y+hs.h/2);ctx.lineTo(hs.x+hs.w+o,hs.y+hs.h/2);}else{ctx.moveTo(hs.x+hs.w/2,hs.y-o);ctx.lineTo(hs.x+hs.w/2,hs.y+hs.h+o);}ctx.stroke();
  const chx=hs.x+hs.w*.75,chy=hs.y+hs.h*.25;ctx.fillStyle='#8a5a3a';ctx.fillRect(chx-12,chy-12,24,24);ctx.lineWidth=4;ctx.strokeRect(chx-12,chy-12,24,24);ctx.fillStyle=INK;ctx.fillRect(chx-6,chy-6,12,12);
  /* kapı yeri dışarıdan görünsün */
  const dc=doorRect(hs);ctx.fillStyle=hs.doorOpen?'#1a1410':'#c98d4b';ctx.fillRect(dc.x-2,dc.y-2,dc.w+4,dc.h+4);ctx.lineWidth=3;ctx.strokeRect(dc.x-2,dc.y-2,dc.w+4,dc.h+4);}}
/* ikmal kutusu uyarısı: inmeden önce kırmızı duman ve geri sayım */
function drawDropWarn(){if(!G.falling)return;const now=performance.now();for(const f of G.falling){if(!f.big||f.t>=0)continue;if(!inView(f.x,f.y,200))continue;const k=Math.ceil(-f.t);
 ctx.beginPath();ctx.arc(f.x,f.y,110,0,TAU);ctx.fillStyle=`rgba(255,59,78,${.10+.06*Math.sin(now/120)})`;ctx.fill();ctx.lineWidth=5;ctx.strokeStyle=INK;ctx.setLineDash([18,12]);ctx.lineDashOffset=-now/40;ctx.stroke();ctx.lineWidth=3;ctx.strokeStyle='#FF3B4E';ctx.stroke();ctx.setLineDash([]);ctx.lineDashOffset=0;
 for(let i=0;i<5;i++){const tt=(now/1000*.6+i/5)%1;ctx.globalAlpha=(1-tt)*.5;ctx.beginPath();ctx.arc(f.x+Math.sin(i*2+now/700)*14,f.y-tt*140,14+tt*30,0,TAU);ctx.fillStyle='#ff5b6e';ctx.fill();}ctx.globalAlpha=1;
 ctx.font='34px Bangers, Impact, sans-serif';ctx.textAlign='center';ctx.lineWidth=7;ctx.strokeStyle=INK;ctx.strokeText('İKMAL '+k,f.x,f.y-120);ctx.fillStyle='#FFD34D';ctx.fillText('İKMAL '+k,f.x,f.y-120);}}

/* ---------- yardımcılar ---------- */
let W=0,H=0,DPR=1,ZM=1,VW=0,VH=0;
function resize(){DPR=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR;cv.style.width=W+'px';cv.style.height=H+'px';ctx.setTransform(DPR,0,0,DPR,0,0);;ZM=clamp(Math.min(W,H)/600,.8,1.45);VW=W/ZM;VH=H/ZM;}
addEventListener('resize',resize);resize();
function toast(t){const e=$('#toast');e.textContent=t;e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display='none',2200);}
/* ---------- SES: sitenin kendi sinematik ses paketi (../audio/sfx.mp3) + savaş müziği ---------- */
const SPR={"intro":[0,4.9],"whoosh":[5.05,.875],"slam":[6.075,2],"flip":[8.226,.421],"deal":[8.797,.486],"cardhit":[9.434,.538],"win":[10.121,2.85],"lose":[13.121,2.124],"tie":[15.395,1.419],"thunder":[16.964,2.655],"smash":[19.769,2.267],"beam":[22.186,2.294],"portal":[24.631,2.832],"web":[27.613,.629],"shield":[28.392,2],"slash":[30.542,.637],"magic":[31.33,2.398],"cosmic":[33.878,2.888],"zap":[36.916,.891],"coin":[37.958,1.022],"riser":[39.129,2.486],"key":[41.765,.037],"fire":[41.953,2.065],"arrow":[44.168,.665],"boom":[44.983,2.969],"spark":[48.101,.71],"confirm":[48.961,.416],"swap":[49.527,.561],"turn":[50.237,1.313],"join":[51.701,1.186],"reveal":[53.036,2.29]};
/* olay → [sprite parçası, ses, hız, en fazla süre] */
const SEV={click:['flip',.3,1.35,.2],chat:['confirm',.35,1.1],hit:['arrow',.32,1.15,.35],melee:['slash',.4,1.05],mine:['cardhit',.38,1.3,.3],
 lvl:['coin',.55,1],die:['lose',.6,1],kill:['boom',.55,1.1,1.1],win:['win',.7,1],dash:['whoosh',.45,1.2,.5],respawn:['portal',.45,1.1,1],
 hurt:['cardhit',.55,.72,.35],storm:['thunder',.55,1],base:['boom',.6,.9,1.6],zone:['riser',.42,1,1.4],orb:['coin',.16,1.7,.25],
 hitm:['spark',.3,1.5,.18],pickup:['swap',.45,1.1],chest:['reveal',.45,1.2,1],jump:['whoosh',.5,.8,.7],land:['slam',.45,1.25,.5]};
/* kahramana göre atış sesi */
const SHOT={cap:['shield',.3,1.4,.3],spd:['web',.4,1.1],ice:['zap',.3,.75,.35],wol:['slash',.38,1.15],pan:['slash',.38,1.05],beast:['slash',.36,1.2],dare:['slash',.36,1.3],sam:['slash',.4,.95],angela:['slash',.4,1.1],venom:['slash',.4,.8],aci:['slash',.32,1.25],
 im:['beam',.3,1.5,.3],sup:['beam',.32,1.3,.32],sent:['beam',.32,1.1,.35],hyper:['beam',.32,1.2,.35],vis:['beam',.28,1.6,.28],
 thor:['thunder',.32,1.3,.45],storm:['zap',.32,1.1,.4],surf:['zap',.3,.85,.45],nova:['zap',.28,1.3,.35],
 hulk:['smash',.35,1.2,.35],apoc:['smash',.38,.95,.4],shehulk:['smash',.34,1.3,.32],groot:['smash',.36,.85,.4],thanos:['cosmic',.36,1.4,.45],doom:['cosmic',.34,1.6,.4],
 dead:['arrow',.3,1.4,.3],cable:['arrow',.34,.9,.35],rocket:['arrow',.24,1.7,.22],gamb:['flip',.32,.9,.25],ant:['whoosh',.3,1.7,.25],
 doc:['magic',.3,1.5,.35],witch:['magic',.3,1.3,.35],loki:['magic',.3,1.7,.3],prof:['magic',.3,1.1,.4],mag:['magic',.3,.9,.38],moon:['spark',.32,1,.3],torch:['fire',.32,1.4,.35]};
const WSHOT={mjolnir:['thunder',.36,1.2,.5],vibra:['shield',.3,1.6,.28],web:['web',.36,1.25],reactor:['beam',.26,1.8,.22],ice:['zap',.3,.7,.35],storm:['zap',.32,1,.4]};
let __ac=null,__spr=null,__sprL=null,__mus=null,__musL=null,__musSrc=null,__musG=null,__master=null;
const __muted=()=>{try{return localStorage.getItem('arena_mute')==='1'}catch(e){return false}};
function AC(){if(!__ac){try{__ac=new (window.AudioContext||window.webkitAudioContext)();__master=__ac.createGain();__master.gain.value=.9;
  const comp=__ac.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=5;__master.connect(comp);comp.connect(__ac.destination);}catch(e){}}
 if(__ac&&__ac.state==='suspended')__ac.resume();return __ac;}
const __dec=(a,buf)=>new Promise((res,rej)=>{const p=a.decodeAudioData(buf,res,rej);if(p&&p.then)p.then(res,rej);});
function sfxPreload(){const a=AC();if(!a||__sprL)return;__sprL=fetch('../audio/sfx.mp3').then(r=>r.arrayBuffer()).then(b=>__dec(a,b)).then(b=>{__spr=b;}).catch(()=>{});}
const __last={};let __voices=0;
function playSpr(name,vol,rate,maxD,pan){const a=AC();if(!a||__muted())return false;if(!__spr){sfxPreload();return false;}const m=SPR[name];if(!m)return false;
 if(__voices>14)return true;const now=a.currentTime,key=name+'|'+(rate||1);if(__last[key]&&now-__last[key]<.045)return true;__last[key]=now;
 const d=Math.min(m[1],maxD||m[1]),s=a.createBufferSource(),g=a.createGain();s.buffer=__spr;s.playbackRate.value=(rate||1)*(0.96+Math.random()*.08);
 g.gain.setValueAtTime(vol||.5,now);if(d<m[1])g.gain.setTargetAtTime(0,now+d*.65/(rate||1),d*.12);
 let out=g;if(pan&&a.createStereoPanner){const pn=a.createStereoPanner();pn.pan.value=clamp(pan,-1,1);g.connect(pn);out=pn;}
 s.connect(g);out.connect(__master);__voices++;s.onended=()=>{__voices--;};s.start(now,m[0],d+.05);s.stop(now+d/(rate||1)+.2);return true;}
/* yedek: dosya henüz yüklenmediyse kısa sentez */
function tone(f,d,type,v){const a=AC();if(!a)return;const t=a.currentTime,o=a.createOscillator(),g=a.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(v||.1,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(__master);o.start(t);o.stop(t+d+.03);}
function sfx(k,o){if(__muted())return;AC();const e=SEV[k];if(!e)return;if(!playSpr(e[0],e[1]*((o&&o.v)||1),e[2],e[3],o&&o.pan))tone(k==='hurt'?140:k==='lvl'?660:420,.08,'triangle',.06);}
function shotSfx(p,far){if(__muted())return;const e=(p.weapon&&WSHOT[p.weapon])||SHOT[p.hero]||SEV.hit;const mp=me();let v=1,pan=0;
 if(far&&mp){const d=Math.hypot(p.x-mp.x,p.y-mp.y);if(d>900)return;v=Math.max(0,1-d/900)*.55;pan=(p.x-mp.x)/700;}
 playSpr(e[0],e[1]*v,e[2],e[3],pan);}
/* savaş müziği (sitenin müziği), düşük seste */
function musicStart(){const a=AC();if(!a||__muted()||__musSrc)return;
 const go=()=>{if(__musSrc||!__mus||__muted())return;__musG=a.createGain();__musG.gain.value=0;__musG.gain.linearRampToValueAtTime(.16,a.currentTime+2);__musSrc=a.createBufferSource();__musSrc.buffer=__mus;__musSrc.loop=true;__musSrc.connect(__musG);__musG.connect(__master);__musSrc.start();};
 if(__mus)return go();if(!__musL)__musL=fetch('../audio/music.mp3').then(r=>r.arrayBuffer()).then(b=>__dec(a,b)).then(b=>{__mus=b;go();}).catch(()=>{});}
function musicStop(){if(__musSrc){try{const a=AC();__musG.gain.setTargetAtTime(0,a.currentTime,.4);const s=__musSrc;setTimeout(()=>{try{s.stop();}catch(e){}},1500);}catch(e){}__musSrc=null;}}
/* ---------- oyun durumu ---------- */
let G=null, cam={x:0,y:0}, parts=[], floats=[], swings=[], rings=[], ghosts=[], net=null, myId='me', host=false, snapT=0,dashBuf=false;
function recalc(p){const h=HEROES[p.hero]||HEROES.aci;p.maxHp=100+(h.hp||0)+(p.upg.hp||0)*30;if(p.hp>p.maxHp)p.hp=p.maxHp;}
function mkPlayer(id,name,hero,x,y,isBot){const h=HEROES[hero]||HEROES.aci;return{id,name,hero,x,y,vx:0,vy:0,hp:100+(h.hp||0),maxHp:100+(h.hp||0),sh:0,maxSh:100,lvl:1,xp:0,xpN:60,kills:0,score:0,alive:true,face:0,cd:0,mineT:0,earned:0,bot:isBot||false,col:HUES[(id.length*7+id.charCodeAt(0))%HUES.length],team:-1,em:h.em,upg:{},ifr:0,hurt:0,prot:8,bulwark:10,dashT:0,dashCd:0,inp:{x:0,y:0,atk:false},weapon:'',wslot:0,inv:[],healT:0,overT:0,dmgDealt:0,specT:0,marker:null};}
/* deterministik dünya — host ile client aynı haritayı görür */
function genWorld(seed,br){let s=(seed>>>0)||12345;const R=()=>(s=(s*1664525+1013904223)>>>0)/4294967296;
 const rr=(a,b)=>a+R()*(b-a),ri2=(a,b)=>(a+R()*(b-a+1))|0;
 const ores=[];
 if(!br){ores.push({x:WORLD/2+rr(-220,220),y:WORLD/2+rr(-220,220),r:84,hp:1500,maxHp:1500,type:'core',taken:{},respawn:0});
  const no=Math.round(70+WORLD/55);for(let i=0;i<no;i++){let x,y,ok=0;while(ok++<60){x=rr(180,WORLD-180);y=rr(180,WORLD-180);if(Math.hypot(x-WORLD/2,y-WORLD/2)>470)break;}
   const roll=R(),t=(roll<.10?'gold':roll<.20?'ice':roll<.30?'lava':roll<.36?'ruby':roll<.41?'void':'rock');
   const r=t==='gold'?ri2(17,21):t==='rock'?ri2(14,22):ri2(16,24);
   const hp=t==='gold'?ri2(95,150):t==='ruby'?ri2(160,240):t==='void'?ri2(120,180):t==='lava'?ri2(60,95):ri2(30,75);
   ores.push({x,y,r,hp,maxHp:hp,type:t,taken:{}});}}
 const chests=[],houses=[],wkList=Object.keys(WEAPONS);
 if(br){
  const zones=[],roads=[],towns=[],decor=[];
  /* MAHALLELER: sokak ızgarası, her parselde bir ev; Marvel mekân isimleri */
  const TN=['QUEENS','HELL\'S KITCHEN','HARLEM','BROOKLYN','WESTCHESTER','WAKANDA KÖYÜ','LATVERİA','GENOSHA','MADRİPOOR','NEW ASGARD','SOKOVİA','KNOWHERE','TİMELY','SALEM CENTER','STARK SANAYİ','SANCTUM','BAXTER','XAVİER OKULU'];
  const nT=Math.round(clamp(WORLD*WORLD/5.2e6,6,17)),LW=330,LH=300,RW=96;
  const tnames=[...TN].sort(()=>R()-.5);
  for(let t=0;t<nT;t++){const cols=3+((R()*2)|0),rows=2+((R()*2)|0),tw=cols*LW+(cols+1)*RW,th=rows*LH+(rows+1)*RW;let cx,cy,ok=0;
   while(ok++<200){cx=rr(140+tw/2,WORLD-140-tw/2);cy=rr(140+th/2,WORLD-140-th/2);if(towns.every(q=>Math.abs(cx-q.x)>(tw+q.w)/2+260||Math.abs(cy-q.y)>(th+q.h)/2+260))break;}if(ok>=200)continue;
   const x0=cx-tw/2,y0=cy-th/2,tn={x:cx,y:cy,w:tw,h:th,n:tnames[t%tnames.length]};towns.push(tn);
   for(let c=0;c<=cols;c++)roads.push({x:x0+c*(LW+RW),y:y0,w:RW,h:th,v:1});for(let r=0;r<=rows;r++)roads.push({x:x0,y:y0+r*(LH+RW),w:tw,h:RW,v:0});
   for(let c=0;c<cols;c++)for(let r=0;r<rows;r++){const lx=x0+RW+c*(LW+RW),ly=y0+RW+r*(LH+RW);
    if(R()<.16){for(let k=0;k<5;k++)decor.push({x:lx+rr(40,LW-40),y:ly+rr(40,LH-40),r:rr(22,38),k:'tree'});chests.push({x:lx+LW/2,y:ly+LH/2,r:24,hp:32,maxHp:32,weapon:wkList[(R()*wkList.length)|0],opened:false});continue;}
    const big=R()<.35,w=big?rr(250,LW-34):rr(170,240),h=big?rr(210,LH-34):rr(150,210),x=lx+rr(14,LW-w-14),y=ly+rr(14,LH-h-14);
    /* kapı en yakın sokağa baksın */
    const dTop=y-ly,dBot=ly+LH-(y+h),dL=x-lx,dR=lx+LW-(x+w);const door=r===0&&R()<.5?0:r===rows-1&&R()<.5?1:[[dTop,0],[dBot,1],[dL,2],[dR,3]].sort((p,q)=>p[0]-q[0])[(R()*2)|0][1];
    houses.push({x,y,w,h,door,doorOpen:false,roof:(R()*5)|0});
    const nc=big?2:1+(R()<.35?1:0);for(let k=0;k<nc;k++)chests.push({x:x+40+R()*(w-80),y:y+40+R()*(h-80),r:24,hp:32,maxHp:32,weapon:wkList[(R()*wkList.length)|0],opened:false});
    if(R()<.6)decor.push({x:lx+(R()<.5?18:LW-18),y:ly+(R()<.5?18:LH-18),r:rr(14,22),k:'bush'});}}
  /* mahalle dışında dağınık sandıklar ve ağaçlar */
  const nOut=Math.round(WORLD*WORLD/1.6e6);
  for(let i=0;i<nOut;i++){let x,y,ok=0;while(ok++<90){x=rr(160,WORLD-160);y=rr(160,WORLD-160);if(towns.every(q=>Math.abs(x-q.x)>q.w/2+60||Math.abs(y-q.y)>q.h/2+60)&&chests.every(q=>Math.hypot(x-q.x,y-q.y)>200))break;}
   if(ok<90)chests.push({x,y,r:24,hp:32,maxHp:32,weapon:wkList[(R()*wkList.length)|0],opened:false});}
  for(let i=0;i<Math.round(WORLD/45);i++){const x=rr(80,WORLD-80),y=rr(80,WORLD-80);if(towns.every(q=>Math.abs(x-q.x)>q.w/2+40||Math.abs(y-q.y)>q.h/2+40))decor.push({x,y,r:rr(24,46),k:R()<.7?'tree':'rock'});}
  const nodes=[];
  for(let i=0;i<Math.round(WORLD/750);i++){let x,y,ok=0;while(ok++<80){x=rr(200,WORLD-200);y=rr(200,WORLD-200);if(nodes.every(q=>Math.hypot(x-q.x,y-q.y)>420)&&towns.every(q=>Math.abs(x-q.x)>q.w/2+40||Math.abs(y-q.y)>q.h/2+40))break;}
   if(ok<80)nodes.push({x,y,r:26,hp:480,maxHp:480});}
  let x0,y0,x1,y1;const e=(R()*4)|0;
  if(e===0){x0=rr(60,WORLD-360);y0=60;x1=x0+rr(-320,320);y1=WORLD-60;}
  else if(e===1){x0=rr(360,WORLD-60);y0=60;x1=x0+rr(-320,320);y1=WORLD-60;}
  else if(e===2){x0=60;y0=rr(60,WORLD-360);y1=y0+rr(-320,320);x1=WORLD-60;}
  else{x0=WORLD-60;y0=rr(60,WORLD-360);y1=y0+rr(-320,320);x1=60;}
  const pd=Math.hypot(x1-x0,y1-y0);
  return {ores,chests,houses,nodes,zones,roads,towns,decor,plane:{x0,y0,x1,y1,t:0,dur:Math.max(30,pd/135)}};}
 return {ores,chests,houses,nodes:[],zones:[],plane:null};}
/* 5x4 grid — her oyuncu farklı bölgeye dağılır */
function spawnPt(k){const cols=5,rows=4,cw=WORLD/cols,ch=WORLD/rows,cell=(k*7)%20,cx=cell%cols,cy=(cell/cols)|0;
 return{x:clamp(cx*cw+cw/2+rnd(-cw*.3,cw*.3),60,WORLD-60),y:clamp(cy*ch+ch/2+rnd(-ch*.3,ch*.3),60,WORLD-60)};}
function assignTeams(){if(!G||!G.teams)return;const cnt=[0,0,0,0];
 for(const p of G.players)if(p.team>=0&&p.team<4)cnt[p.team]++;
 const free=G.players.filter(p=>p.team<0||p.team>3).sort(()=>Math.random()-.5);
 for(const p of free){let bi=0;for(let i=1;i<4;i++)if(cnt[i]<cnt[bi])bi=i;p.team=bi;cnt[bi]++;}
 for(const p of G.players){const bs=G.bases[p.team];if(bs&&p.alive){const a=Math.random()*TAU,rr=rnd(230,430);p.x=clamp(bs.x+Math.cos(a)*rr,60,WORLD-60);p.y=clamp(bs.y+Math.sin(a)*rr,60,WORLD-60);}}}
function mkBases(seed){let s=(seed>>>0)||777;const R=()=>(s=(s*1664525+1013904223)>>>0)/4294967296;
 return TEAMS.map((t,i)=>({x:WORLD*(i%2?.76:.24)+(R()-.5)*140,y:WORLD*(i<2?.24:.76)+(R()-.5)*140,r:74,hp:800,maxHp:800,c:t.c,n:t.n,team:i,hurt:0}));}
function hitBase(bs,dmg,p){if(!bs||bs.hp<=0)return;if(p&&p.team>=0&&p.team===bs.team)return;bs.hp-=dmg;bs.hurt=.15;bs.warn=3;G.flash=Math.max(G.flash,.22);
 if(!bs._cw||bs._cw<performance.now()){bs._cw=performance.now()+4000;chatPush('⚠️ BAZ',bs.n+' BAZINA SALDIRI VAR!'+(p&&p.name?' — '+p.name:''));}
 burst(bs.x+rnd(-bs.r,bs.r)*.4,bs.y+rnd(-bs.r,bs.r)*.4,bs.c,5);
 if(bs.hp<=0){bs.hp=0;chatPush('⚔️',bs.n+' BAZE YIKILDI! '+TEAMS[bs.team].n+' takımı elendi!');sfx('base');
  for(const q of G.players)if(q.alive&&q.team===bs.team){q.alive=false;q.streak=0;q.deaths=(q.deaths||0)+1;floats.push({x:q.x,y:q.y-30,t:'☠',c:'#ff5b6e',l:1.4});}
  burst(bs.x,bs.y,bs.c,50);burst(bs.x,bs.y,'#fff',30);}}
function xpNeed(l){return 30+l*22;}
/* ---------- görevler ---------- */
const QUESTS=[
 {id:'mine',em:'⛏️',n:'12 maden kır',key:'mine',need:12,rw:50},
 {id:'gold',em:'🪙',n:'5 altın maden',key:'gold',need:5,rw:70},
 {id:'kill',em:'💀',n:'3 rakip öldür',key:'kill',need:3,rw:90},
 {id:'boss',em:'💎',n:'Boss madeni kır',key:'boss',need:1,rw:160},
 {id:'xp',em:'✨',n:'300 XP topla',key:'xp',need:300,rw:60},
 {id:'dash',em:'💨',n:'5 atılma yap',key:'dash',need:5,rw:40},
];
function initQuests(p){if(p.quests)return;const pool=[...QUESTS].sort(()=>Math.random()-.5).slice(0,3);p.quests=pool.map(q=>({def:q,prog:0,done:false}));p.qp={};}
function qAdd(p,key,n){if(!p||!p.quests)return;for(const q of p.quests){if(q.done||q.def.key!==key)continue;q.prog+=n;if(q.prog>=q.def.need){q.done=true;q.prog=q.def.need;p.xp+=q.def.rw;p.earned=(p.earned||0)+q.def.rw;p.score+=30;if(p.id===myId){sfx('lvl');floats.push({x:p.x,y:p.y-52,t:'✅ '+q.def.n+'  +'+q.def.rw+'XP',c:'#7CFC9A',l:1.6});toast('✅ GÖREV TAMAM: '+q.def.n);}}}}
function questsHTML(p){if(!p||!p.quests)return'';return p.quests.map(q=>`<div class="q${q.done?' done':''}">${q.def.em} ${esc(q.def.n)} <b>${Math.min(q.prog,q.def.need)}/${q.def.need}</b></div>`).join('');}
/* ---------- giriş ---------- */
const keys={};let joy={on:false,id:-1,dx:0,dy:0}, atkHold=false, jumpBuf=false;
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.key===' '){e.preventDefault();atkHold=true;jumpBuf=true;}if(e.key==='Shift'&&!e.repeat)dashBuf=true;
 if((e.key==='1'||e.key==='2')&&G&&!G.over){const p=me();if(p&&p.inv&&p.inv.length){const s=+e.key-1;if(p.inv[s]){p.wslot=s;p.weapon=p.inv[s];floats.push({x:p.x,y:p.y-40,t:'🔫 '+WEAPONS[p.weapon].n,c:'#ffd34d',l:.8});sfx('click');}}}
 if(e.key.toLowerCase()==='h'&&G&&!G.over){const p=me();if(p&&p.alive&&p.hp<p.maxHp*.95&&!(p.healT>0)){p.healT=2.6;floats.push({x:p.x,y:p.y-40,t:'💚 İYİLEŞİYOR...',c:'#7CFC9A',l:1});sfx('lvl');}}
 if(e.key.toLowerCase()==='e'&&!e.repeat&&G&&!G.over&&!G.spectating){const p=me();if(p&&p.alive&&!p.plane)toggleDoor();}
 if(e.key.toLowerCase()==='m'&&!e.repeat&&G&&!G.over&&!G.paused){G.bigMap=!G.bigMap;sfx('click');}
 if((e.key==='q'||e.key==='e')&&G&&G.spectating)cycleSpec(e.key==='q'?-1:1);
 if(e.key.toLowerCase()==='t'&&!e.repeat&&G&&!G.over&&!G.paused){const i=$('#chatTxt');if(i&&document.activeElement!==i){e.preventDefault();i.focus();}}});
$('#chatTxt').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();chatSend();$('#chatTxt').blur();}if(e.key==='Escape')$('#chatTxt').blur();e.stopPropagation();});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;if(e.key===' ')atkHold=false;});
const mouse={x:innerWidth/2,y:innerHeight/2};let mouseUsed=false;
cv.addEventListener('pointerdown',e=>{if(G&&G.br){const mp=me();if(mp&&mp.plane){mp.marker={x:clamp(e.clientX/ZM+cam.x,40,WORLD-40),y:clamp(e.clientY/ZM+cam.y,40,WORLD-40)};sfx('click');return;}
  if(G.houses){const wx=e.clientX/ZM+cam.x,wy=e.clientY/ZM+cam.y;let bd=1e9,bh=null;if(G.houses)for(const hs of G.houses){const d=doorRect(hs),dd=Math.hypot(wx-(d.x+d.w/2),wy-(d.y+d.h/2));if(dd<bd){bd=dd;bh=hs;}}if(bh&&bd<140&&Math.hypot(mp.x-bh.x-bh.w/2,mp.y-bh.y-bh.h/2)<bh.w*.75){toggleDoor();return;}}}if(e.pointerType==='mouse'){mouseUsed=true;atkHold=true;return;}if(e.clientX<innerWidth*.45&&e.clientY>innerHeight*.5){joy.on=true;joy.id=e.pointerId;joyX(e);}});
addEventListener('pointermove',e=>{mouse.x=e.clientX;mouse.y=e.clientY;if(e.pointerType==='mouse')mouseUsed=true;if(joy.on&&e.pointerId===joy.id)joyX(e);});
addEventListener('pointerup',e=>{if(e.pointerId===joy.id){joy.on=false;joy.dx=joy.dy=0;drawJoy();}});
function joyX(e){const j=$('#joy').getBoundingClientRect(),cx=j.left+j.width/2,cy=j.top+j.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const m=Math.hypot(dx,dy),mx=j.width/2-14;if(m>mx){dx=dx/m*mx;dy=dy/m*mx;}joy.dx=dx/mx;joy.dy=dy/mx;drawJoy();}
function drawJoy(){const k=$('#joyKnob');if(k)k.style.transform=`translate(${joy.dx*34}px,${joy.dy*34}px)`;}
$('#atkBtn').addEventListener('pointerdown',e=>{e.preventDefault();atkHold=true;jumpBuf=true;});
addEventListener('pointerup',()=>atkHold=false);
$('#dashBtn').addEventListener('pointerdown',e=>{e.preventDefault();dashBuf=true;});
$('#jumpBtn').addEventListener('pointerdown',e=>{e.preventDefault();jumpBuf=true;});
$('#healBtn').addEventListener('pointerdown',e=>{e.preventDefault();const p=me();if(p&&p.alive&&p.hp<p.maxHp*.95&&!(p.healT>0)){p.healT=2.6;floats.push({x:p.x,y:p.y-40,t:'💚 İYİLEŞİYOR...',c:'#7CFC9A',l:1});sfx('lvl');}});
addEventListener('touchstart',()=>{if('ontouchstart' in window){$('#joy').style.display='block';$('#atkBtn').style.display='block';$('#dashBtn').style.display='block';$('#dashBtn').hidden=false;$('#jumpBtn').style.display='block';$('#jumpBtn').hidden=false;}},{once:true});
function readInput(p){const k=keys;let x=(k['d']||k['arrowright']?1:0)-(k['a']||k['arrowleft']?1:0),y=(k['s']||k['arrowdown']?1:0)-(k['w']||k['arrowup']?1:0);
 if(joy.on){x+=joy.dx;y+=joy.dy;}const m=Math.hypot(x,y);if(m>1){x/=m;y/=m;}p.inp.x=x;p.inp.y=y;p.inp.atk=atkHold;
 if(mouseUsed)p.aim={x:mouse.x/ZM+cam.x,y:mouse.y/ZM+cam.y};
 else if(x||y)p.aim={x:p.x+x*240,y:p.y+y*240};}
/* ---------- savaş & maden ---------- */
function damage(t,d,from){if(!t.alive||t.prot>0)return;if((t.bulwark||0)>0)d*=.5;if(from&&from.upg&&(from.upg.crit||0)>0&&Math.random()<from.upg.crit*.12){d*=1.8;if(t===me())floats.push({x:t.x,y:t.y-62,t:'💥 CRİTİK!',c:'#ffd34d',l:.9});}t.healT=0;let shd=0;if(t.sh>0){shd=Math.min(t.sh,d);t.sh-=shd;d-=shd;}if(from&&from.alive)from.dmgDealt=(from.dmgDealt||0)+d+shd;t.hp-=d;t.hurt=.18;floats.push({x:t.x+rnd(-10,10),y:t.y-pr(t)-14,t:'-'+Math.round(d),c:d>30?'#ff5b6e':'#ffb3b3',l:.6,big:d>30?1:0});t.lastDmg={x:from?from.x:t.x,y:from?from.y:t.y,at:performance.now(),n:from?from.name:null};if(t===me()){G.shake=.3;if(t.hp>0)sfx('hurt');}else if(from&&from.id===myId)sfx('hitm');burst(t.x,t.y,t.col,6);if((t===me()||from===me())&&t.alive)G.hitStop=Math.max(G.hitStop||0,.035);if(from&&from.alive)for(let i=0;i<5;i++)parts.push({x:t.x,y:t.y,vx:rnd(-140,140),vy:rnd(-140,140),l:.22,c:'#ffffff',r:rnd(1.5,3)});if(t===me())floats.push({x:t.x,y:t.y-48,t:'⚔ '+(from?from.name:'HASAR'),c:'#ff9f9f',l:.9});if(t.hp<=0){t.hp=0;t.alive=false;t.deaths=(t.deaths||0)+1;t.streak=0;G.hitStop=Math.max(G.hitStop||0,.14);G.shake=Math.max(G.shake||0,.5);G.flash=Math.max(G.flash||0,.28);rings.push({x:t.x,y:t.y,t:0,c:'#ff5b6e'});burst(t.x,t.y,'#ff5b6e',18);floats.push({x:t.x,y:t.y-30,t:POWS[ri(0,POWS.length-1)],pow:1,c:'#FF3B4E',bg:'#FFD34D',rot:rnd(-.3,.2),l:1.2});if(from&&from.alive){from.kills++;from.streak=(from.streak||0)+1;from.score+=50+(from.streak>=3?from.streak*15:0);qAdd(from,'kill',1);sfx('die');if(from===me())sfx('kill');G.killFeed=G.killFeed||[];G.killFeed.unshift({k:from.name,v:t.name,c:from.col||'#ffd34d',t:performance.now()});if(G.killFeed.length>5)G.killFeed.pop();floats.push({x:t.x,y:t.y-30,t:'☠ '+from.name,c:'#ff5b6e',l:1.4});if(from.streak>0&&from.streak%3===0){floats.push({x:from.x,y:from.y-52,t:'🔥 SERİ ×'+from.streak,c:'#ff9f1c',l:1.6});chatPush(from.name,'SERİ ×'+from.streak+'! 🔥');}else if(from.streak>=2)floats.push({x:from.x,y:from.y-46,t:'⚡x'+from.streak,c:'#9adcff',l:.9});}else floats.push({x:t.x,y:t.y-30,t:'☠',c:'#ff5b6e',l:1});}}
function attack(p){if(p.cd>0||!isFinite(p.x)||!isFinite(p.y))return;p.prot=0;const h=HEROES[p.hero]||HEROES.aci,u=p.upg,aspd=1+(u.aspd||0)*0.15,w=WEAPONS[p.weapon]||{};
 const aim=(p.aim&&isFinite(p.aim.x)&&isFinite(p.aim.y))?p.aim:{x:p.x+Math.cos(p.face||0),y:p.y+Math.sin(p.face||0)};
 p.face=Math.atan2(aim.y-p.y,aim.x-p.x);const ad=dist(p,aim);p.cd=h.cd/aspd*(w.cd||1);
 const dmg0=(12+h.dmg*6)*(1+(u.dmg||0)*0.18)*(w.dmg||1)*((p.overT||0)>0?1.35:1)*(G.br&&!p.weapon?.5:1),bs=(h.boltSpd||520)*(w.spd||1);
 const dmg=h.heavy?dmg0*1.9:dmg0,br2=(h.heavy?(h.boltR||7)+8:(h.boltR||7))+(w.r||0),bsp=h.heavy?bs*.5:bs,bl=(h.boltLife||.9)*(1+(u.rng||0)*.12)*(w.spd&&w.spd<1?1.5:1);
 if(h.blink&&ad>50&&ad<340){p.x=clamp(aim.x-Math.cos(p.face)*36,30,WORLD-30);p.y=clamp(aim.y-Math.sin(p.face)*36,30,WORLD-30);burst(p.x,p.y,'#ffd34d',12);}
 const mkB=a=>{G.bolts.push({x:p.x,y:p.y,vx:Math.cos(a)*bsp,vy:Math.sin(a)*bsp,dmg:dmg*1.05,from:p.id,team:p.team,t:0,life:bl,r:br2,pierce:(h.pierce?2:0)+(w.pierce||0),chain:!!(h.chain||w.chain),hit:{},c:w.c||h.c,slow:w.slow||h.slow,slowDur:w.slowDur||h.slowDur||1.2,knock:!!(h.knock||w.knock),splash:!!h.splash});};
 const n=w.multi||(h.dual?2:(h.multi||1));for(let i=0;i<n;i++)mkB(p.face+(n>1?(i-(n-1)/2)*.16:0));
 if(h.slam){p.x=clamp(p.x+Math.cos(p.face)*16,30,WORLD-30);p.y=clamp(p.y+Math.sin(p.face)*16,30,WORLD-30);}
 burst(p.x+Math.cos(p.face)*22,p.y+Math.sin(p.face)*22,h.c,8);if(p.id===myId)parts.push({x:p.x+Math.cos(p.face)*26,y:p.y+Math.sin(p.face)*26,vx:0,vy:0,l:.12,c:'#fff',r:7});
 shotSfx(p,p.id!==myId);}
function hitOre(o,dmg,p){o.hp-=dmg;burst(o.x+rnd(-o.r,o.r)*.5,o.y+rnd(-o.r,o.r)*.5,o.type==='gold'?'#FFD34D':o.type==='lava'?'#ff7a3d':'#8a6a4a',4);
 if(p&&p.quests){qAdd(p,'mine',1);if(o.type==='gold')qAdd(p,'gold',1);if(o.type==='core')qAdd(p,'boss',1);}
 if(o.hp<=0){const big=o.type==='core',gold=o.type==='gold',mult={gold:2.2,ruby:3.2,void:2.4}[o.type]||1,bx=o.type==='ruby'?ri(40,70):o.type==='void'?ri(30,55):big?100:ri(12,22),xp=Math.round(bx*mult),sh=big?30:ri(1,4);
  const nOrb=big?18:gold?9:(o.type==='ruby'||o.type==='void')?12:6;
  for(let i=0;i<nOrb;i++)G.orbs.push({x:o.x+rnd(-o.r,o.r),y:o.y+rnd(-o.r,o.r),v:xp/nOrb});
  o.respawn=big?30:gold?16:o.type==='ruby'?24:o.type==='void'?20:ri(8,15);floats.push({x:o.x,y:o.y-20,t:big?'💎 BOSS MADEN!':gold?'🪙 ALTIN!':'maden',c:big?'#FFB627':gold?'#FFD34D':'#c9a06a',l:1.4});if(p&&p.id===myId)sfx('mine');burst(o.x,o.y,gold?'#FFD34D':'#FFB627',big?34:gold?16:10);}}
function planePos(){if(G.plPos)return G.plPos;const pl=G.plane;if(!pl)return null;const k=clamp(pl.t/pl.dur,0,1);
 return{x:lerp(pl.x0,pl.x1,k),y:lerp(pl.y0,pl.y1,k)+Math.sin(pl.t*1.8)*9,a:Math.atan2(pl.y1-pl.y0,pl.x1-pl.x0)};}
const ZONE_SPD=[{settle:20,warn:24,shr:.78,min:200,lk:.38},{settle:15,warn:18,shr:.72,min:180,lk:.5},{settle:9,warn:12,shr:.6,min:150,lk:.72}];
function doorRect(hs){const T=10,DW=48,cx=hs.x+hs.w/2,cy=hs.y+hs.h/2;
 return hs.door===0?{x:cx-DW/2,y:hs.y,w:DW,h:T}:hs.door===1?{x:cx-DW/2,y:hs.y+hs.h-T,w:DW,h:T}:hs.door===2?{x:hs.x,y:cy-DW/2,w:T,h:DW}:{x:hs.x+hs.w-T,y:cy-DW/2,w:T,h:DW};}
function houseWalls(hs){const T=10,DW=48,out=[];
 const sides=[{x:hs.x,y:hs.y,w:hs.w,h:T,door:hs.door===0},{x:hs.x,y:hs.y+hs.h-T,w:hs.w,h:T,door:hs.door===1},{x:hs.x,y:hs.y,w:T,h:hs.h-T,door:hs.door===2},{x:hs.x+hs.w-T,y:hs.y,w:T,h:hs.h-T,door:hs.door===3}];
 for(const s of sides){if(s.door&&hs.doorOpen){if(s.h>s.w){const sg=(s.h-DW)/2;out.push([s.x,s.y,s.w,sg],[s.x,s.y+s.h-sg,s.w,sg]);}else{const sg=(s.w-DW)/2;out.push([s.x,s.y,sg,s.h],[s.x+s.w-sg,s.y,sg,s.h]);}}else out.push([s.x,s.y,s.w,s.h]);}
 return out;}
function houseAt(x,y){if(!G||!G.houses)return null;for(const hs of G.houses)if(x>hs.x+4&&x<hs.x+hs.w-4&&y>hs.y+4&&y<hs.y+hs.h-4)return hs;return null;}
function hiddenInside(x,y){const h=houseAt(x,y);if(!h)return false;const mp=me();return !(mp&&houseAt(mp.x,mp.y)===h);}
function toggleDoor(){if(!G||!G.houses)return;const p=me();if(!p||!p.alive)return;let best=null,bd=1e9;
 for(const hs of G.houses){const d=doorRect(hs),dd=Math.hypot(p.x-(d.x+d.w/2),p.y-(d.y+d.h/2));if(dd<bd){bd=dd;best=hs;}}
 if(best&&bd<110){best.doorOpen=!best.doorOpen;sfx('click');const d=doorRect(best);floats.push({x:d.x+d.w/2,y:d.y-14,t:best.doorOpen?'🚪 KAPI AÇIK':'🚪 KAPI KAPALI',c:'#ffd34d',l:1.1});}}
function housePush(p){if(!G.houses)return;const r=pr(p)+2;
 for(const hs of G.houses)for(const w of houseWalls(hs)){const nx=clamp(p.x,w[0],w[0]+w[2]),ny=clamp(p.y,w[1],w[1]+w[3]),dx=p.x-nx,dy=p.y-ny,d2=dx*dx+dy*dy;
  if(d2<r*r&&d2>.001){const d=Math.sqrt(d2),pu=(r-d)/d;p.x+=dx*pu;p.y+=dy*pu;}}}
function updatePlayer(p,dt){if(!p.alive)return;const h=HEROES[p.hero]||HEROES.aci;
 if(!isFinite(p.inp.x))p.inp.x=0;if(!isFinite(p.inp.y))p.inp.y=0;if(!isFinite(p.inp.atk))p.inp.atk=false;
 if(p.plane){const pp=planePos();if(pp){const ca=Math.cos(pp.a),sa=Math.sin(pp.a),sd=p.seat||0,lat=(sd%3)-1;
   p.x=clamp(pp.x-ca*sd*8-sa*lat*13,30,WORLD-30);p.y=clamp(pp.y-sa*sd*8+ca*lat*13,30,WORLD-30);}
  p.vx*=.8;p.vy*=.8;p.cd=999;p.ifr=999;p.hurt=0;p.prot=Math.max(0,p.prot-dt*2);p.bulwark=Math.max(0,(p.bulwark||0)-dt*2);
  if(jumpBuf&&p.id===myId){jumpBuf=false;p.plane=false;p.dive=H*.95;p.jflag=1;p.marker=null;sfx('jump');floats.push({x:p.x,y:p.y-44,t:'🪂 ATLIYOR!',c:'#9adcff',l:1.2});}
  return;}
 if(p.dive>0){const free=p.dive>H*.45,ms=free?95:175;
  p.dive-=dt*(free?430:150);p.x=clamp(p.x+p.inp.x*ms*dt,pr(p)+8,WORLD-pr(p)-8);p.y=clamp(p.y+p.inp.y*ms*dt*.7,pr(p)+8,WORLD-pr(p)-8);
  p.vx=p.inp.x*ms;p.vy=p.inp.y*ms;if(p.inp.x||p.inp.y)p.face=Math.atan2(p.inp.y,p.inp.x);
  p.cd=999;p.ifr=999;p.hurt=0;p.prot=Math.max(0,p.prot-dt*2.5);p.bulwark=Math.max(0,(p.bulwark||0)-dt*2.5);
  if(Math.random()<dt*(free?34:16))parts.push({x:p.x+rnd(-34,34),y:p.y-p.dive+rnd(-18,18),vx:rnd(-40,40),vy:free?rnd(220,420):rnd(70,130),l:.45,c:free?'rgba(150,200,255,.5)':'rgba(255,255,255,.4)',r:rnd(1,2.6)});
  if(p.dive<=0){p.dive=0;p.cd=0;p.ifr=1.4;rings.push({x:p.x,y:p.y,t:0,c:'#9adcff'});burst(p.x,p.y,'#cbb89a',16);floats.push({x:p.x,y:p.y-36,t:'🪂 İNİŞ!',c:'#9adcff',l:1.3});if(p.id===myId)sfx('respawn');
   if(G.br)G.falling.push({x:clamp(p.x+rnd(-170,170),60,WORLD-60),y:clamp(p.y+rnd(-170,170),60,WORLD-60),t:0,weapon:Object.keys(WEAPONS)[ri(0,5)|0],big:false});}
  return;}
 recalc(p);const spd=(150*h.spd)*(1+(p.upg.spd||0)*0.10)*(p.ifr>0?.55:1);
 p.dashT=Math.max(0,(p.dashT||0)-dt);p.dashCd=Math.max(0,(p.dashCd||0)-dt);
 if(dashBuf&&p.id===myId){dashBuf=false;if(p.dashCd<=0){if(p.xp>=8||p.lvl<=3){p.xp-=p.lvl<=3?0:8;qAdd(p,'dash',1);p.dashT=.2;p.dashCd=Math.max(.3,.9*(1-(p.upg.dash||0)*.15));const a=(p.inp.x||p.inp.y)?Math.atan2(p.inp.y,p.inp.x):p.face;p.dashX=Math.cos(a);p.dashY=Math.sin(a);burst(p.x,p.y,'#FFD34D',10);sfx('dash');floats.push({x:p.x,y:p.y-30,t:'💨',c:'#FFD34D',l:.5});}else floats.push({x:p.x,y:p.y-30,t:'XP yok!',c:'#ff5b6e',l:.8});}}
 const dashing=p.dashT>0&&isFinite(p.dashX)&&isFinite(p.dashY),tvx=p.inp.x*spd,tvy=p.inp.y*spd;
 p.vx=lerp(p.vx,dashing?p.dashX*640:tvx,dashing?.5:.2);p.vy=lerp(p.vy,dashing?p.dashY*640:tvy,dashing?.5:.2);
 p.x=clamp(p.x+p.vx*dt,30,WORLD-30);p.y=clamp(p.y+p.vy*dt,30,WORLD-30);
 housePush(p);
 if(Math.hypot(p.vx,p.vy)>20)p.face=Math.atan2(p.vy,p.vx);
 if(Math.hypot(p.vx,p.vy)>90&&Math.random()<dt*9)parts.push({x:p.x,y:p.y+pr(p)*.7,vx:-p.vx*.1+rnd(-14,14),vy:-p.vy*.1+rnd(-14,14),l:.4,c:p.id===myId?'rgba(255,211,77,.55)':'rgba(200,190,220,.4)',r:rnd(1.5,3)});
 p.cd=Math.max(0,p.cd-dt);p.ifr=Math.max(0,p.ifr-dt);p.hurt=Math.max(0,p.hurt-dt);p.prot=Math.max(0,p.prot-dt);p.bulwark=Math.max(0,(p.bulwark||0)-dt);p.overT=Math.max(0,(p.overT||0)-dt);
 if(p.healT>0){if(p.hp>=p.maxHp||Math.hypot(p.inp.x,p.inp.y)>.15)p.healT=0;else{p.healT-=dt;p.hp=Math.min(p.maxHp,p.hp+24*dt);if(Math.random()<dt*8)parts.push({x:p.x+rnd(-14,14),y:p.y+rnd(-14,14),vx:0,vy:-30,l:.4,c:'#7CFC9A',r:2});if(p.healT<=0){p.healT=0;p.hp=Math.min(p.maxHp,p.hp+8);floats.push({x:p.x,y:p.y-42,t:'💚 İYİLEŞTİ!',c:'#7CFC9A',l:1.1});}}}
 if(p.inp.atk)attack(p);
 if(p.upg.regen)p.hp=Math.min(p.maxHp,p.hp+p.upg.regen*8*dt);else if(p.hurt<=0)p.hp=Math.min(p.maxHp,p.hp+1.6*dt);
 p.magnet=90*(1+(p.upg.mag||0)*0.5);
 // xp yetmediğinde lvl atlama
 if(p.xp>=p.xpN){p.xp-=p.xpN;p.lvl++;p.xpN=xpNeed(p.lvl);p.score+=p.lvl*25;levelUp(p);}
 if(p.pendingLv&&p.id!==myId){p.autoT=(p.autoT||0)+dt;if(p.autoT>0.9){p.autoT=0;const o=UPGRADES[ri(0,UPGRADES.length-1)];p.upg[o.id]=(p.upg[o.id]||0)+1;p.pendingLv--;if(p.pendingLv<=0){p.pendingLv=0;G.paused=false;}}}
 p.score=p.kills*80+p.lvl*100+Math.floor((p.mined||0)*.6)+Math.round(pr(p))*3;
 if(!isFinite(p.x)||!isFinite(p.y)||!isFinite(p.vx)||!isFinite(p.vy)||!isFinite(p.face)||!isFinite(p.hp)){
  if(!isFinite(p.x))p.x=WORLD/2;if(!isFinite(p.y))p.y=WORLD/2;if(!isFinite(p.vx))p.vx=0;if(!isFinite(p.vy))p.vy=0;if(!isFinite(p.face))p.face=0;if(!isFinite(p.hp))p.hp=p.maxHp;}
}
function levelUp(p){p.pendingLv=(p.pendingLv||0)+1;rings.push({x:p.x,y:p.y,t:0,c:p.col||'#FFD34D'});burst(p.x,p.y,p.col||'#FFD34D',16);if(p.id===myId)G.flash=.45;
 if(p.id===myId)sfx('lvl');
 if(p.id===myId){if(p.lvl===3||p.lvl%10===0)heroPick(p);else openUpg();}}
function heroPick(p){const maxT=p.lvl===3?1:Math.min(5,p.lvl/10|0);p.hist=p.hist||[];
 let list=Object.entries(HEROES).filter(([id,h])=>h.tier<=maxT&&!p.hist.includes(id));
 if(list.length<3)list=Object.entries(HEROES).filter(([id,h])=>h.tier<=maxT);
 const htype=id=>{const h=HEROES[id],rg=(h.boltLife||.9)*(h.boltSpd||520);return rg<190?'🥊 Yakın':rg<380?'🎯 Orta':'💥 Menzilli';};
 ui.innerHTML=`<div class="panel" style="max-width:560px;pointer-events:auto"><h1>SEVİYE <em>${p.lvl}</em></h1><p>Kahramanını seç — her 10 levelde bir değiştirebilirsin <span class="dim">(oyun devam ediyor)</span></p>
 <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">${list.map(([id,h])=>`<div class="upg hero-pick ${p.hero===id?'on':''}" data-hh="${id}"><div class="em"><img class="hav" src="${heroAvatar(id)}" alt=""></div><b>${h.n}</b><small>${htype(id)}<br>${h.perk}</small></div>`).join('')}</div>
 <button class="big ghost" id="hpSkip" style="margin-top:10px">ŞİMDİLİK GEÇ</button></div>`;ui.style.pointerEvents='none';
 $('#hpSkip').onclick=()=>{p.pendingLv--;ui.innerHTML='';ui.style.pointerEvents='';if(p.pendingLv>0)openUpg();};
 $$('.hero-pick').forEach(el=>el.onclick=()=>{const h=HEROES[el.dataset.hh];if(!p.hist.includes(el.dataset.hh))p.hist.push(el.dataset.hh);p.hero=el.dataset.hh;p.em=h.em;p.col=h.c;recalc(p);p.hp=p.maxHp;sfx('lvl');
  const nm=$('#hName');if(nm)nm.textContent=p.name+' · '+h.n;p.pendingLv--;ui.innerHTML='';ui.style.pointerEvents='';if(p.pendingLv>0)openUpg();});}
function openUpg(){const p=me();if(!p||!p.pendingLv)return;showUpg(p);}
const BRNAME={a:'⚔️ Saldırı',d:'👟 Çeviklik',h:'❤️ Dayanıklılık',u:'✨ Ustalık'};
function showUpg(p){const bl={a:0,d:0,h:0,u:0};for(const k in p.upg){const o=UPGRADES.find(u=>u.id===k);if(o)bl[o.br]=(bl[o.br]||0)+p.upg[k];}
 ui.innerHTML=`<div class="panel" style="max-width:660px;pointer-events:auto"><h1>LEVEL <em>${p.lvl}</em></h1><p>Yetenek ağacı — <b style="color:#FFD34D">istediğin özelliği seç</b> · kalan hak: ${p.pendingLv} <span class="dim">(oyun devam ediyor)</span></p>
 <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;text-align:left">${Object.keys(BRNAME).map(b=>`<div><div style="color:#FFD34D;font-weight:800;margin-bottom:4px;font-size:12px">${BRNAME[b]}</div>${UPGRADES.filter(o=>o.br===b).map(o=>`<div class="upg" data-u="${o.id}" style="margin-bottom:6px"><div class="em">${o.em}</div><b>${o.n}</b><small>Sv${p.upg[o.id]||0} · ${o.d}</small></div>`).join('')}</div>`).join('')}</div>
 <button class="big ghost" id="upgSkip" style="margin-top:10px">GEÇ</button></div>`;ui.style.pointerEvents='none';
 $('#upgSkip').onclick=()=>{p.pendingLv=0;sfx('click');ui.innerHTML='';ui.style.pointerEvents='';};
 $$('.upg').forEach(el=>el.onclick=()=>{const o=UPGRADES.find(u=>u.id===el.dataset.u);p.upg[o.id]=(p.upg[o.id]||0)+1;p.pendingLv--;sfx('lvl');if(p.pendingLv>0)showUpg(p);else{ui.innerHTML='';ui.style.pointerEvents='';}});}
/* ---------- BR botu: silah toplar, mesafe korur, yana kayar, mermiden kaçar, öne nişan alır, iyileşir ---------- */
function brBot(b,dt,rx,ry,foes){const h=HEROES[b.hero]||HEROES.aci,w=WEAPONS[b.weapon]||{},bsp=(h.boltSpd||520)*(w.spd||1),brg=Math.max(120,(h.boltLife||.9)*bsp*.95),melee=brg<230;
 const sight=Math.min(760,Math.max(520,brg*1.6)),now=performance.now();
 const go=(ax,ay,s)=>{s=s||1;const l=Math.hypot(ax,ay)||1;b.inp.x=ax/l*s+rx;b.inp.y=ay/l*s+ry;};
 /* hedef: görebildiği en yakın / en zayıf rakip; mevcut hedefe sadakat */
 let tgt=null,ts=1e9;for(const q of foes){const d=dist(b,q);if(d>sight)continue;if(houseAt(q.x,q.y)&&houseAt(q.x,q.y)!==houseAt(b.x,b.y)&&d>140)continue;
  const sc=d+(q.hp/q.maxHp)*220-(q.id===b.tgtId?200:0)-(b.lastDmg&&b.lastDmg.n===q.name&&now-b.lastDmg.at<3000?260:0);if(sc<ts){ts=sc;tgt=q;}}
 b.tgtId=tgt?tgt.id:null;
 /* gelen mermiden kaç */
 let dodge=null;for(const bl of G.bolts){if(bl.from===b.id||(G.teams&&bl.team===b.team))continue;const dx=b.x-bl.x,dy=b.y-bl.y,d=Math.hypot(dx,dy);if(d>190||d<1)continue;const vs=Math.hypot(bl.vx,bl.vy)||1,cos=(dx*bl.vx+dy*bl.vy)/(d*vs);if(cos>.9){dodge={x:-bl.vy/vs,y:bl.vx/vs};if(dx*dodge.x+dy*dodge.y<0){dodge.x*=-1;dodge.y*=-1;}break;}}
 const hpR=b.hp/b.maxHp,low=hpR<.35,armed=!!b.weapon;
 /* iyileş: yakında kimse yoksa dur ve iyileş */
 if(hpR<.65&&!tgt&&(!b.lastDmg||now-b.lastDmg.at>2500)&&!(b.healT>0)){b.healT=2.6;}
 if(b.healT>0&&!tgt){b.inp.x=0;b.inp.y=0;b.inp.atk=false;return;}
 /* yerdeki silah/ilaç/kalkanı topla */
 if(G.worbs&&G.worbs.length&&(!tgt||dist(b,tgt)>420)){let wo=null,wd=1e9;for(const o of G.worbs){if(o.t<.3)continue;const want=o.weapon?(!armed||(o.weapon!==b.weapon&&(b.inv||[]).length<2)):o.kind==='med'?hpR<.9:o.kind==='sh'?(b.sh||0)<60:true;if(!want)continue;const d=dist(b,o);if(d<wd){wd=d;wo=o;}}
  if(wo&&wd<(armed?420:650)){go(wo.x-b.x,wo.y-b.y);b.inp.atk=false;b.aim={x:wo.x,y:wo.y};return;}}
 if(tgt){const d=dist(b,tgt),ang=Math.atan2(tgt.y-b.y,tgt.x-b.x);
  /* öne nişan: hedefin hızını ve mermi uçuş süresini hesaba kat, mesafeye göre biraz şaşır */
  const tt=d/bsp,err=(1-Math.min(1,(b.lvl||1)/25))*.22*Math.min(1,d/500);b._err=lerp(b._err||0,rnd(-err,err),.08);
  const ax=tgt.x+(tgt.vx||0)*tt*.85,ay=tgt.y+(tgt.vy||0)*tt*.85,aa=Math.atan2(ay-b.y,ax-b.x)+b._err;b.aim={x:b.x+Math.cos(aa)*d,y:b.y+Math.sin(aa)*d};
  b.inp.atk=d<brg;
  /* silahsız ve rakip silahlıysa kavga etme, sandığa kaç */
  const outgun=!armed&&tgt.weapon&&G.chests;
  if(low||outgun){let ex=b.x-tgt.x,ey=b.y-tgt.y;if(outgun&&!low){let ch=null,cd=1e9;for(const c of G.chests)if(!c.opened){const dd=dist(b,c);if(dd<cd&&dist(tgt,c)>dd){cd=dd;ch=c;}}if(ch&&cd<900){ex=ch.x-b.x;ey=ch.y-b.y;}}
   go(ex,ey,1.2);if(dodge){b.inp.x+=dodge.x;b.inp.y+=dodge.y;}
   if(d<230&&(b.dashCd||0)<=0){const da=Math.atan2(b.inp.y,b.inp.x);b.dashT=.18;b.dashCd=1.4;b.dashX=Math.cos(da);b.dashY=Math.sin(da);}return;}
  /* mesafe koru + yana kay (strafe); yakın dövüşçü üstüne gelir */
  b._sT=(b._sT||0)-dt;if(b._sT<=0){b._sT=rnd(.8,2.2);b._sD=Math.random()<.5?1:-1;}
  const want=melee?30:brg*.62,rad=clamp((d-want)/140,-1,1),tx=-Math.sin(ang)*b._sD,ty=Math.cos(ang)*b._sD,str=melee?.35:.85;
  go(Math.cos(ang)*rad+tx*str,Math.sin(ang)*rad+ty*str);
  if(dodge){b.inp.x+=dodge.x*1.3;b.inp.y+=dodge.y*1.3;if((b.dashCd||0)<=0&&Math.random()<.35){b.dashT=.16;b.dashCd=1.6;b.dashX=dodge.x;b.dashY=dodge.y;}}
  if(melee&&d>120&&d<300&&(b.dashCd||0)<=0){b.dashT=.18;b.dashCd=1.5;b.dashX=Math.cos(ang);b.dashY=Math.sin(ang);}
  return;}
 if(dodge){go(dodge.x,dodge.y);b.inp.atk=false;return;}
 /* sandık: silahı yoksa ya da yakınsa aç */
 if(G.chests){let ch=null,cd=1e9;for(const c of G.chests)if(!c.opened){const dd=dist(b,c)+(c.big?-400:0);if(dd<cd){cd=dd;ch=c;}}
  if(ch&&cd<(armed?520:1300)){const dd=dist(b,ch);go(ch.x-b.x,ch.y-b.y);if(dd<ch.r+60){b.inp.x*=.2;b.inp.y*=.2;}b.inp.atk=dd<Math.min(brg*.9,ch.r+170);b.aim={x:ch.x,y:ch.y};return;}}
 /* enerji kristali (XP) */
 if(G.nodes){let n=null,nd=1e9;for(const o of G.nodes)if(o.hp>0){const dd=dist(b,o);if(dd<nd){nd=dd;n=o;}}if(n&&nd<500){go(n.x-b.x,n.y-b.y);b.inp.atk=nd<Math.min(brg*.9,n.r+170);b.aim={x:n.x,y:n.y};return;}}
 /* dolaş: güvenli bölgenin içinde bir mahalleye ya da rastgele bir noktaya */
 const z=G.zone;if(!b._wp||dist(b,b._wp)<90||(b._wpT=(b._wpT||0)-dt)<0){b._wpT=rnd(6,12);const tw=G.towns&&G.towns.length&&Math.random()<.6?G.towns[ri(0,G.towns.length-1)]:null;
  let px=tw?tw.x+rnd(-tw.w/3,tw.w/3):b.x+rnd(-700,700),py=tw?tw.y+rnd(-tw.h/3,tw.h/3):b.y+rnd(-700,700);
  if(z){const zx=z.warn>0||z.mv?z.nx:z.x,zy=z.warn>0||z.mv?z.ny:z.y,zr=(z.warn>0||z.mv?z.nr:z.r)*.75;if(Math.hypot(px-zx,py-zy)>zr){const a=Math.random()*TAU,r=zr*Math.sqrt(Math.random());px=zx+Math.cos(a)*r;py=zy+Math.sin(a)*r;}}
  b._wp={x:clamp(px,80,WORLD-80),y:clamp(py,80,WORLD-80)};}
 go(b._wp.x-b.x,b._wp.y-b.y,.9);b.inp.atk=false;b.aim={x:b._wp.x,y:b._wp.y};}

/* ---------- bot AI ---------- */
function botThink(b,dt){if(!b.alive)return;if(b.plane){b.planeT=(b.planeT||0)+dt;if(b.planeT>(b.jumpAt||(b.jumpAt=(G.plane?G.plane.dur*(.22+Math.random()*.62):8+Math.random()*9)))){b.plane=false;b.dive=H*(.9+Math.random()*.15);floats.push({x:b.x,y:b.y-40,t:'🪂',c:'#9adcff',l:.8});}b.inp.x=0;b.inp.y=0;b.inp.atk=false;b.aim={x:b.x,y:b.y};return;}if(b.dive>0){const zx=G.zone?G.zone.x:WORLD/2,zy=G.zone?G.zone.y:WORLD/2;b.inp.x=(zx-b.x)/WORLD*1.4+rnd(-.3,.3);b.inp.y=(zy-b.y)/WORLD*1.4+rnd(-.3,.3);b.inp.atk=false;b.aim={x:zx,y:zy};return;}b.tgtId=null;
 // takılma algılama + kurtarma — duvar/ev/kayaya saplanırsa yana kaç
 b._mT=(b._mT||0)+dt;
 if(b._mT>1){const mv=b._lx===undefined?999:Math.hypot(b.x-b._lx,b.y-b._ly);if(mv<45&&Math.hypot(b.inp.x||0,b.inp.y||0)>.35)b._st=(b._st||0)+1;else b._st=0;b._lx=b.x;b._ly=b.y;b._mT=0;
  if(b._st>=2){b._st=0;b._escT=.7;b._escA=Math.atan2(b.vy||0,b.vx||1)+(Math.random()<.5?1:-1)*(1.1+Math.random());}}
 if((b._escT||0)>0){b._escT-=dt;const ea=b._escA;b.inp={x:Math.cos(ea),y:Math.sin(ea),atk:false};b.aim={x:b.x+Math.cos(ea)*90,y:b.y+Math.sin(ea)*90};return;}
 // bot da her 10 levelde kahraman değiştirir (oyuncuyla aynı kural)
 if((b.lvl===3||(b.lvl>=10&&b.lvl%10===0))&&(b.heroSeen||0)!==b.lvl){b.heroSeen=b.lvl;const maxT=b.lvl===3?1:Math.min(5,b.lvl/10|0),bt=Math.max(0,maxT-1);let list=Object.entries(HEROES).filter(([id,h])=>h.tier<=bt&&id!==b.hero&&!(b.hist||[]).includes(id));if(list.length<3)list=Object.entries(HEROES).filter(([id,h])=>h.tier<=maxT&&id!==b.hero&&!(b.hist||[]).includes(id));if(!list.length)list=Object.entries(HEROES).filter(([id,h])=>h.tier<=maxT&&id!==b.hero);if(list.length){const[id,h]=list[ri(0,list.length-1)];b.hist=b.hist||[];if(!b.hist.includes(id))b.hist.push(id);b.hero=id;b.em=h.em;b.col=h.c;recalc(b);b.hp=b.maxHp;floats.push({x:b.x,y:b.y-50,t:'⬆ '+h.n,c:h.c,l:1.4});}}
 const foes=G.players.filter(q=>q.alive&&q!==b&&(!G.teams||q.team!==b.team));
 let near=null,nd=1e9,tgt=null,ts=1e9;
 for(const q of foes){if(!isFinite(q.x)||!isFinite(q.y))continue;const d=dist(b,q);
  if(d<nd){nd=d;near=q;}
  if(d<560&&!G.br){const foc=G.players.reduce((n,b2)=>n+(b2!==b&&b2.bot&&b2.alive&&b2.tgtId===q.id?1:0),0);const sc=(q.hp/q.maxHp)*1000+d+foc*450+(q.lvl-b.lvl)*140;if(sc<ts){ts=sc;tgt=q;}}}
 const td=tgt||near,bd=td?dist(b,td):1e9;
 const lowHp=b.hp<b.maxHp*.3,hh=HEROES[b.hero]||HEROES.aci,brg=(hh.boltLife||.9)*(hh.boltSpd||520);
 // tehlike caydırması — lav/boşluk içinden geçme
 let rx=0,ry=0;for(const o of G.ores){if((o.type==='lava'||o.type==='void')&&o.hp>0){const d=dist(b,o);if(d<o.r+80&&d>.01){rx+=(b.x-o.x)/d*1.5;ry+=(b.y-o.y)/d*1.5;}}}
 if(G.storm&&G.storm.bl&&G.storm.bl.t>0){const d=dist(b,G.storm.bl);if(d<190&&d>.01){rx+=(b.x-G.storm.bl.x)/d*2.2;ry+=(b.y-G.storm.bl.y)/d*2.2;}}
 // BR: bölge dışındaysa merkeze kaç
 if(G.br&&G.zone){const zo=G.zone,zd=Math.hypot(b.x-zo.x,b.y-zo.y),zx=(zo.warn>0||zo.mv)?zo.nx:zo.x,zy=(zo.warn>0||zo.mv)?zo.ny:zo.y,zr2=(zo.warn>0||zo.mv)?zo.nr:zo.r;
  if(zd>zo.r||zd>zr2*.82){const a=Math.atan2(zy-b.y,zx-b.x);b.inp.x=Math.cos(a)+rx;b.inp.y=Math.sin(a)+ry;b.inp.atk=!!(td&&bd<brg*.6);b.aim=td?{x:td.x,y:td.y}:{x:zx,y:zy};return;}}
 if(G.br&&!G.teams){brBot(b,dt,rx,ry,foes);return;}
 // canı azsa geri çekil — üsse/sandıka doğru güvenli yön
 if(b.hp<b.maxHp*.32&&(td||near)&&dist(b,td||near)<420){const f=td||near,fd=dist(b,f),a=Math.atan2(b.y-f.y,b.x-f.x);
  let gx=Math.cos(a),gy=Math.sin(a);
  if(G.teams&&G.bases&&G.bases[b.team]&&G.bases[b.team].hp>0){const bs=G.bases[b.team],ba=Math.atan2(bs.y-b.y,bs.x-b.x);gx=gx*.6+Math.cos(ba)*.7;gy=gy*.6+Math.sin(ba)*.7;}
  else if(G.chests){let ch=null,cd=1e9;for(const c of G.chests)if(!c.opened){const d=dist(b,c);if(d<cd){cd=d;ch=c;}}if(ch&&cd<1100){const ca=Math.atan2(ch.y-b.y,ch.x-b.x);gx=gx*.5+Math.cos(ca)*.8;gy=gy*.5+Math.sin(ca)*.8;}}
  const il=1/(Math.hypot(gx,gy)||1);b.inp.x=gx*il*1.25+rx;b.inp.y=gy*il*1.25+ry;b.inp.atk=fd>brg*.9&&Math.random()<.25;b.aim={x:f.x,y:f.y};
  if(fd<200&&b.dashCd<=0){b.dashT=.18;b.dashCd=1.2;const da=Math.atan2(b.y-f.y,b.x-f.x);b.dashX=Math.cos(da);b.dashY=Math.sin(da);burst(b.x,b.y,'#9adcff',8);}
  return;}
 // üs savunması — bazı saldırı altındaysa yakındaki düşmanlara dön
 if(G.teams&&G.bases){const myBs=G.bases[b.team];if(myBs&&myBs.warn>0){let df=null,dd=1e9;for(const q of foes){const d=dist(q,myBs);if(d<560&&d<dd){dd=d;df=q;}}if(df){const fd2=dist(b,df),ba2=Math.atan2(df.y-b.y,df.x-b.x);b.tgtId=df.id;b.inp.x=Math.cos(ba2)+rx;b.inp.y=Math.sin(ba2)+ry;b.inp.atk=fd2<brg*.85;b.aim={x:df.x,y:df.y};return;}}}
 const aggro=(td&&(bd<200||(lowHp&&bd<400)))&&(!td||(b.lvl+1>=td.lvl||Math.random()<.3))&&(td.lvl>b.lvl-7||Math.random()<.18);
 if(td&&aggro){ // savaş — zayıf olana odaklan
   b.tgtId=td.id;const want=lowHp?Math.atan2(b.y-td.y,b.x-td.x):Math.atan2(td.y-b.y,td.x-b.x);
   b.inp.x=Math.cos(want)+rx;b.inp.y=Math.sin(want)+ry;b.inp.atk=bd<brg*.8;b.aim={x:td.x,y:td.y};
   if(bd>240&&Math.random()<.3){b.inp.x+=rnd(-.5,.5);b.inp.y+=rnd(-.5,.5);}
 } else { // maden/baz ara — nadir cevherlere öncelik
   if(G.teams){let bb=null,bbd=1e9;for(const bs of G.bases)if(bs.hp>0&&bs.team!==b.team){const d=dist(b,bs);if(d<bbd){bbd=d;bb=bs;}}
    if(bb&&bbd<720){const a=Math.atan2(bb.y-b.y,bb.x-b.x);b.inp.x=Math.cos(a)+rx;b.inp.y=Math.sin(a)+ry;b.inp.atk=bbd<Math.min(bb.r+140,brg*.8);b.aim={x:bb.x,y:bb.y};return;}}
   if((G.br||!b.weapon)&&G.chests){let ch=null,cdd=1e9;for(const c of G.chests)if(!c.opened){const d=dist(b,c);if(d<cdd){cdd=d;ch=c;}}if(ch&&cdd<850){const a=Math.atan2(ch.y-b.y,ch.x-b.x);b.inp.x=Math.cos(a)+rx;b.inp.y=Math.sin(a)+ry;b.inp.atk=cdd<ch.r+100;b.aim={x:ch.x,y:ch.y};return;}}
   let ore=null,os=1e9;for(const o of G.ores){if(o.hp<=0)continue;const d=dist(b,o)-(o.type==='core'?350:o.type==='ruby'?160:o.type==='void'?120:o.type==='gold'?70:0);if(d<os){os=d;ore=o;}}
   if(ore){const a=Math.atan2(ore.y-b.y,ore.x-b.x),od=dist(b,ore);b.inp.x=Math.cos(a)+rx;b.inp.y=Math.sin(a)+ry;b.inp.atk=od<Math.min(ore.r+95,brg*.8);b.aim={x:ore.x,y:ore.y};}
   else{b.inp.x=rnd(-1,1)+rx;b.inp.y=rnd(-1,1)+ry;b.inp.atk=false;b.aim={x:b.x+b.inp.x*100,y:b.y+b.inp.y*100};}
 }}
/* ---------- oyun akışı ---------- */
function cycleSpec(d){const al=G.players.filter(p=>p.alive);if(!al.length)return;G.specIdx=((G.specIdx||0)+d+al.length)%al.length;floats.push({x:innerWidth/2,y:innerHeight*.4,t:'👁 '+al[G.specIdx].name,c:'#9adcff',l:1});}
function me(){return G.players.find(p=>p.id===myId);}
function newGame(mode,cfg){cfg=cfg||{};const seed=cfg.seed||(Math.random()*1e9|0);
 const np=cfg.np||(1+(cfg.bots??cfgBots??19)+(mode==='online'?4:0));WORLD=cfg.world||Math.round(cfg.br?clamp(5200+np*46,6000,9800):clamp(3600+np*60,3600,5400));
 const gw=genWorld(seed,!!cfg.br);
 G={mode,players:[],ores:gw.ores,chests:gw.chests,houses:gw.houses,worbs:[],orbs:[],bolts:[],swingsLocal:[],time:(cfg.br||cfg.teams)?99999:(cfg.time||cfgTime||180),bots:cfg.bots??cfgBots??19,seed,si:0,teams:!!cfg.teams,br:!!cfg.br,zspd:cfg.zoneSpd??1,stormOn:cfg.storm===undefined?(cfg.br?0:1):cfg.storm,bases:null,paused:false,over:false,spectating:false,started:performance.now(),storm:{n:rnd(10,18),on:0,bt:0,bl:null},zone:null,flash:0,plane:gw.plane||null,roads:gw.roads||[],towns:gw.towns||[],decor:gw.decor||[],plPos:null,nodes:gw.nodes||[],zones:gw.zones||[],falling:[],dropT:35,killFeed:[],specIdx:0};
 parts.length=floats.length=swings.length=rings.length=ghosts.length=0;
 if(G.teams)G.bases=mkBases(seed);
 if(G.br){const zr=WORLD*.85,nr0=Math.max(120,zr*.6),mo0=Math.max(0,(zr-nr0)*.8),a0=Math.random()*TAU,od0=mo0*Math.sqrt(Math.random());
  G.zone={x:WORLD/2,y:WORLD/2,r:zr,nx:clamp(WORLD/2+Math.cos(a0)*od0,80,WORLD-80),ny:clamp(WORLD/2+Math.sin(a0)*od0,80,WORLD-80),nr:nr0,warn:ZONE_SPD[cfg.zoneSpd??1].warn,mv:0,ph:0,t:0};}
 const sp=spawnPt(G.si++),meP=mkPlayer(myId,(window.__arenaName||'Oyuncu'),'aci',sp.x,sp.y,false);initQuests(meP);
 G.players.push(meP);
 if(mode==='solo'){const need=Math.min(cfg.bots??19,cfg.br?99:19);
  for(let i=0;i<need;i++){const sp2=spawnPt(G.si++),b=mkPlayer('bot'+i,'Bot '+(i+1),'aci',sp2.x,sp2.y,true);initQuests(b);G.players.push(b);}}
 if(G.teams&&mode==='solo')assignTeams();
 if(G.br){const T1=Object.keys(HEROES).filter(id=>HEROES[id].tier===1||HEROES[id].tier===2);G.players.forEach((p,i)=>{p.plane=true;p.seat=i;p.dive=0;const id=T1[ri(0,T1.length-1)],h=HEROES[id];p.hero=id;p.em=h.em;p.col=h.c;p.hist=[id];recalc(p);p.hp=p.maxHp;});const mh=HEROES[meP.hero];$('#hName').textContent=meP.name+' · '+mh.n;setTimeout(()=>toast('🦸 Kahramanın: '+mh.n+' — '+mh.perk),600);}
 else for(const p of G.players)p.dive=H*.9+Math.random()*90;
 window.__G=G;
 $('#hName').textContent=meP.name+' · '+HEROES[meP.hero].n;$('#hud').hidden=false;$('#atkBtn').style.display='block';$('#lvlBox').hidden=false;$('#board').hidden=false;$('#chatIn').hidden=false;$('#chatLog').innerHTML='';
 ui.innerHTML='';ui.style.pointerEvents='';document.title='MARVEL.IO — oynanıyor';}
function endGame(reason){if(!G||G.over)return;G.spectating=false;ui.style.pointerEvents='';
 if(reason==='death'&&net&&net.isHost&&!G.spectating){G.spectating=true;ui.innerHTML=`<div class="panel"><h1>ELENDİN</h1><p class="dim">İzliyorsun — kalan son oyuncu bitirince sonuçlanır</p></div>`;return;}
 G.over=true;if(net&&net.isHost&&reason!=='death')for(const c of Object.values(net.conns||{}))try{c.send({t:'end'});}catch(e){}const ps=[...G.players].sort(G.br?(a,b)=>(b.kills-a.kills)||(b.dmgDealt||0)-(a.dmgDealt||0)||(b.score-a.score):(a,b)=>b.score-a.score||b.kills-a.kills);
 const meP=me(),rank=ps.findIndex(p=>p.id===myId)+1;
 const mvp=ps.reduce((a,b)=>(b.kills||0)>(a.kills||0)?b:a,{kills:-1}),rich=ps.reduce((a,b)=>(b.mined||0)>(a.mined||0)?b:a,{mined:-1});
 let winTeam=-1,teamRows='';
 if(G.teams&&G.bases){const td=[0,0,0,0],tk=[0,0,0,0];for(const q of G.players)if(q.team>=0&&q.team<4){td[q.team]+=(q.deaths||0);tk[q.team]+=(q.score||0)+(q.kills||0)*50;}
  (G.bases||[]).forEach((b,i)=>{if(b.hp<=0)td[i]+=5;});
  if(reason==='win'){const w=G.players.find(p=>p.alive&&p.team>=0);if(w)winTeam=w.team;}
  const order=[0,1,2,3].sort((a,b)=>(td[a]-td[b])||(tk[b]-tk[a]));winTeam=order[0];
  teamRows=`<div style="margin:8px 0;max-width:280px;margin-left:auto;margin-right:auto">${TEAMS.map((t,i)=>`<div class="br" style="display:flex;justify-content:space-between;color:${t.c}${i===winTeam?';font-weight:800':''}"><span>${t.n}${i===winTeam?' 👑':''}</span><span>💀${td[i]} · ${tk[i]}p</span></div>`).join('')}</div>`;}
 const win=G.br?G.players.find(p=>p.alive)===meP:G.teams?winTeam>=0&&meP&&meP.team===winTeam:(rank===1&&ps.length>1);
 const pts=Math.max(0,Math.round(meP?(meP.score*0.6+(win?200:0)):0));
 let rec='';try{const b=JSON.parse(localStorage.getItem('mt_arena')||'{}');const nb=pts>(b.best||0),nl=meP&&meP.lvl>(b.bestLvl||0),nk=meP&&(meP.kills||0)>(b.bestKills||0);
  if(nb||nl||nk)rec=' 🏆 YENİ REKOR!';b.best=Math.max(b.best||0,pts);b.bestLvl=Math.max(b.bestLvl||0,meP?meP.lvl:0);b.bestKills=Math.max(b.bestKills||0,meP?meP.kills:0);b.last=pts;b.at=Date.now();localStorage.setItem('mt_arena',JSON.stringify(b));}catch(e){}
 try{if(window.mtScoreSync)window.mtScoreSync('arena',pts);}catch(e){}
 sfx(win?'win':'die');
 ui.innerHTML=`<div class="panel"><h1>${win?'🏆 ŞAMPİYON!':'Oyun bitti'}</h1>${rec?`<p style="color:#FFD34D;font-weight:800">${rec}</p>`:''}
 <p>${esc(meP?meP.name:'')} · <b style="color:#FFD34D">${pts} puan</b> siteye işlendi${win?' — efsanesin!':' '}</p>
 <p class="dim">Skor: Lv${meP?meP.lvl:0} · 💀${meP?meP.kills:0} · ⚔${Math.round(meP?meP.dmgDealt||0:0)} hasar · ⏱${Math.floor((performance.now()-(G.started||performance.now()))/1000)}sn hayatta · ⛏️${meP?Math.floor(meP.mined||0):0}XP</p>
 ${teamRows}
 <div class="mvp"><span>👑 MVP: <b>${esc(mvp.name||'-')}</b> (${mvp.kills||0} kill)</span><span>💰 En zengin: <b>${esc(rich.name||'-')}</b></span></div>
 <div style="max-height:170px;overflow:auto;text-align:left;font-size:12px;margin:8px 0">${ps.slice(0,8).map((q,i)=>`<div class="br ${q===meP?'me':''}" style="display:flex;justify-content:space-between"><span>${i+1}. ${esc(q.name)}</span><span>Lv${q.lvl} · 💀${q.kills} · ${q.score}</span></div>`).join('')}</div>
 <button class="big" id="agAgain">TEKRAR OYNA</button><button class="big ghost" id="agMenu">ANA MENÜ</button></div>`;
 $('#agAgain').onclick=()=>location.reload();$('#agMenu').onclick=()=>{if(net)leaveNet();location.reload();};if(net){const ag=$('#agAgain');ag.textContent=net.isHost?'↩ LOBİYE DÖN':'↩ LOBİYİ BEKLE';ag.onclick=()=>backToLobby(true);}
 if(win&&meP){const cc=['#FF3B4E','#FFD34D','#4da3ff','#39d98a','#ff6bd6','#fff'];for(let i=0;i<140;i++)parts.push({x:meP.x+rnd(-260,260),y:meP.y+rnd(-260,260),vx:rnd(-90,90),vy:rnd(-200,-40),l:rnd(1.2,2.4),c:cc[i%6],r:rnd(2.5,5.5)});}
 if(win&&window.burst)try{window.burst(true);}catch(e){}}
/* ---------- ana döngü ---------- */
let last=0;
function loop(t){requestAnimationFrame(loop);const rdt=Math.max(0,Math.min(.05,(t-last)/1000||0));last=t;let dt=rdt;
 if(!G){menuBg(t);return;}
 if(G.hitStop>0){G.hitStop-=rdt;dt=rdt*.12;}
 if(!G.paused&&!G.over){G.time-=dt;if(G.time<=0){G.time=0;endGame();}
  if(G.plane){G.plane.t+=dt;if(G.plane.t>=G.plane.dur){G.plane.t=G.plane.dur;for(const p of G.players)if(p.plane){p.plane=false;p.dive=H*.95;p.marker=null;}}if(!G.players.some(p=>p.plane))G.plane=null;}
  if(G.br){G.dropT=(G.dropT??35)-dt;if(G.dropT<=0){G.dropT=38+rnd(0,22);const z9=G.zone,da=Math.random()*TAU,dr=(z9?z9.r*.6:WORLD*.3)*Math.sqrt(Math.random());const BEST=['mjolnir','storm','reactor','vibra'];G.falling.push({x:clamp((z9?z9.x:WORLD/2)+Math.cos(da)*dr,120,WORLD-120),y:clamp((z9?z9.y:WORLD/2)+Math.sin(da)*dr,120,WORLD-120),t:-8,weapon:BEST[ri(0,BEST.length-1)],big:true});toast('📦 İKMAL KUTUSU DÜŞÜYOR! Haritada kırmızı dumanı bul');sfx('zone');}
   for(let i=(G.falling||[]).length-1;i>=0;i--){const f=G.falling[i];f.t+=dt;if(f.t<0)continue;if(f.t>=2.4){G.chests.push({x:f.x,y:f.y,r:f.big?30:24,hp:f.big?170:110,maxHp:f.big?170:110,weapon:f.weapon,opened:false,dynamic:true,big:f.big});G.falling.splice(i,1);floats.push({x:f.x,y:f.y-54,t:'📦 KUTU İNDİ!',c:'#ffd34d',l:1.5});burst(f.x,f.y,'#ffd34d',20);if(f.big){G.shake=Math.max(G.shake||0,.25);rings.push({x:f.x,y:f.y,t:0,c:'#FFD34D'});const mp8=me();if(mp8&&Math.hypot(mp8.x-f.x,mp8.y-f.y)<1400)sfx('land');}else sfx('mine');}}}
  const jb=$('#jumpBtn');if(jb)jb.style.display=(G.br&&me()&&me().plane)?'block':'none';
  const hb=$('#healBtn');if(hb){const mp6=me();hb.style.display=(G.br&&mp6&&mp6.alive&&mp6.hp<mp6.maxHp*.95)?'block':'none';}
  const rk=1-Math.exp(-14*dt),rkh=1-Math.exp(-8*dt);
  for(const p of G.players){
   if(p.id===myId)readInput(p);
   if(net&&net.isHost&&p.id!==myId&&net.in&&net.in[p.id]){const i=net.in[p.id];p.inp.x=i.x;p.inp.y=i.y;p.inp.atk=!!i.atk;if(i.ax)p.aim={x:i.ax,y:i.ay};p.cd=Math.max(0,(p.cd||0)-dt);if(i.j&&p.plane){p.plane=false;p.dive=H*.95;}if(p.inp.atk&&p.alive&&!p.plane)attack(p);}
   if(p.bot)botThink(p,dt);if(host||!net||p.id===myId||p.bot)updatePlayer(p,dt);
   if(p.remote&&p.tx!==undefined){p.x=lerp(p.x,p.tx,rk);p.y=lerp(p.y,p.ty,rk);p.hp=lerp(p.hp,p.thp??p.hp,rkh);}}
  for(const p of G.players){if(!p.alive){if(G.br&&!p._dropDone){p._dropDone=true;G.falling.push({x:clamp(p.x,60,WORLD-60),y:clamp(p.y,60,WORLD-60),t:1.2,weapon:p.weapon||(Object.keys(WEAPONS)[ri(0,5)|0]),big:false});floats.push({x:p.x,y:p.y-44,t:'📦 LOOT DÜŞTÜ!',c:'#ffd34d',l:1.4});}
   if(!p._ghost){p._ghost=true;ghosts.push({x:p.x,y:p.y,em:p.em||'💀',hero:p.hero,l:.9,t:0});}}else{p._ghost=false;p._dropDone=false;}}
  // çarpışma: üst üste binme
  for(let i=0;i<G.players.length;i++){const a=G.players[i];if(!a.alive)continue;
   for(let j=i+1;j<G.players.length;j++){const b=G.players[j];if(!b.alive)continue;
    const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),rr=pr(a)+pr(b);if(d<rr&&d>.01&&(a.plane||b.plane))continue;if(d<rr&&d>.01){const push=(rr-d)/2,nx=dx/d,ny=dy/d;
     a.x=clamp(a.x-nx*push,30,WORLD-30);a.y=clamp(a.y-ny*push,30,WORLD-30);b.x=clamp(b.x+nx*push,30,WORLD-30);b.y=clamp(b.y+ny*push,30,WORLD-30);}}}
  // cevherlerin içine girme — oyuncu dışarı itilir
  for(const o of G.ores){if(o.hp<=0)continue;for(const p of G.players){if(!p.alive)continue;const dx=p.x-o.x,dy=p.y-o.y,d=Math.hypot(dx,dy),mn=o.r+pr(p)*.8;if(d<mn&&d>.01){const push=mn-d,nx=dx/d,ny=dy/d;p.x=clamp(p.x+nx*push,30,WORLD-30);p.y=clamp(p.y+ny*push,30,WORLD-30);}}}
  if(net&&!net.isHost&&net.hostConn){sendT+=dt;if(sendT>.066){sendT=0;const m=me();if(m){net.hostConn.send({t:'in',x:+m.inp.x.toFixed(2),y:+m.inp.y.toFixed(2),atk:m.inp.atk?1:0,ax:m.aim?Math.round(m.aim.x):0,ay:m.aim?Math.round(m.aim.y):0,j:m.jflag?1:0});m.jflag=0;}}}
  if(host)netTick(dt);
  {const mp=me();
   // ölenler kısa süre sonra yeniden doğar — maç süre sonuna dek sürer, 1. olan kazanır
   for(const p of G.players){if(p.alive)continue;
    p.respawn=(p.respawn??6)-dt;
    const bsOk=!G.br&&!G.teams;
    if(p.respawn<=0&&G.time>12&&bsOk){let nx,ny;const ox=p.x,oy=p.y;
     if(G.teams){const bs=G.bases[p.team],a=Math.random()*TAU,rr=rnd(230,430);nx=clamp(bs.x+Math.cos(a)*rr,30,WORLD-30);ny=clamp(bs.y+Math.sin(a)*rr,30,WORLD-30);}
     else{const sp=spawnPt(G.si++);nx=sp.x;ny=sp.y;}
     p.x=nx;p.y=ny;p.alive=true;p.hp=p.maxHp;p.vx=p.vy=0;p.ifr=0;p.hurt=0;p.prot=6;p.dashT=0;p.respawn=0;p.lastDmg=null;p.inp={x:0,y:0,atk:false};
     // ölümde biriken her şey yere saçılır — sıfırdan başlanır
     const drop=Math.floor((p.earned||0)*.6);
     if(drop>0){const n=Math.min(24,6+(drop/50|0));for(let i=0;i<n;i++)G.orbs.push({x:ox+rnd(-50,50),y:oy+rnd(-50,50),v:Math.max(1,drop/n|0)});floats.push({x:ox,y:oy-46,t:'💥 HERŞEY DÜŞTÜ!',c:'#ff9f9f',l:1.6});}
     p.lvl=1;p.xp=0;p.xpN=60;p.upg={};p.earned=0;p.hist=[];p.kills=0;p.mined=0;p.score=0;p.streak=0;p.hero='aci';p.em=HEROES.aci.em;p.col=HEROES.aci.c;p.weapon='';p.inv=[];p.wslot=0;p.sh=0;p.healT=0;p.overT=0;p.dmgDealt=0;p.marker=null;recalc(p);p.hp=p.maxHp;p.pendingLv=0;p.bulwark=10;p.dive=H*.85;
     burst(p.x,p.y,p.col,14);rings.push({x:p.x,y:p.y,t:0,c:'#7CFC9A'});floats.push({x:p.x,y:p.y-30,t:'♻ Yeniden doğdun',c:'#7CFC9A',l:1.2});
     if(p.id===myId){G.spectating=false;ui.innerHTML='';ui.style.pointerEvents='';sfx('respawn');}}}
   if(mp&&!mp.alive&&!G.spectating){G.spectating=true;
    const src=mp.lastDmg&&mp.lastDmg.n?mp.lastDmg.n:(mp.lastDmg?'Harita tehlikesi':'Bilinmiyor');
    const willR=!G.br&&!G.teams&&G.time>12&&(!G.teams||(G.bases&&G.bases[mp.team]&&G.bases[mp.team].hp>0));
    ui.innerHTML=`<div class="panel"><h1>ELENDİN</h1><p class="dim">Son darbe: <b style="color:#ff9f9f">${esc(src)}</b></p><p class="dim">${G.br?'BR\'de ölüm kalıcı — izliyorsun (Q/E oyuncu değiştir)':G.teams?'Takımın elenmedi — izliyorsun, son takım kazanır':'İzliyorsun — süre dolunca 1. olan kazanır'}</p></div>`;}
   // BATTLE ROYALE: güvenli bölge daralır + son kalan kazanır
   if(G.br&&G.zone&&!G.plane){const z=G.zone,ZC=ZONE_SPD[G.zspd||1];z.t+=dt;
    if(z.warn>0){z.warn-=dt;if(z.warn<=0){z.warn=0;z.mv=1;chatPush('⚠️ BÖLGE','Bölge daralıyor!');sfx('zone');}}
    else if(z.mv){const k=1-Math.exp(-dt*ZC.lk);z.x=lerp(z.x,z.nx,k);z.y=lerp(z.y,z.ny,k);z.r=lerp(z.r,z.nr,k);if(Math.hypot(z.x-z.nx,z.y-z.ny)<3&&Math.abs(z.r-z.nr)<3){z.x=z.nx;z.y=z.ny;z.r=z.nr;z.mv=0;z.t=0;}}
    else if(z.t>ZC.settle){z.ph++;const nr=Math.max(ZC.min*WORLD/4200,z.r*ZC.shr),mo=Math.max(0,(z.r-nr)*.8),a=Math.random()*TAU,od=mo*Math.sqrt(Math.random());
     z.nx=clamp(z.x+Math.cos(a)*od,80,WORLD-80);z.ny=clamp(z.y+Math.sin(a)*od,80,WORLD-80);z.nr=nr;z.warn=ZC.warn;chatPush('⚠️ BÖLGE','Bölge '+Math.ceil(z.warn)+'sn içinde daralacak!');}
    for(const p of G.players)if(p.alive&&!(p.dive>0)&&!p.plane){const d=Math.hypot(p.x-z.x,p.y-z.y);if(d>z.r&&p.prot<=0){p.hp-=((p.bulwark>0?.5:1)*(3+z.ph*2))*dt;p.hurt=Math.max(p.hurt,.1);p.lastDmg={x:z.x,y:z.y,at:performance.now(),n:'☠ DIŞ BÖLGE'};if(p.hp<=0){p.hp=0;p.alive=false;p.deaths=(p.deaths||0)+1;p.streak=0;p.respawn=9999;floats.push({x:p.x,y:p.y-30,t:'☠ DIŞARI!',c:'#ff5b3d',l:1.4});sfx('die');}}}
    const al=G.players.filter(p=>p.alive).length;
    if(al<=1&&G.players.length>1){G.endT=(G.endT||0)+dt;if(G.endT>1)endGame('win');}else G.endT=0;}}
  // TAKIM modu: süresiz — ayakta takım kalmayınca son takım kazanır
  if(G.teams&&!G.br){const ts=new Set();for(const p of G.players)if(p.alive&&p.team>=0)ts.add(p.team);
   if(ts.size<=1&&G.players.length>1){G.endT=(G.endT||0)+dt;if(G.endT>1.2)endGame('win');}else G.endT=0;}
  if(G.bases)for(const bs of G.bases)bs.warn=Math.max(0,(bs.warn||0)-dt);
  G.shake=Math.max(0,(G.shake||0)-dt);G.flash=Math.max(0,(G.flash||0)-dt*1.5);
  // toplar
  for(const o of G.orbs){for(const p of G.players){if(p.alive&&p.magnet&&dist(o,p)<p.magnet){o.x+=(p.x-o.x)*dt*8;o.y+=(p.y-o.y)*dt*8;if(dist(o,p)<22){const xv=o.v*(1+(p.upg.xp||0)*.15);p.xp+=xv;p.earned=(p.earned||0)+xv;p.mined=(p.mined||0)+o.v;qAdd(p,'xp',o.v);if(p.id===myId&&performance.now()-(window.__orbSnd||0)>110){window.__orbSnd=performance.now();sfx('orb');}G.orbs.splice(G.orbs.indexOf(o),1);break;}}}}
  for(let i=(G.worbs||[]).length-1;i>=0;i--){const w=G.worbs[i];w.t+=dt;w.y+=Math.sin(w.t*3)*10*dt;
   let best=null,bd=1e9;for(const p of G.players)if(p.alive&&!(p.dive>0)){const d=dist(w,p);if(d<bd){bd=d;best=p;}}
   if(best&&bd<140){w.x+=(best.x-w.x)*dt*7;w.y+=(best.y-w.y)*dt*7;}
   if(best&&bd<36){const k=w.kind||'w';
    if(k==='w'){if(!best.inv)best.inv=[];if(best.inv.length<2){best.inv.push(w.weapon);}else{best.inv[best.wslot||0]=w.weapon;}best.wslot=best.inv.indexOf(w.weapon);best.weapon=w.weapon;
     floats.push({x:best.x,y:best.y-58,t:'🔫 '+WEAPONS[w.weapon].em+' '+WEAPONS[w.weapon].n+'!',c:'#ffd34d',l:1.7});}
    else if(k==='med'){best.healT=2.6;floats.push({x:best.x,y:best.y-58,t:'💊 İYİLEŞME PAKETİ!',c:'#7CFC9A',l:1.5});}
    else if(k==='sh'){best.sh=Math.min(best.maxSh||100,(best.sh||0)+50);floats.push({x:best.x,y:best.y-58,t:'🛡 KALKAN +50!',c:'#9adcff',l:1.5});}
    else if(k==='en'){best.overT=15;floats.push({x:best.x,y:best.y-58,t:'⚡ OVERCHARGE +%35!',c:'#ff9f1c',l:1.5});}
    burst(best.x,best.y,k==='w'?'#ffd34d':k==='med'?'#7CFC9A':k==='sh'?'#9adcff':'#ff9f1c',20);if(best.id===myId)sfx('win');G.worbs.splice(i,1);continue;}}
  for(let i=G.bolts.length-1;i>=0;i--){const b=G.bolts[i];b.t+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;(b.trail=b.trail||[]).push(b.x,b.y);if(b.trail.length>14)b.trail.splice(0,2);let dead=b.t>(b.life||.9)||b.x<0||b.x>WORLD||b.y<0||b.y>WORLD;
   if(net&&!net.isHost){if(!dead)for(const q of G.players){if(q.id!==b.from&&q.alive&&!q.plane&&!(q.dive>0)&&(!G.teams||q.team!==b.team)&&dist(b,q)<(b.r||7)+pr(q)*.9){dead=true;burst(b.x,b.y,b.c||'#fff',5);if(b.from===myId)sfx('hitm');break;}}if(dead)G.bolts.splice(i,1);continue;}
   if(!dead)for(const q of G.players){if(q.id!==b.from&&q.alive&&!q.plane&&!(q.dive>0)&&!b.hit[q.id]&&(!G.teams||q.team!==b.team)&&dist(b,q)<(b.r||7)+pr(q)*.9){b.hit[q.id]=1;damage(q,b.dmg,G.players.find(p=>p.id===b.from));const bf=G.players.find(p=>p.id===b.from);if(bf){if(b.slow)q.ifr=Math.max(q.ifr,b.slowDur||1.2);if(b.knock){q.vx+=b.vx*.3;q.vy+=b.vy*.3;}q.vx+=b.vx*.05;q.vy+=b.vy*.05;const bls=(HEROES[bf.hero]||{}).lifesteal||0,uls=(bf.upg.lifesteal||0)*.08;if(bls+uls)bf.hp=Math.min(bf.maxHp,bf.hp+b.dmg*(bls+uls));}
    if(b.splash){for(const q2 of G.players){if(q2.id===b.from||!q2.alive||b.hit[q2.id]||(G.teams&&q2.team===b.team))continue;if(dist(q,q2)<95){b.hit[q2.id]=1;damage(q2,b.dmg*.5,G.players.find(p=>p.id===b.from));}}}
    if(b.chain){let bn=null,bdd=1e9;for(const q2 of G.players){if(q2.id===b.from||!q2.alive||b.hit[q2.id]||q2===q)continue;if(G.teams&&q2.team===b.team)continue;const d=dist(q,q2);if(d<bdd){bdd=d;bn=q2;}}if(bn&&bdd<130){b.hit[bn.id]=1;damage(bn,b.dmg*.6,G.players.find(p=>p.id===b.from));burst(bn.x,bn.y,'#ffe14d',8);}}
    if(b.pierce>0)b.pierce--;else{dead=true;}break;}}
   if(!dead&&G.bases)for(const bs of G.bases){if(bs.hp>0&&dist(b,bs)<bs.r+(b.r||7)){hitBase(bs,b.dmg,G.players.find(p=>p.id===b.from));dead=true;break;}}
   if(!dead)for(const o of G.ores){if(o.hp>0&&dist(b,o)<o.r+(b.r||7)){hitOre(o,b.dmg,G.players.find(p=>p.id===b.from));dead=true;break;}}
   if(!dead&&G.chests)for(const c of G.chests){if(c.opened)continue;if(dist(b,c)<c.r+(b.r||7)){c.hp-=b.dmg;burst(c.x+rnd(-12,12),c.y+rnd(-12,12),'#c98d4b',4);if(c.hp<=0){c.opened=true;G.worbs.push({x:c.x,y:c.y-16,t:0,weapon:c.weapon});
    const lootKinds=c.big?['med','sh','en','w2','w2']:['med','sh','en'];
    for(const lk of lootKinds){if(lk==='w2'){let w2;do{w2=Object.keys(WEAPONS)[ri(0,5)|0];}while(w2===c.weapon);G.worbs.push({x:c.x+rnd(-26,26),y:c.y+rnd(-26,26),t:.4,weapon:w2});}else G.worbs.push({x:c.x+rnd(-26,26),y:c.y+rnd(-26,26),t:.4,kind:lk});}
    for(let i=0;i<5;i++)G.orbs.push({x:c.x+rnd(-24,24),y:c.y+rnd(-24,24),v:9});floats.push({x:c.x,y:c.y-40,t:c.big?'📦 LOOT TAMAMLANDI!':'🎁 SANDIK AÇILDI!',c:'#ffd34d',l:1.5});burst(c.x,c.y,'#ffd34d',c.big?40:26);sfx('mine');}dead=true;break;}}
   if(!dead&&G.nodes)for(const n of G.nodes){if(n.hp<=0)continue;if(dist(b,n)<n.r+(b.r||7)){n.hp-=b.dmg;burst(n.x+rnd(-n.r,n.r),n.y+rnd(-n.r,n.r),'#7dd3ff',5);if(n.hp<=0){for(let i=0;i<8;i++)G.orbs.push({x:n.x+rnd(-n.r,n.r),y:n.y+rnd(-n.r,n.r),v:24});floats.push({x:n.x,y:n.y-44,t:'💠 KRİSTAL +XP!',c:'#7dd3ff',l:1.6});burst(n.x,n.y,'#7dd3ff',30);sfx('mine');}dead=true;break;}}
   if(!dead&&G.houses)for(const hs of G.houses){const br2=(b.r||7)+3;for(const w of houseWalls(hs)){if(b.x>w[0]-br2&&b.x<w[0]+w[2]+br2&&b.y>w[1]-br2&&b.y<w[1]+w[3]+br2){burst(b.x,b.y,'#8a94b8',4);dead=true;break;}}if(dead)break;}
   if(dead)G.bolts.splice(i,1);}
  if(!net||net.isHost)for(const o of G.ores){if(o.hp<=0&&o.respawn!==undefined&&o.respawn<9000){o.respawn-=dt;if(o.respawn<=0){o.hp=o.maxHp;o.respawn=undefined;}}}
  // buz & lav etkileri + fırtına (otorite: host / solo)
  if(host||!net){
   for(const o of G.ores){if(o.hp<=0)continue;
    if(o.type==='lava'){for(const p of G.players)if(p.alive&&p.prot<=0&&dist(p,o)<o.r+55){p.hp-=(p.bulwark>0?4:8)*dt;p.hurt=Math.max(p.hurt,.12);p.lastDmg={x:o.x,y:o.y,at:performance.now(),n:'♨ LAV'};if(p.hp<=0){p.hp=0;p.alive=false;p.streak=0;p.deaths=(p.deaths||0)+1;floats.push({x:p.x,y:p.y-30,t:'☠ LAV!',c:'#ff5b3d',l:1});}}}
    else if(o.type==='ice'){for(const p of G.players)if(p.alive&&dist(p,o)<o.r+85)p.ifr=Math.max(p.ifr,.4);}
    else if(o.type==='void'){for(const p of G.players)if(p.alive&&p.prot<=0&&dist(p,o)<o.r+60){p.hp-=(p.bulwark>0?5:10)*dt;p.hurt=Math.max(p.hurt,.12);p.lastDmg={x:o.x,y:o.y,at:performance.now(),n:'🕳 BOŞLUK'};if(p.hp<=0){p.hp=0;p.alive=false;p.streak=0;p.deaths=(p.deaths||0)+1;p.respawn=9999;floats.push({x:p.x,y:p.y-30,t:'☠ BOŞLUK!',c:'#9b7bff',l:1});}}}}
   if(G.stormOn!==0){const st=G.storm;
   if(!st.on){st.n-=dt;if(st.n<=0){st.on=11;st.bt=0;chatPush('⛈️','FIRTINA geldi!');sfx('storm');}}
   else{st.on-=dt;st.bt-=dt;if(st.bt<=0){st.bt=.55;const ps=G.players.filter(q=>q.alive&&!q.plane);if(ps.length){const tp=ps[ri(0,ps.length-1)];st.bl={x:clamp(tp.x+rnd(-140,140),60,WORLD-60),y:clamp(tp.y+rnd(-140,140),60,WORLD-60),t:.5};
    for(const q of G.players)if(q.alive&&dist(q,st.bl)<120){damage(q,15,{x:st.bl.x,y:st.bl.y,name:'⚡ ŞİMŞEK',alive:false});floats.push({x:q.x,y:q.y-46,t:'⚡ ŞİMŞEK!',c:'#9adcff',l:1});}
    burst(st.bl.x,st.bl.y,'#ffe14d',16);burst(st.bl.x,st.bl.y,'#9adcff',10);sfx('storm');}}
    if(st.bl){st.bl.t-=dt;if(st.bl.t<=0)st.bl=null;}}}
  }
  // parçacık
  for(let i=parts.length-1;i>=0;i--){const q=parts[i];q.l-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vx*=.96;q.vy*=.96;if(q.l<=0)parts.splice(i,1);}
  for(let i=ghosts.length-1;i>=0;i--){const g=ghosts[i];g.t+=dt;g.l-=dt*.7;g.y-=dt*24;if(g.l<=0)ghosts.splice(i,1);}
  for(let i=swings.length-1;i>=0;i--){swings[i].t+=dt;if(swings[i].t>.18)swings.splice(i,1);}
  for(let i=floats.length-1;i>=0;i--){const f=floats.length?floats[i]:null;if(f){f.l-=dt;f.y-=30*dt;if(f.l<=0)floats.splice(i,1);}}
  for(let i=rings.length-1;i>=0;i--){const r=rings[i];r.t+=dt;if(r.t>.6)rings.splice(i,1);}
 }
 const meP=me();let camT=meP&&meP.alive?meP:null;
 if(G.spectating){const al=G.players.filter(q=>q.alive);if(al.length)camT=al[(G.specIdx||0)%al.length]||camT;}
 if(!camT&&meP){camT=G.players.find(p=>p.alive&&(!G.teams||p.team===meP.team))||G.players.find(p=>p.alive);}
 if(camT){cam.x=lerp(cam.x,clamp(camT.x-VW/2,0,WORLD-VW),.1);cam.y=lerp(cam.y,clamp(camT.y-VH/2,0,WORLD-VH),.1);}else{cam.x=lerp(cam.x,WORLD/2-VW/2,.05);cam.y=lerp(cam.y,WORLD/2-VH/2,.05);}
 draw();hud();}
function burst(x,y,c,n){for(let i=0;i<n;i++){const a=Math.random()*TAU,s=rnd(40,220);parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:rnd(.3,.7),c,r:rnd(2,5)});}}
function chatPush(n,txt){const cl=$('#chatLog');cl.insertAdjacentHTML('afterbegin',`<div class="cm"><b>${esc(n)}</b> ${esc(txt)}</div>`);while(cl.children.length>5)cl.lastChild.remove();}
function chatLocal(txt){if(!G)return;const p=me();if(!p)return;chatPush(p.name,txt);floats.push({x:p.x,y:p.y-48,t:String(txt).slice(0,42),c:'#fff',l:2.4});
 if(net){if(net.isHost){for(const c of Object.values(net.conns))try{c.send({t:'chat',n:p.name,txt});}catch(e){}}else if(net.hostConn){try{net.hostConn.send({t:'chat',txt});}catch(e){}}}sfx('chat');}
function chatRemote(n,txt){if(!G)return;chatPush(n,txt);const p=G.players.find(q=>q.name===n&&q.alive);if(p)floats.push({x:p.x,y:p.y-48,t:String(txt).slice(0,42),c:'#cfe8ff',l:2.4});}
function chatSend(){const t=$('#chatTxt').value.trim();if(!t||!G)return;$('#chatTxt').value='';chatLocal(t);}
/* ---------- çizim ---------- */
function draw(){ctx.fillStyle='#0d0b16';ctx.fillRect(0,0,W,H);ctx.save();ctx.scale(ZM,ZM);ctx.translate(-cam.x,-cam.y);
 if(G.shake>0)ctx.translate(rnd(-1,1)*G.shake*14,rnd(-1,1)*G.shake*14);
 drawGround();drawStreets();drawDecorLow();
 // madenler
 const OC={rock:['#2a2438','#6a5a8a'],gold:['#3a2f18','#FFD34D'],ice:['#12293d','#9adcff'],lava:['#33120f','#ff5b3d'],core:['#3a2f52','#FFB627'],ruby:['#2a0f1e','#ff5b8d'],void:['#0f0f22','#9b7bff']};
 for(const o of G.ores){if(o.hp<=0)continue;const pr=o.hp/o.maxHp,[oc1,oc2]=OC[o.type]||OC.rock;const big=o.type==='core';
  if(o.type==='lava'||o.type==='void'||o.type==='ruby'||o.type==='gold'||big){const gg=ctx.createRadialGradient(o.x,o.y,o.r*.3,o.x,o.y,o.r*1.7);gg.addColorStop(0,oc2+'2e');gg.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=gg;ctx.beginPath();ctx.arc(o.x,o.y,o.r*1.7,0,TAU);ctx.fill();}
  if(o.type==='lava'){ctx.globalAlpha=.25+.1*Math.sin(performance.now()/200);ctx.beginPath();ctx.arc(o.x,o.y,o.r+14,0,TAU);ctx.fillStyle='#ff5b3d';ctx.fill();ctx.globalAlpha=1;}
  const og=ctx.createRadialGradient(o.x-o.r*.35,o.y-o.r*.4,o.r*.15,o.x,o.y,o.r);og.addColorStop(0,oc2);og.addColorStop(.5,oc1);og.addColorStop(1,'#0b0912');
  ctx.beginPath();ctx.arc(o.x,o.y,o.r,0,TAU);ctx.fillStyle=og;ctx.fill();ctx.lineWidth=big?10:8;ctx.strokeStyle=INK;ctx.stroke();ctx.lineWidth=big?4:3;ctx.strokeStyle=oc2;ctx.stroke();
  ctx.beginPath();ctx.arc(o.x,o.y,o.r*.6,0,TAU);ctx.fillStyle='rgba(255,255,255,.09)';ctx.fill();
  ctx.beginPath();ctx.arc(o.x-o.r*.34,o.y-o.r*.4,o.r*.2,0,TAU);ctx.fillStyle='rgba(255,255,255,.18)';ctx.fill();
  ctx.strokeStyle='rgba(0,0,0,.3)';ctx.lineWidth=2;for(let i=0;i<3;i++){const a=i*2.1+(o.x*.013+o.y*.007);ctx.beginPath();ctx.moveTo(o.x+Math.cos(a)*o.r*.35,o.y+Math.sin(a)*o.r*.35);ctx.lineTo(o.x+Math.cos(a+.55)*o.r*.88,o.y+Math.sin(a+.55)*o.r*.88);ctx.stroke();}
  if(o.type==='gold'){ctx.fillStyle='#fff3c4';ctx.font='bold 13px sans-serif';ctx.textAlign='center';ctx.fillText('✦',o.x,o.y+5);}
  if(o.type==='ice'){ctx.fillStyle='#dff4ff';ctx.font='bold 13px sans-serif';ctx.textAlign='center';ctx.fillText('❄',o.x,o.y+5);}
  if(o.type==='lava'){ctx.fillStyle='#ffd0a0';ctx.font='bold 13px sans-serif';ctx.textAlign='center';ctx.fillText('♨',o.x,o.y+5);}
  if(o.type==='ruby'){ctx.fillStyle='#ffd7e8';ctx.font='bold 14px sans-serif';ctx.textAlign='center';ctx.fillText('💠',o.x,o.y+5);}
  if(o.type==='void'){ctx.fillStyle='#d8ccff';ctx.font='bold 14px sans-serif';ctx.textAlign='center';ctx.fillText('🕳',o.x,o.y+5);}
  if(pr<1){ctx.strokeStyle='#FF3B4E';ctx.lineWidth=5;ctx.beginPath();ctx.arc(o.x,o.y,o.r+8,-Math.PI/2,-Math.PI/2+TAU*pr);ctx.stroke();}
  if(big){ctx.save();ctx.translate(o.x,o.y);ctx.rotate(performance.now()/900);ctx.setLineDash([12,16]);ctx.strokeStyle='rgba(255,211,77,.75)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,o.r+14,0,TAU);ctx.stroke();ctx.setLineDash([]);ctx.restore();ctx.fillStyle='#FFD34D';ctx.font='bold 20px sans-serif';ctx.textAlign='center';ctx.fillText('💎',o.x,o.y+7);}}
 // takımların bazları
 if(G.bases)for(const bs of G.bases){if(bs.hp<=0)continue;const pr=bs.hp/bs.maxHp,warn=(bs.warn||0)>0;
  const gg=ctx.createRadialGradient(bs.x,bs.y,bs.r*.3,bs.x,bs.y,bs.r*2);gg.addColorStop(0,bs.c+'30');gg.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=gg;ctx.beginPath();ctx.arc(bs.x,bs.y,bs.r*2,0,TAU);ctx.fill();
  if(warn){ctx.strokeStyle=`rgba(255,70,70,${.5+.4*Math.sin(performance.now()/90)})`;ctx.lineWidth=5;ctx.setLineDash([14,10]);ctx.beginPath();ctx.arc(bs.x,bs.y,bs.r+16,0,TAU);ctx.stroke();ctx.setLineDash([]);}
  ctx.save();ctx.translate(bs.x,bs.y);ctx.rotate(performance.now()/4000);ctx.shadowColor=bs.c;ctx.shadowBlur=warn?26:14;
  for(let i=0;i<6;i++){ctx.rotate(TAU/6);ctx.beginPath();ctx.moveTo(0,-bs.r);ctx.lineTo(15,-bs.r*.35);ctx.lineTo(0,bs.r+8);ctx.lineTo(-15,-bs.r*.35);ctx.closePath();ctx.fillStyle=bs.c;ctx.globalAlpha=.8;ctx.fill();}
  ctx.restore();ctx.globalAlpha=1;
  ctx.beginPath();ctx.arc(bs.x,bs.y,bs.r+6,0,TAU);ctx.strokeStyle=warn?'#ff4646':bs.c;ctx.lineWidth=warn?5:4;ctx.globalAlpha=.85;ctx.stroke();ctx.globalAlpha=1;
  ctx.font='bold 14px sans-serif';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#07060b';ctx.strokeText(bs.n+' BAZ',bs.x,bs.y-bs.r-16);ctx.fillStyle=warn?'#ffb3b3':'#fff';ctx.fillText(bs.n+' BAZ',bs.x,bs.y-bs.r-16);
  const bw=bs.r*2.1,bx=bs.x-bw/2,by=bs.y+bs.r+14;ctx.fillStyle='#07060b';ctx.fillRect(bx-2,by-2,bw+4,11);ctx.fillStyle=pr>.4?'#39d98a':'#FF3B4E';ctx.fillRect(bx,by,bw*pr,7);
  if(pr<1){ctx.strokeStyle='#FF3B4E';ctx.lineWidth=6;ctx.beginPath();ctx.arc(bs.x,bs.y,bs.r+12,-Math.PI/2,-Math.PI/2+TAU*pr);ctx.stroke();}}
 // xp topları
 for(const o of G.orbs){if(hiddenInside(o.x,o.y))continue;ctx.beginPath();ctx.arc(o.x,o.y,9,0,TAU);ctx.fillStyle='rgba(124,252,154,.16)';ctx.fill();ctx.beginPath();ctx.arc(o.x,o.y,5,0,TAU);ctx.fillStyle='#7CFC9A';ctx.fill();ctx.beginPath();ctx.arc(o.x,o.y,2.2,0,TAU);ctx.fillStyle='#eafff3';ctx.fill();}
 // evler (BR) — içine girilebilir, kapısı var
 if(G.houses)for(const hs of G.houses){if(!inView(hs.x+hs.w/2,hs.y+hs.h/2,Math.max(hs.w,hs.h)))continue;const T=10,DW=46;
  ctx.save();ctx.shadowColor='rgba(0,0,0,.4)';ctx.shadowBlur=14;ctx.shadowOffsetY=6;
  ctx.fillStyle='#3a2f22';ctx.fillRect(hs.x-4,hs.y-4,hs.w+8,hs.h+8);ctx.restore();
  ctx.fillStyle='#6b4a2f';ctx.fillRect(hs.x,hs.y,hs.w,hs.h);
  ctx.save();ctx.beginPath();ctx.rect(hs.x+T,hs.y+T,hs.w-T*2,hs.h-T*2);ctx.clip();
  ctx.strokeStyle='rgba(40,26,14,.35)';ctx.lineWidth=1.5;
  for(let yy=hs.y+T+7;yy<hs.y+hs.h-T;yy+=13){ctx.beginPath();ctx.moveTo(hs.x+T,yy);ctx.lineTo(hs.x+hs.w-T,yy);ctx.stroke();}
  for(let xx=hs.x+T+((hs.y/13|0)%2)*7;xx<hs.x+hs.w-T;xx+=26){ctx.beginPath();ctx.moveTo(xx,hs.y+T);ctx.lineTo(xx,hs.y+hs.h-T);ctx.stroke();}
  ctx.restore();
  ctx.fillStyle='#54486e';
  ctx.fillRect(hs.x,hs.y,hs.w,T);ctx.fillRect(hs.x,hs.y+hs.h-T,hs.w,T);ctx.fillRect(hs.x,hs.y,T,hs.h);ctx.fillRect(hs.x+hs.w-T,hs.y,T,hs.h);
  const dc=hs.door===0?{x:hs.x+hs.w/2-DW/2,y:hs.y,w:DW,h:T}:hs.door===1?{x:hs.x+hs.w/2-DW/2,y:hs.y+hs.h-T,w:DW,h:T}:hs.door===2?{x:hs.x,y:hs.y+hs.h/2-DW/2,w:T,h:DW}:{x:hs.x+hs.w-T,y:hs.y+hs.h/2-DW/2,w:T,h:DW};
  if(hs.doorOpen){ctx.fillStyle='rgba(15,10,6,.4)';ctx.fillRect(dc.x,dc.y,dc.w,dc.h);
   const horiz=dc.w>dc.h,op=horiz?{x:dc.x+dc.w-9,y:dc.y+3,w:9,h:dc.h-6}:{x:dc.x+3,y:dc.y+dc.h-9,w:dc.w-6,h:9};
   ctx.fillStyle='#7a4e28';ctx.fillRect(op.x,op.y,op.w,op.h);ctx.strokeStyle='#4a2c12';ctx.lineWidth=1.5;ctx.strokeRect(op.x,op.y,op.w,op.h);}
  else{ctx.fillStyle='#8a5a2e';ctx.fillRect(dc.x,dc.y,dc.w,dc.h);ctx.strokeStyle='#4a2c12';ctx.lineWidth=2;ctx.strokeRect(dc.x,dc.y,dc.w,dc.h);
   ctx.fillStyle='#ffd34d';if(dc.w>dc.h)ctx.fillRect(dc.x+dc.w-9,dc.y+dc.h/2-2.5,5,5);else ctx.fillRect(dc.x+dc.w/2-2.5,dc.y+dc.h-9,5,5);}
  const steps=hs.door===0||hs.door===1?[[hs.x+8,hs.y+hs.h-T-8],[hs.x+hs.w-26,hs.y+hs.h-T-8]]:[[hs.x+T+8,hs.y+8],[hs.x+T+8,hs.y+hs.h-26]];
  for(const st of steps){ctx.fillStyle='rgba(255,190,90,.85)';ctx.fillRect(st[0],st[1],18,10);ctx.strokeStyle='rgba(60,40,20,.6)';ctx.lineWidth=1;ctx.strokeRect(st[0],st[1],18,10);}
  ctx.fillStyle='#7a2e3f';ctx.beginPath();ctx.ellipse(hs.x+hs.w/2,hs.y+hs.h/2,hs.w*.22,hs.h*.24,0,0,TAU);ctx.fill();
  ctx.strokeStyle='#a34a5e';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(hs.x+hs.w/2,hs.y+hs.h/2,hs.w*.16,hs.h*.18,0,0,TAU);ctx.stroke();}
 // silah sandıkları + silah küreleri (BR)
 if(G.chests)for(const c of G.chests){if(c.opened||!inView(c.x,c.y,60)||hiddenInside(c.x,c.y))continue;const bob=Math.sin(performance.now()/300+c.x)*3;
  ctx.save();ctx.translate(c.x,c.y+bob);const cs=c.r/22;ctx.scale(cs,cs);ctx.shadowColor='#ffd34d';ctx.shadowBlur=12/cs+6;
  ctx.fillStyle='#7a4a22';ctx.fillRect(-16,-12,32,24);ctx.strokeStyle='#4a2c12';ctx.lineWidth=3/cs;ctx.strokeRect(-16,-12,32,24);
  ctx.beginPath();ctx.moveTo(-16,-12);ctx.lineTo(0,2);ctx.lineTo(16,-12);ctx.stroke();ctx.restore();
  ctx.font='bold '+Math.round(15*cs)+'px sans-serif';ctx.textAlign='center';ctx.fillText(WEAPONS[c.weapon].em,c.x,c.y+bob-26*cs);}
 // 💠 enerji kristalleri (BR — nadir, sert, XP verir)
 if(G.nodes)for(const n of G.nodes){if(n.hp<=0||hiddenInside(n.x,n.y))continue;const pu=1+.12*Math.sin(performance.now()/350+n.x),hpP=clamp(n.hp/n.maxHp,0,1);
  ctx.save();ctx.translate(n.x,n.y);ctx.rotate(Math.sin(performance.now()/900+n.x)*.2);ctx.scale(pu,pu);
  ctx.shadowColor='#7dd3ff';ctx.shadowBlur=16;
  ctx.beginPath();ctx.moveTo(0,-n.r);ctx.lineTo(n.r*.7,0);ctx.lineTo(0,n.r);ctx.lineTo(-n.r*.7,0);ctx.closePath();
  const cg=ctx.createLinearGradient(0,-n.r,0,n.r);cg.addColorStop(0,'#bfeaff');cg.addColorStop(.5,'#4db8ff');cg.addColorStop(1,'#2a6fd6');
  ctx.fillStyle=cg;ctx.fill();ctx.lineWidth=2.5;ctx.strokeStyle='#dff4ff';ctx.stroke();
  ctx.beginPath();ctx.moveTo(0,-n.r*.45);ctx.lineTo(n.r*.3,0);ctx.lineTo(0,n.r*.45);ctx.lineTo(-n.r*.3,0);ctx.closePath();ctx.fillStyle='rgba(255,255,255,.75)';ctx.fill();
  ctx.restore();
  ctx.strokeStyle='rgba(125,211,255,.7)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(n.x,n.y,n.r+7,-Math.PI/2,-Math.PI/2+TAU*hpP);ctx.stroke();}
 // 📦 düşen loot kasaları (BR)
 if(G.falling)for(const f of G.falling){if(f.t<0)continue;const k=clamp(f.t/2.4,0,1),fy=f.y-(1-k)*340,sw=Math.sin(performance.now()/300+f.x)*5;
  ctx.strokeStyle='rgba(235,240,255,.7)';ctx.lineWidth=1.4;
  for(const sx of[-16,-8,0,8,16]){ctx.beginPath();ctx.moveTo(f.x+sx*.8+sw,fy-52);ctx.lineTo(f.x,fy-30);ctx.stroke();}
  const cg2=ctx.createLinearGradient(0,fy-56,0,fy-34);cg2.addColorStop(0,'#ff5b6e');cg2.addColorStop(.55,'#ffd34d');cg2.addColorStop(1,'#ff8a5c');
  ctx.beginPath();ctx.moveTo(f.x-19,fy-34);ctx.quadraticCurveTo(f.x-19,fy-52,f.x,fy-52);ctx.quadraticCurveTo(f.x+19,fy-52,f.x+19,fy-34);ctx.quadraticCurveTo(f.x+9.5,fy-39,f.x,fy-34);ctx.quadraticCurveTo(f.x-9.5,fy-39,f.x-19,fy-34);ctx.closePath();
  ctx.fillStyle=cg2;ctx.fill();ctx.lineWidth=1.6;ctx.strokeStyle='rgba(255,255,255,.85)';ctx.stroke();
  const cs2=f.big?1.5:1;ctx.save();ctx.translate(f.x,fy);ctx.scale(cs2,cs2);ctx.shadowColor='#ffd34d';ctx.shadowBlur=14;
  ctx.fillStyle='#7a4a22';ctx.fillRect(-16,-12,32,24);ctx.strokeStyle='#4a2c12';ctx.lineWidth=3;ctx.strokeRect(-16,-12,32,24);
  ctx.beginPath();ctx.moveTo(-16,-12);ctx.lineTo(0,2);ctx.lineTo(16,-12);ctx.stroke();ctx.restore();
  ctx.beginPath();ctx.ellipse(f.x,f.y,20*f.big?26:20,7,0,0,TAU);ctx.fillStyle='rgba(0,0,0,.3)';ctx.fill();
  ctx.font='bold 14px sans-serif';ctx.textAlign='center';ctx.fillText(f.big?'📦 LOOT DROP':'🎁',f.x,fy-60);}
 // 🏕️ loot bölgeleri (BR)
 if(G.zones)for(const z of G.zones){const pu=1+.06*Math.sin(performance.now()/500+z.x);
  ctx.beginPath();ctx.arc(z.x,z.y,z.r*pu,0,TAU);ctx.fillStyle=z.c+'14';ctx.fill();
  ctx.strokeStyle=z.c;ctx.lineWidth=2.5;ctx.setLineDash([10,8]);ctx.lineDashOffset=-performance.now()/60;ctx.stroke();ctx.setLineDash([]);ctx.lineDashOffset=0;
  ctx.font='bold 20px sans-serif';ctx.textAlign='center';ctx.fillText('🏕️',z.x,z.y-z.r-8);}
 for(const w of (G.worbs||[])){if(hiddenInside(w.x,w.y))continue;const bob=Math.sin(w.t*4)*4,pu=1+.15*Math.sin(w.t*8),ico=w.kind==='med'?'💊':w.kind==='sh'?'🛡':w.kind==='en'?'⚡':WEAPONS[w.weapon].em,cc=w.kind==='med'?'#7CFC9A':w.kind==='sh'?'#9adcff':w.kind==='en'?'#ff9f1c':'#ffd34d';
  ctx.save();ctx.shadowColor=cc;ctx.shadowBlur=18;ctx.beginPath();ctx.arc(w.x,w.y+bob,17*pu,0,TAU);ctx.fillStyle=cc+'22';ctx.fill();
  ctx.beginPath();ctx.arc(w.x,w.y+bob,11.5*pu,0,TAU);ctx.fillStyle='#241b0d';ctx.fill();ctx.lineWidth=2.5;ctx.strokeStyle=cc;ctx.stroke();
  ctx.font='bold 14px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(ico,w.x,w.y+bob+1);ctx.restore();ctx.textBaseline='alphabetic';}
 // BR güvenli bölge
 if(G.br&&G.zone){const z=G.zone;ctx.save();ctx.beginPath();ctx.rect(0,0,WORLD,WORLD);ctx.arc(z.x,z.y,z.r,0,TAU,true);ctx.fillStyle='rgba(255,40,60,.16)';ctx.fill('evenodd');
  ctx.beginPath();ctx.arc(z.x,z.y,z.r,0,TAU);ctx.strokeStyle='#ff5b6e';ctx.lineWidth=5;ctx.setLineDash([16,10]);ctx.lineDashOffset=-performance.now()/60;ctx.stroke();ctx.setLineDash([]);ctx.lineDashOffset=0;
  ctx.beginPath();ctx.arc(z.x,z.y,z.r,0,TAU);ctx.fillStyle='rgba(120,220,255,.05)';ctx.fill();ctx.restore();
  if(z.warn>0){ctx.beginPath();ctx.arc(z.nx,z.ny,z.nr,0,TAU);ctx.fillStyle='rgba(120,220,255,.07)';ctx.fill();ctx.strokeStyle='rgba(120,220,255,.85)';ctx.lineWidth=4;ctx.setLineDash([12,9]);ctx.lineDashOffset=-performance.now()/50;ctx.stroke();ctx.setLineDash([]);ctx.lineDashOffset=0;}}
 // saldırı yayları
 for(const s of swings){const k=Math.max(0,1-s.t/.18);ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.arc(s.x,s.y,48,s.face-s.arc/2,s.face+s.arc/2);
  ctx.globalAlpha=k*.85;ctx.strokeStyle=s.c;ctx.lineWidth=9*k+2;ctx.stroke();ctx.globalAlpha=k*.45;ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.stroke();ctx.globalAlpha=1;}
 // ✈ uçak (BR)
 if(G.plane){ctx.save();ctx.strokeStyle='rgba(255,255,255,.3)';ctx.lineWidth=3;ctx.setLineDash([16,12]);ctx.lineDashOffset=-performance.now()/70;ctx.beginPath();ctx.moveTo(G.plane.x0,G.plane.y0);ctx.lineTo(G.plane.x1,G.plane.y1);ctx.stroke();ctx.setLineDash([]);ctx.restore();}
 {const pp=G.players.some(p=>p.plane)?planePos():null;
  if(pp){ctx.save();ctx.translate(pp.x,pp.y);ctx.rotate(pp.a);
   ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();ctx.ellipse(0,30,125,36,0,0,TAU);ctx.fill();
   ctx.fillStyle='#7d88a8';ctx.beginPath();ctx.moveTo(-34,-48);ctx.lineTo(34,-48);ctx.lineTo(64,0);ctx.lineTo(34,48);ctx.lineTo(-34,48);ctx.lineTo(-64,0);ctx.closePath();ctx.fill();ctx.strokeStyle='#525b7d';ctx.lineWidth=3;ctx.stroke();
   const fg=ctx.createLinearGradient(0,-16,0,16);fg.addColorStop(0,'#d5dbea');fg.addColorStop(.55,'#8a94b8');fg.addColorStop(1,'#4c5578');
   ctx.fillStyle=fg;ctx.beginPath();ctx.ellipse(0,0,120,15,0,0,TAU);ctx.fill();ctx.strokeStyle='#39405e';ctx.lineWidth=2.5;ctx.stroke();
   ctx.fillStyle='#2c3348';ctx.beginPath();ctx.ellipse(56,0,22,10,0,0,TAU);ctx.fill();
   ctx.fillStyle='#8a94b8';ctx.beginPath();ctx.moveTo(-102,-4);ctx.lineTo(-132,-28);ctx.lineTo(-121,0);ctx.lineTo(-132,28);ctx.lineTo(-102,4);ctx.closePath();ctx.fill();ctx.stroke();
   ctx.strokeStyle='rgba(255,255,255,.65)';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(128,0,7,24,0,0,TAU);ctx.stroke();
   ctx.restore();
   ctx.font='bold 17px Bangers, sans-serif';ctx.textAlign='center';ctx.fillStyle='#cfe3ff';ctx.strokeStyle='rgba(0,0,0,.55)';ctx.lineWidth=4;
   ctx.strokeText('✈ UÇAK',pp.x,pp.y-86);ctx.fillText('✈ UÇAK',pp.x,pp.y-86);}}
 const mp3=me();
 if(mp3&&mp3.marker&&mp3.plane){ctx.strokeStyle='rgba(255,80,80,.75)';ctx.lineWidth=2.5;ctx.setLineDash([9,7]);ctx.beginPath();ctx.moveTo(mp3.x,mp3.y);ctx.lineTo(mp3.marker.x,mp3.marker.y);ctx.stroke();ctx.setLineDash([]);
  ctx.font='bold 24px sans-serif';ctx.textAlign='center';ctx.fillText('📍',mp3.marker.x,mp3.marker.y-6);
  const dd=Math.round(Math.hypot(mp3.marker.x-mp3.x,mp3.marker.y-mp3.y));ctx.font='bold 13px IBM Plex Mono, monospace';ctx.fillStyle='#ffb3b3';ctx.strokeStyle='rgba(0,0,0,.6)';ctx.lineWidth=3;ctx.strokeText(dd+'m',mp3.marker.x,mp3.marker.y+20);ctx.fillText(dd+'m',mp3.marker.x,mp3.marker.y+20);}
 if(G.br&&mp3&&mp3.plane){ctx.font='bold 30px Bangers, sans-serif';ctx.textAlign='center';ctx.fillStyle='#9adcff';ctx.strokeStyle='rgba(0,0,0,.6)';ctx.lineWidth=5;
  const hy=cam.y+VH*.3+Math.sin(performance.now()/280)*4,hx=cam.x+VW/2;ctx.strokeText('BOŞLUĞA ATLA!  [BOŞLUK / 🪂]',hx,hy);ctx.fillText('BOŞLUĞA ATLA!  [BOŞLUK / 🪂]',hx,hy);ctx.font='bold 15px Barlow, sans-serif';ctx.fillStyle='#fff';ctx.strokeText('İniş noktası için haritaya TIKLA',hx,hy+26);ctx.fillText('İniş noktası için haritaya TIKLA',hx,hy+26);}
 // oyuncular
 const meP2=me();
 for(const p of G.players){if(!p.alive)continue;if(!inView(p.x,p.y-(p.dive||0),160))continue;
  if(p!==meP2&&hiddenInside(p.x,p.y))continue;
  if(p.plane){ctx.fillStyle=p.col;ctx.beginPath();ctx.arc(p.x,p.y,5.5,0,TAU);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.stroke();continue;}
  const h=HEROES[p.hero]||HEROES.aci,dme=meP2?dist(p,meP2):999,prr=pr(p);
  ctx.beginPath();ctx.ellipse(p.x,p.y+prr*.9,prr*.75,prr*.3,0,0,TAU);ctx.fillStyle='rgba(0,0,0,.35)';ctx.fill();
  ctx.save();if(p.dive>0)ctx.translate(0,-p.dive);
  if(p.dashT>0){ctx.strokeStyle='rgba(255,211,77,.55)';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(p.x-(p.dashX||0)*prr*2,p.y-(p.dashY||0)*prr*2);ctx.lineTo(p.x,p.y);ctx.stroke();}
  const mv=clamp(Math.hypot(p.vx||0,p.vy||0)/320,0,1),va=mv>.08?Math.atan2(p.vy||0,p.vx||1):p.face||0;
  if(G.teams&&p.team>=0&&TEAMS[p.team]){ctx.beginPath();ctx.arc(p.x,p.y,prr+7,0,TAU);ctx.lineWidth=5;ctx.strokeStyle=INK;ctx.stroke();ctx.lineWidth=3;ctx.strokeStyle=TEAMS[p.team].c;ctx.stroke();}
  drawHero(p,prr,mv,va);
  if(p.dive>30){const open=p.dive<=H*.45,sway=Math.sin(performance.now()/420+p.x*.02)*5;
   if(open){ctx.save();ctx.translate(p.x,p.y-prr-4);ctx.rotate(sway*.02);
    for(const sx of[-17,-8.5,0,8.5,17]){ctx.strokeStyle='rgba(235,240,255,.7)';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(sx,-26);ctx.lineTo(0,2);ctx.stroke();}
    const cg=ctx.createLinearGradient(0,-42,0,-24);cg.addColorStop(0,'#ff5b6e');cg.addColorStop(.55,'#ffd34d');cg.addColorStop(1,'#ff8a5c');
    ctx.beginPath();ctx.moveTo(-23,-25);ctx.quadraticCurveTo(-23,-42,0,-42);ctx.quadraticCurveTo(23,-42,23,-25);ctx.quadraticCurveTo(11.5,-31,0,-25);ctx.quadraticCurveTo(-11.5,-31,-23,-25);ctx.closePath();
    ctx.fillStyle=cg;ctx.fill();ctx.lineWidth=1.6;ctx.strokeStyle='rgba(255,255,255,.85)';ctx.stroke();ctx.restore();}
   else{ctx.strokeStyle='rgba(170,215,255,.55)';ctx.lineWidth=2;for(let i=0;i<3;i++){const lx=p.x+((i*37+p.x*.13)%50-25),ly=p.y-prr-rnd(8,46);ctx.beginPath();ctx.moveTo(lx,ly);ctx.lineTo(lx,ly+15);ctx.stroke();}}}
  if(dme<300||p===meP2){ctx.font='bold '+Math.max(8,Math.round(prr*.55))+'px sans-serif';const ny=p.y-(prr+8),nw=ctx.measureText(p.name).width+10;
   ctx.fillStyle='rgba(8,7,14,.72)';ctx.beginPath();ctx.roundRect?ctx.roundRect(p.x-nw/2,ny-11,nw,15,7):ctx.rect(p.x-nw/2,ny-11,nw,15);ctx.fill();
   ctx.fillStyle=G.teams&&p.team>=0&&TEAMS[p.team]?TEAMS[p.team].c:'#fff';ctx.textAlign='center';ctx.fillText(p.name,p.x,ny);
   ctx.font='bold '+Math.max(8,Math.round(prr*.6))+'px monospace';ctx.fillStyle='#FFD34D';ctx.fillText('Lv'+p.lvl,p.x,p.y-(prr+20));}
  const bw=44,bx=p.x-bw/2,by=p.y+prr+6,hpP=clamp(p.hp/p.maxHp,0,1);
  ctx.fillStyle='#07060b';ctx.beginPath();ctx.roundRect?ctx.roundRect(bx-1.5,by-1.5,bw+3,8,4):ctx.rect(bx-1.5,by-1.5,bw+3,8);ctx.fill();
  const hg=ctx.createLinearGradient(bx,0,bx+bw,0);hg.addColorStop(0,'#FF3B4E');hg.addColorStop(.5,'#ff8a5c');hg.addColorStop(1,'#FFD34D');
  if(hpP>.35){ctx.fillStyle='#39d98a';}else{ctx.fillStyle=hg;}
  ctx.beginPath();ctx.roundRect?ctx.roundRect(bx,by,bw*hpP,5,2.5):ctx.rect(bx,by,bw*hpP,5);ctx.fill();
  if(p.prot>0){ctx.strokeStyle='rgba(120,220,255,.8)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(p.x,p.y,prr+4,0,TAU);ctx.stroke();}
  if(p.lvl>1){ctx.strokeStyle='rgba(120,200,255,.55)';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(p.x,p.y,prr+3,-Math.PI/2,-Math.PI/2+TAU*clamp(p.xp/p.xpN,0,1));ctx.stroke();}
  if(p===meP2){ctx.strokeStyle='#FFD34D';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(p.x,p.y,prr+7,0,TAU);ctx.stroke();}
  ctx.restore();ctx.textBaseline='alphabetic';}
 drawRoofs();drawTrees();drawDropWarn();
 // 👻 ölüm hayaletleri
 for(const g of ghosts){ctx.globalAlpha=Math.max(0,g.l)*.75;const sc=(.35+g.t*.4);ctx.save();ctx.translate(g.x,g.y-g.t*40);ctx.rotate(g.t*1.4);ctx.drawImage(heroSprite(g.hero||'aci'),-SPR_S/2*sc,-SPR_S/2*sc,SPR_S*sc,SPR_S*sc);ctx.restore();ctx.globalAlpha=1;}
 // 👑 birinci oyuncunun tacı
 {let top=null;for(const p of G.players)if(p.alive&&(!top||p.score>top.score))top=p;
  if(top){const bob=Math.sin(performance.now()/280)*3,ta=Math.sin(performance.now()/500)*.15;ctx.save();ctx.translate(top.x,top.y-pr(top)-30+bob);ctx.rotate(ta);ctx.font='bold 24px sans-serif';ctx.textAlign='center';ctx.shadowColor='#FFD34D';ctx.shadowBlur=10;ctx.fillText('👑',0,0);ctx.restore();ctx.shadowBlur=0;}}
 // fırtına şimşekleri + karartma
 if(G.storm&&G.storm.on>0){ctx.fillStyle='rgba(30,40,90,.18)';ctx.fillRect(cam.x,cam.y,VW,VH);
  if(G.storm.bl){const b=G.storm.bl;ctx.beginPath();ctx.arc(b.x,b.y,120,0,TAU);ctx.fillStyle=`rgba(255,80,80,${.10+.08*Math.sin(performance.now()/90)})`;ctx.fill();ctx.strokeStyle='rgba(255,120,120,.7)';ctx.lineWidth=2;ctx.setLineDash([8,6]);ctx.stroke();ctx.setLineDash([]);
  ctx.strokeStyle='#fff6c8';ctx.lineWidth=3;ctx.shadowColor='#ffe14d';ctx.shadowBlur=14;ctx.beginPath();ctx.moveTo(b.x,b.y-160);let lx=b.x,ly=b.y-160;for(let i=0;i<6;i++){lx+=rnd(-22,22);ly+=26;ctx.lineTo(lx,ly);}ctx.lineTo(b.x,b.y);ctx.stroke();ctx.shadowBlur=0;}}
 // mermiler
 for(const b of G.bolts){ctx.save();ctx.shadowColor=b.c||'#FFD34D';ctx.shadowBlur=14;
  if(b.trail&&b.trail.length>3){ctx.globalAlpha=.4;ctx.strokeStyle=b.c||'#FFD34D';ctx.lineWidth=(b.r||7)*1.15;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(b.trail[0],b.trail[1]);for(let i=2;i<b.trail.length;i+=2)ctx.lineTo(b.trail[i],b.trail[i+1]);ctx.lineTo(b.x,b.y);ctx.stroke();ctx.globalAlpha=1;}
  const br=(b.r||7)*(1+.25*Math.sin(performance.now()/90+b.x));ctx.beginPath();ctx.arc(b.x,b.y,br+2,0,TAU);ctx.fillStyle=b.c||'#FFD34D';ctx.fill();ctx.beginPath();ctx.arc(b.x,b.y,br*.42,0,TAU);ctx.fillStyle='rgba(255,255,255,.85)';ctx.fill();ctx.shadowBlur=0;ctx.lineWidth=2;ctx.strokeStyle='#07060b';ctx.stroke();ctx.restore();}
 // seviye/yükselme halkaları
 for(const r of rings){const k=r.t/.6;ctx.globalAlpha=(1-k)*.8;ctx.strokeStyle=r.c;ctx.lineWidth=5*(1-k)+1;ctx.beginPath();ctx.arc(r.x,r.y,20+k*170,0,TAU);ctx.stroke();ctx.globalAlpha=1;}
 // parçacık
 ctx.globalCompositeOperation='lighter';for(const q of parts){ctx.globalAlpha=Math.max(0,q.l*1.6);ctx.fillStyle=q.c;ctx.beginPath();ctx.arc(q.x,q.y,q.r,0,TAU);ctx.fill();}ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
 // hasar yazıları
 ctx.textAlign='center';for(const f of floats){ctx.globalAlpha=Math.min(1,f.l*2);if(f.pow){burstWord(f);ctx.globalAlpha=1;continue;}const fs=f.big?26:(f.t.length>8?16:18);ctx.font=fs+'px Bangers, Impact, sans-serif';ctx.lineJoin='round';ctx.lineWidth=5;ctx.strokeStyle=INK;ctx.strokeText(f.t,f.x,f.y);ctx.fillStyle=f.c;ctx.fillText(f.t,f.x,f.y);}ctx.globalAlpha=1;
 ctx.restore();
 // vinyet + can azlığı uyarısı
 const vg=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.4,W/2,H/2,Math.max(W,H)*.78);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.45)');ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
 ctx.fillStyle='rgba(46,18,96,'+(.045+.035*Math.sin(performance.now()/11000))+')';ctx.fillRect(0,0,W,H);
 if(G.flash>0){ctx.fillStyle='rgba(255,255,255,'+Math.min(.7,G.flash*.8)+')';ctx.fillRect(0,0,W,H);}
 const mp=me();const hurtAge=mp&&mp.lastDmg?performance.now()-mp.lastDmg.at:1e9;const hurtFresh=mp&&hurtAge<700;const lowHp=mp&&mp.alive&&mp.maxHp&&mp.hp/mp.maxHp<.3;
 if(mp&&(lowHp||hurtFresh)){const a=lowHp?.10+.05*Math.sin(performance.now()/160):.18*(1-hurtAge/700);ctx.fillStyle=`rgba(255,40,60,${a})`;ctx.fillRect(0,0,W,H);}
 // BR: bölge dışı uyarısı + faz sayacı
 if(G.br&&G.zone&&mp&&mp.alive){const z=G.zone,zo=Math.hypot(mp.x-z.x,mp.y-z.y);
  if(zo>z.r){ctx.fillStyle=`rgba(255,40,60,${.14+.07*Math.sin(performance.now()/130)})`;ctx.fillRect(0,0,W,H);}
  ctx.font='bold 15px sans-serif';ctx.textAlign='center';ctx.fillStyle=zo>z.r?'#ff6b7d':'#ffb3c0';ctx.lineWidth=4;ctx.strokeStyle='#07060b';
  const zt=z.warn>0?'⚠ FAZ '+(z.ph+2)+' · '+Math.ceil(z.warn)+'sn':(z.mv?'⬇ BÖLGE DARALIYOR':'FAZ '+(z.ph+1)+' · '+Math.ceil(ZONE_SPD[G.zspd||1].settle-z.t)+'sn');ctx.strokeText(zt,W/2,W<760?100:96);ctx.fillText(zt,W/2,W<760?100:96);
  const mp5=me();if(mp5){const zo=dist(mp5,{x:z.x,y:z.y}),out=Math.max(0,Math.round(zo-z.r));ctx.font='bold 14px IBM Plex Mono, monospace';ctx.fillStyle=out>0?'#ff8a8a':'#9adcff';ctx.strokeText((out>0?'⚠ BÖLGE DIŞI +':'BÖLGE İÇİ ')+(out>0?out+'m':'GÜVENLİ'),W/2,W<760?118:114);ctx.fillText((out>0?'⚠ BÖLGE DIŞI +':'BÖLGE İÇİ ')+(out>0?out+'m':'GÜVENLİ'),W/2,W<760?118:114);}}
 // takım bazı saldırı uyarısı (ekran üstü belirgin banner)
 if(G.bases&&mp&&mp.alive){let bw=null;for(const bs of G.bases)if((bs.warn||0)>(bw?(bw.warn||0):0))bw=bs;
  if(bw){const ba=.6+.4*Math.sin(performance.now()/110);ctx.font='bold 24px Bangers, sans-serif';ctx.textAlign='center';ctx.fillStyle=`rgba(255,70,70,${ba})`;ctx.lineWidth=5;ctx.strokeStyle='#07060b';ctx.strokeText('⚠ '+bw.n+' BAZINA SALDIRI!',W/2,150);ctx.fillText('⚠ '+bw.n+' BAZINA SALDIRI!',W/2,150);}}
 // hasar yönü oku + ekran dışı düşman göstergesi
 if(mp){if(mp.lastDmg){const age=performance.now()-mp.lastDmg.at;
   if(age<1400){const a=Math.atan2(mp.lastDmg.y-mp.y,mp.lastDmg.x-mp.x),al=.9*(1-age/1400);
    ctx.save();ctx.translate((mp.x-cam.x)*ZM,(mp.y-cam.y)*ZM);ctx.rotate(a);ctx.globalAlpha=al;ctx.fillStyle='#ff4d5e';
    ctx.beginPath();ctx.moveTo(48,0);ctx.lineTo(32,-10);ctx.lineTo(32,10);ctx.closePath();ctx.fill();ctx.restore();ctx.globalAlpha=1;}}
  if(mp.alive)for(const p of G.players){if(!p.alive||p===mp)continue;if(G.teams&&p.team===mp.team)continue;if(hiddenInside(p.x,p.y))continue;
   const sx=(p.x-cam.x)*ZM,sy=(p.y-cam.y)*ZM;if(sx>-30&&sx<W+30&&sy>-30&&sy<H+30)continue;
   const cx=clamp(sx,26,W-26),cy=clamp(sy,26,H-26),a=Math.atan2(sy-H/2,sx-W/2);
   ctx.save();ctx.translate(cx,cy);ctx.rotate(a);ctx.globalAlpha=.8;ctx.fillStyle=p.col;
   ctx.beginPath();ctx.moveTo(15,0);ctx.lineTo(-7,-9);ctx.lineTo(-3,0);ctx.lineTo(-7,9);ctx.closePath();ctx.fill();ctx.restore();ctx.globalAlpha=1;}}
 // mini harita
 const __mob=W<760||matchMedia('(pointer:coarse)').matches,ms=__mob?Math.min(108,W*.28):Math.min(170,W*.16),mx=W-ms-12,my=__mob?118:H-ms-14,sc=ms/WORLD;ctx.fillStyle=INK;ctx.fillRect(mx+4,my+4,ms,ms);ctx.fillStyle='#120f1c';ctx.beginPath();ctx.roundRect?ctx.roundRect(mx,my,ms,ms,8):ctx.rect(mx,my,ms,ms);ctx.fill();ctx.strokeStyle=INK;ctx.lineWidth=4;ctx.stroke();ctx.strokeStyle='#FFD34D';ctx.lineWidth=2;ctx.stroke();
 ctx.fillStyle='#141126';ctx.beginPath();ctx.roundRect?ctx.roundRect(mx+3,my+3,ms-6,ms-6,7):ctx.rect(mx+3,my+3,ms-6,ms-6);ctx.fill();
 for(const o of G.ores){if(o.hp<=0)continue;ctx.fillStyle={gold:'#FFD34D',ice:'#9adcff',lava:'#ff5b3d',core:'#FFB627',ruby:'#ff5b8d',void:'#9b7bff'}[o.type]||'#4a4266';const s2=o.type==='core'?4:o.type==='gold'?3:2;ctx.fillRect(mx+3+o.x*sc-s2/2,my+3+o.y*sc-s2/2,s2,s2);}
 if(G.towns)for(const t of G.towns){ctx.fillStyle='rgba(120,120,160,.35)';ctx.fillRect(mx+3+(t.x-t.w/2)*sc,my+3+(t.y-t.h/2)*sc,t.w*sc,t.h*sc);}
 if(G.houses)for(const hs of G.houses){ctx.fillStyle='rgba(200,90,70,.8)';ctx.fillRect(mx+3+hs.x*sc,my+3+hs.y*sc,Math.max(1.5,hs.w*sc),Math.max(1.5,hs.h*sc));}
 if(G.bases)for(const bs of G.bases){if(bs.hp<=0)continue;ctx.save();ctx.translate(mx+3+bs.x*sc,my+3+bs.y*sc);ctx.rotate(Math.PI/4);ctx.fillStyle=(bs.warn||0)>0?'#ff4646':bs.c;ctx.fillRect(-3.5,-3.5,7,7);ctx.restore();}
 if(G.chests)for(const c of G.chests)if(!c.opened&&!hiddenInside(c.x,c.y)){ctx.fillStyle='#ffd34d';ctx.fillRect(mx+3+c.x*sc-1.5,my+3+c.y*sc-1.5,3,3);}
 for(const w of (G.worbs||[])){if(hiddenInside(w.x,w.y))continue;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(mx+3+w.x*sc,my+3+w.y*sc,2,0,TAU);ctx.fill();}
 if(G.zones)for(const z of G.zones){ctx.strokeStyle=z.c;ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(mx+3+z.x*sc,my+3+z.y*sc,z.r*sc,0,TAU);ctx.stroke();}
 if(G.nodes)for(const n of G.nodes)if(n.hp>0&&!hiddenInside(n.x,n.y)){ctx.fillStyle='#7dd3ff';ctx.fillRect(mx+3+n.x*sc-1.5,my+3+n.y*sc-1.5,3,3);}
 if(G.falling)for(const f of G.falling){ctx.font='9px sans-serif';ctx.textAlign='center';ctx.fillText('📦',mx+3+f.x*sc,my+3+f.y*sc+3);ctx.textAlign='left';}
 for(const p of G.players){if(!p.alive)continue;if(p!==mp&&hiddenInside(p.x,p.y))continue;ctx.fillStyle=p.col;const r=p===mp?3.4:2.1;ctx.beginPath();ctx.arc(mx+3+p.x*sc,my+3+p.y*sc,r,0,TAU);ctx.fill();if(p===mp){ctx.strokeStyle='#fff';ctx.lineWidth=1.2;ctx.stroke();}}
 if(G.plane){ctx.strokeStyle='rgba(255,255,255,.4)';ctx.lineWidth=1.5;ctx.setLineDash([4,3]);ctx.beginPath();ctx.moveTo(mx+3+G.plane.x0*sc,my+3+G.plane.y0*sc);ctx.lineTo(mx+3+G.plane.x1*sc,my+3+G.plane.y1*sc);ctx.stroke();ctx.setLineDash([]);}
 if(G.br&&G.zone){const z=G.zone;ctx.fillStyle='rgba(120,200,255,.13)';ctx.beginPath();ctx.arc(mx+3+z.x*sc,my+3+z.y*sc,z.r*sc,0,TAU);ctx.fill();ctx.strokeStyle='rgba(255,91,110,.9)';ctx.lineWidth=1.5;ctx.setLineDash([4,3]);ctx.beginPath();ctx.arc(mx+3+z.x*sc,my+3+z.y*sc,z.r*sc,0,TAU);ctx.stroke();ctx.setLineDash([]);}
 ctx.strokeStyle='rgba(255,255,255,.4)';ctx.lineWidth=1.5;ctx.strokeRect(mx+3+cam.x*sc,my+3+cam.y*sc,Math.min(VW,WORLD)*sc,Math.min(VH,WORLD)*sc);
 // büyük harita (M) — tam ekran overlay
 if(G.bigMap){const bs2=Math.min(W,H)*.86,bx=(W-bs2)/2,by=(H-bs2)/2-10,bsc=bs2/WORLD;
  ctx.fillStyle='rgba(5,4,10,.82)';ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#141126';ctx.beginPath();ctx.roundRect?ctx.roundRect(bx,by,bs2,bs2,14):ctx.rect(bx,by,bs2,bs2);ctx.fill();ctx.strokeStyle='rgba(255,211,77,.5)';ctx.lineWidth=3;ctx.stroke();
  const X=v=>bx+3+v*bsc,Y=v=>by+3+v*bsc;
  for(const o of G.ores){if(o.hp<=0)continue;ctx.fillStyle={gold:'#FFD34D',ice:'#9adcff',lava:'#ff5b3d',core:'#FFB627',ruby:'#ff5b8d',void:'#9b7bff'}[o.type]||'#4a4266';ctx.fillRect(X(o.x)-2,Y(o.y)-2,4,4);}
  if(G.towns)for(const t of G.towns){ctx.fillStyle='rgba(120,120,160,.35)';ctx.fillRect(X(t.x-t.w/2),Y(t.y-t.h/2),t.w*bsc,t.h*bsc);}
  if(G.houses)for(const hs of G.houses)ctx.fillStyle='rgba(200,90,70,.85)',ctx.fillRect(X(hs.x),Y(hs.y),Math.max(2,hs.w*bsc),Math.max(2,hs.h*bsc));
  if(G.towns){ctx.font='13px Bangers, Impact, sans-serif';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle=INK;for(const t of G.towns){ctx.strokeText(t.n,X(t.x),Y(t.y-t.h/2)-4);ctx.fillStyle='#FFD34D';ctx.fillText(t.n,X(t.x),Y(t.y-t.h/2)-4);}}
  if(G.bases)for(const bs of G.bases){if(bs.hp<=0)continue;ctx.save();ctx.translate(X(bs.x),Y(bs.y));ctx.rotate(Math.PI/4);ctx.fillStyle=(bs.warn||0)>0?'#ff4646':bs.c;ctx.fillRect(-5,-5,10,10);ctx.restore();}
  if(G.chests)for(const c of G.chests)if(!c.opened){ctx.fillStyle='#ffd34d';ctx.fillRect(X(c.x)-2,Y(c.y)-2,4,4);}
  if(G.nodes)for(const n of G.nodes)if(n.hp>0){ctx.fillStyle='#7dd3ff';ctx.fillRect(X(n.x)-2,Y(n.y)-2,4,4);}
  if(G.falling)for(const f of G.falling){ctx.font='13px sans-serif';ctx.textAlign='center';ctx.fillText('📦',X(f.x),Y(f.y)+4);}
  if(G.plane){ctx.strokeStyle='rgba(255,255,255,.5)';ctx.lineWidth=2;ctx.setLineDash([8,6]);ctx.beginPath();ctx.moveTo(X(G.plane.x0),Y(G.plane.y0));ctx.lineTo(X(G.plane.x1),Y(G.plane.y1));ctx.stroke();ctx.setLineDash([]);}
  if(G.br&&G.zone){const z=G.zone;ctx.fillStyle='rgba(120,200,255,.15)';ctx.beginPath();ctx.arc(X(z.x),Y(z.y),z.r*bsc,0,TAU);ctx.fill();ctx.strokeStyle='#ff5b6e';ctx.lineWidth=2.5;ctx.setLineDash([8,6]);ctx.beginPath();ctx.arc(X(z.x),Y(z.y),z.r*bsc,0,TAU);ctx.stroke();ctx.setLineDash([]);
   ctx.strokeStyle='rgba(120,220,255,.8)';ctx.beginPath();ctx.arc(X(z.nx),Y(z.ny),z.nr*bsc,0,TAU);ctx.stroke();}
  const bmp=me();for(const p of G.players){if(!p.alive||!bmp||p===bmp)continue;if(p!==bmp&&hiddenInside(p.x,p.y))continue;ctx.fillStyle=p.col;ctx.beginPath();ctx.arc(X(p.x),Y(p.y),p===bmp?5:3.2,0,TAU);ctx.fill();if(G.teams&&p.team>=0&&TEAMS[p.team]){ctx.strokeStyle=TEAMS[p.team].c;ctx.lineWidth=1.5;ctx.stroke();}}
  if(bmp){ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(X(bmp.x),Y(bmp.y),7,0,TAU);ctx.stroke();}
  ctx.fillStyle='rgba(8,7,15,.9)';ctx.beginPath();ctx.roundRect?ctx.roundRect(bx,by-30,bs2,26,8):ctx.rect(bx,by-30,bs2,26);ctx.fill();ctx.font='bold 13px IBM Plex Mono,monospace';ctx.textAlign='center';ctx.fillStyle='#FFD34D';ctx.fillText('🗺 HARİTA — M ile kapat',bx+bs2/2,by-12);}}
function hud(){const p=me();if(!p)return;const lbl=p.name+(G.teams&&p.team>=0&&TEAMS[p.team]?' ['+TEAMS[p.team].n+']':'')+' · '+(HEROES[p.hero]||HEROES.aci).n;if(hud._hn!==lbl){hud._hn=lbl;$('#hName').textContent=lbl;}const __hr=clamp(p.hp/p.maxHp,0,1),__hh=$('#hHp');__hh.style.width=(__hr*100)+'%';__hh.className=__hr<.3?'low':__hr<.6?'mid':'';const __ht=$('#hHpT');if(__ht)__ht.textContent=Math.ceil(p.hp)+' / '+p.maxHp;
 const hsh=$('#hSh');if(hsh)hsh.style.width=(p.sh||0)/(p.maxSh||100)*100+'%';const __st=$('#hShT');if(__st)__st.textContent=(p.sh||0)>0?Math.ceil(p.sh)+' KALKAN':'';
 const __av=$('#hAv');if(__av&&__av.dataset.h!==p.hero){__av.dataset.h=p.hero;__av.style.backgroundImage='url('+heroAvatar(p.hero)+')';}$('#hXp').style.width=(p.xp/p.xpN*100)+'%';
 $('#lvlN').textContent='LV '+p.lvl;$('#lvlXp').style.width=(p.xp/p.xpN*100)+'%';
 if(!hud._bt||performance.now()-hud._bt>400){hud._bt=performance.now();const top=[...G.players].filter(q=>q.alive).sort((a,b)=>G.br?(b.kills-a.kills||b.score-a.score):(b.score-a.score||b.kills-a.kills)).slice(0,5);
  $('#board').innerHTML='<b>'+(G.br?'KALANLAR':'SIRALAMA')+'</b>'+top.map((q,i)=>`<div class="br ${q===p?'me':''}"><span>${i+1}. ${esc(q.name)}</span><span>${G.br?'💀'+q.kills:q.score}</span></div>`).join('');
  const q=$('#quests');if(q){q.innerHTML=questsHTML(p);q.style.display=p.quests?'flex':'none';}}
 $('#hTime').textContent=(G.br||G.teams)?'SON KALAN':Math.floor(G.time/60)+':'+String(Math.floor(G.time%60)).padStart(2,'0');
 const ha=$('#hAlive');if(ha)ha.textContent=G.br?'Kalan: '+G.players.filter(q=>q.alive).length:G.teams?'Kalan takım: '+new Set(G.players.filter(q=>q.alive&&q.team>=0).map(q=>q.team)).size:'Kalan süre';
 const kf=$('#kf');if(kf&&G.killFeed&&G.killFeed.length){const now=performance.now();kf.innerHTML=G.killFeed.filter(k=>now-k.t<6000).map(k=>`<div class="kfi"><span style="color:${k.c}">${esc(k.k)}</span> ⚔ ${esc(k.v)}</div>`).join('');}
 $('#hScore').textContent=p.score;$('#hLvl').textContent='Lv'+p.lvl;$('#hKills').textContent=p.kills;const wtxt=(p.inv&&p.inv.length?p.inv.map((w,i)=>(i===p.wslot?'[':'')+WEAPONS[w].em+(i===p.wslot?']':'')).join(' '):(p.weapon?WEAPONS[p.weapon].em+' '+WEAPONS[p.weapon].n:''));
 $('#hInfo').textContent='Lv '+p.lvl+' · '+p.xp+'/'+p.xpN+(wtxt?' · '+wtxt:'')+(p.healT>0?' · 💚'+Math.ceil(p.healT*10)/10+'sn':'')+(p.overT>0?' · ⚡OVER':'');}
/* ---------- menü & modlar ---------- */
let menuMode='main',cfgTime=180,cfgBots=19,cfgTeams=0,cfgBR=0,joinTeam=-1;
let cfgZoneSpd=1,cfgStorm=-1;
try{const _z=localStorage.getItem('arena_zsp');if(_z!==null)cfgZoneSpd=+_z;const _f=localStorage.getItem('arena_fst');if(_f!==null)cfgStorm=+_f;}catch(e){}
function buildMenu(){ui.style.pointerEvents='';
 ui.innerHTML=`<div class="panel"><h1>MARVEL<em>.IO</em></h1><p>Madenleri kır, level atla, rakiplerini avla. Her 10 levelde bir kahraman değiştirirsin.</p>
 ${menuMode==='main'?`<div class="modes"><div class="setgrp"><div class="setrow"><span>MOD</span><button class="setb ${!cfgTeams&&!cfgBR?'on':''}" data-m="0">IO ARENA</button><button class="setb ${cfgTeams?'on':''}" data-m="1">TAKIM 4'LÜ</button><button class="setb ${cfgBR?'on':''}" data-m="2">BATTLE ROYALE</button></div>
 <div class="setrow"><span>SÜRE</span>${[60,180,300,480,600].map(t=>`<button class="setb ${cfgTime===t?'on':''}" data-t="${t}">${t/60} DK</button>`).join('')}<input id="cfgMin" class="code" type="number" min="1" max="15" placeholder="dk" style="width:52px;padding:6px 8px"></div>
 <div class="setrow"><span>BOT</span>${(cfgBR?[0,9,24,49,99]:[0,5,10,19]).map(n=>`<button class="setb ${cfgBots===n?'on':''}" data-b="${n}">${n}</button>`).join('')}${cfgBR?'<span style="letter-spacing:.05em">→ '+(cfgBots+1)+' KİŞİ</span>':''}</div>
 <div class="setrow"><span>ALAN</span>${['YAVAŞ','NORMAL','HIZLI'].map((l,i)=>`<button class="setb ${cfgZoneSpd===i?'on':''}" data-z="${i}">${l}</button>`).join('')}</div>
 <div class="setrow"><span>FIRTINA</span>${[[-1,'OTO'],[1,'AÇIK'],[0,'KAPALI']].map(([v,l])=>`<button class="setb ${cfgStorm===v?'on':''}" data-f="${v}">${l}</button>`).join('')}</div></div>
 <button class="big" id="mSolo">🎮 TEK BAŞINA OYNA</button><button class="big ghost" id="mOnline">🌐 ONLINE LOBİ KUR (2-10 KİŞİ)</button><button class="big ghost" id="mJoin">🔑 ODAYA KATIL</button></div>
 <p class="dim">WASD · SOL TIK veya SPACE = mouse yönüne ateş · SHIFT atılma (8 XP) · T sohbet · Mobilde joystick</p>`:
 menuMode==='online'?`<div class="row"><input class="code" id="rmCode" maxlength="5" placeholder="KOD"></div><div class="modes"><button class="big" id="mCreate">ODA KUR</button><button class="big ghost" id="mBack">GERİ</button></div><p class="dim">2-4 oyuncu · oda kodunu paylaş</p>`:
 `<div class="row"><input class="code" id="jmCode" maxlength="5" placeholder="KOD" value="${esc(window.__joinCode||'')}"></div><div class="row" style="margin-top:8px"><input class="code" id="jmName" maxlength="16" placeholder="ADIN" value="${esc(myName()==='Oyuncu'?'':myName())}" style="width:200px;letter-spacing:.05em;text-transform:none"></div><div class="setrow" style="justify-content:center;margin:8px 0"><span>TAKIM</span><button class="setb ${joinTeam===-1?'on':''}" data-jt="-1">OTO</button>${TEAMS.map((t,i)=>`<button class="setb ${joinTeam===i?'on':''}" data-jt="${i}">${t.n}</button>`).join('')}</div><div class="modes"><button class="big" id="mGo">KATIL</button><button class="big ghost" id="mBack">GERİ</button></div>`}
 </div>`;
 $$('.setb').forEach(el=>el.onclick=()=>{sfx('click');if(el.dataset.t)cfgTime=+el.dataset.t;if(el.dataset.b!==undefined)cfgBots=+el.dataset.b;if(el.dataset.z!==undefined){cfgZoneSpd=+el.dataset.z;try{localStorage.setItem('arena_zsp',cfgZoneSpd);}catch(e){}}if(el.dataset.f!==undefined){cfgStorm=+el.dataset.f;try{localStorage.setItem('arena_fst',cfgStorm);}catch(e){}}if(el.dataset.jt!==undefined){joinTeam=+el.dataset.jt;el.parentElement.querySelectorAll('.setb').forEach(x=>x.classList.remove('on'));el.classList.add('on');return;}if(el.dataset.m!==undefined){const m=+el.dataset.m;cfgTeams=m===1?1:0;cfgBR=m===2?1:0;if(cfgBR&&cfgBots===19)cfgBots=49;if(!cfgBR&&cfgBots>19)cfgBots=19;}buildMenu();});
 const ci=$('#cfgMin');if(ci){ci.oninput=()=>{const v=Math.round(+ci.value);if(v>=1&&v<=15){cfgTime=v*60;$$('.setb[data-t]').forEach(x=>x.classList.remove('on'));}};ci.onchange=()=>{const v=Math.round(+ci.value);if(v>=1&&v<=15){cfgTime=v*60;toast(v+' dk seçildi');}};}
 const b=id=>{const e=document.getElementById(id);e&&(e.onclick=()=>{sfx('click');
  if(id==='mSolo'){newGame('solo',{time:cfgTime,bots:cfgBots,teams:cfgTeams,br:cfgBR,zoneSpd:cfgZoneSpd,storm:cfgStorm===-1?undefined:cfgStorm===1?1:0});startLoop();}
  else if(id==='mCreate'||id==='mOnline')createRoom();
  else if(id==='mGo')joinRoom();
  else{menuMode=id==='mJoin'?'join':'main';buildMenu();}});};
 ['mSolo','mOnline','mJoin','mCreate','mGo','mBack'].forEach(b);
}
function menuBg(t){ctx.fillStyle='#0d0b16';ctx.fillRect(0,0,W,H);
 for(let i=0;i<40;i++){const a=t/3000+i;ctx.fillStyle=`hsla(${(i*67)%360},70%,60%,.10)`;ctx.beginPath();ctx.arc((i%10)*W/10+Math.sin(a*2)*30,H*.3+Math.sin(a)*60+((i/10)|0)*H/5,4,0,TAU);ctx.fill();}}
/* ---------- online (PeerJS): lobi, bot ekleme, 2-10 kişilik odalar ---------- */
const CODE='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function mkCode(){let s='';for(let i=0;i<5;i++)s+=CODE[Math.random()*CODE.length|0];return s;}
let cfgCap=8;try{const c=+localStorage.getItem('arena_cap');if(c>=2&&c<=10)cfgCap=c;}catch(e){}
const myName=()=>{try{return (localStorage.getItem('arena_name')||window.__arenaName||'Oyuncu').slice(0,16);}catch(e){return window.__arenaName||'Oyuncu';}};
const botMax=()=>cfgBR?Math.max(0,100-humans()):Math.max(0,20-humans());
const humans=()=>net?1+Object.keys(net.players||{}).length:1;
const modeName=()=>cfgBR?'BATTLE ROYALE':cfgTeams?'TAKIM 4\'LÜ':'IO ARENA';
function lobbyState(){return{code:net.code,cap:cfgCap,mode:cfgBR?2:cfgTeams?1:0,time:cfgTime,bots:Math.min(cfgBots,botMax()),zone:cfgZoneSpd,
 players:[{id:net.peer.id,n:myName(),host:1,t:net.myTeam},...Object.entries(net.players).map(([id,p])=>({id,n:p.name||'Oyuncu',t:p.team}))]};}
function lobbySync(){if(!net||!net.isHost)return;const st=lobbyState();renderLobby(st);for(const c of Object.values(net.conns))try{c.send({t:'lobby',st});}catch(e){}}
function shareURL(code){return location.origin+location.pathname+'?oda='+code;}
function renderLobby(st){if(G&&!G.over)return;const H=net&&net.isHost,me=net&&net.peer?net.peer.id:'';const hu=st.players.length;net.last=st;
 const tot=hu+st.bots,row=(lab,html)=>`<div class="setrow"><span>${lab}</span>${html}</div>`,btn=(on,attr,txt)=>`<button class="setb ${on?'on':''}" ${attr} ${H?'':'disabled'}>${txt}</button>`;
 ui.innerHTML=`<div class="panel lobby"><h1>ONLİNE <em>LOBİ</em></h1><p class="dim" style="margin:0 0 4px">${modeName()} · kodu ya da linki arkadaşlarına gönder</p>
 <div class="lcode"><b>${esc(st.code)}</b><button class="setb" id="lCopy">📋 KODU KOPYALA</button><button class="setb" id="lLink">🔗 DAVET LİNKİ</button></div>
 <div class="lplayers"><div class="lph"><span>OYUNCULAR</span><b>${hu} / ${st.cap}</b></div>
  ${st.players.map(p=>`<div class="lp ${p.id===me?'me':''}"><span class="lpn">${p.host?'👑 ':''}${esc(p.n)}${p.id===me?' (sen)':''}</span>${st.mode===1&&p.t>=0&&TEAMS[p.t]?`<i style="color:${TEAMS[p.t].c}">${TEAMS[p.t].n}</i>`:''}${H&&!p.host?`<button class="lkick" data-k="${esc(p.id)}" title="Odadan at">✕</button>`:''}</div>`).join('')}
  ${Array.from({length:Math.max(0,st.cap-hu)},()=>'<div class="lp empty">boş yer — kodu arkadaşına gönder</div>').join('')}
  <div class="lp bots">🤖 ${st.bots} bot  ·  toplam ${tot} kişi</div></div>
 <div class="setgrp">
  ${row('MOD',btn(st.mode===0,'data-lm="0"','IO ARENA')+btn(st.mode===1,'data-lm="1"','TAKIM 4\'LÜ')+btn(st.mode===2,'data-lm="2"','BATTLE ROYALE'))}
  ${row('ODA',[2,4,6,8,10].map(n=>btn(st.cap===n,`data-lc="${n}"`,n+' KİŞİ')).join(''))}
  ${row('BOT',(H?`<button class="setb" data-lb="-10">−10</button><button class="setb" data-lb="-1">−1</button>`:'')+`<b class="lbn">${st.bots}</b>`+(H?`<button class="setb" data-lb="1">+1</button><button class="setb" data-lb="10">+10</button><button class="setb" data-lb="max">MAX</button>`:''))}
  ${st.mode!==2&&st.mode!==1?row('SÜRE',[60,180,300,480,600].map(t=>btn(st.time===t,`data-lt="${t}"`,t/60+' DK')).join('')):''}
  ${st.mode===2?row('ALAN',['YAVAŞ','NORMAL','HIZLI'].map((l,i)=>btn(st.zone===i,`data-lz="${i}"`,l)).join('')):''}
  ${st.mode===1&&!H?row('TAKIMIN',`<button class="setb ${joinTeam===-1?'on':''}" data-jt2="-1">OTO</button>`+TEAMS.map((t,i)=>`<button class="setb ${joinTeam===i?'on':''}" data-jt2="${i}">${t.n}</button>`).join('')):''}
  ${st.mode===1&&H?row('TAKIMIN',`<button class="setb ${net.myTeam===-1?'on':''}" data-tt="-1">OTO</button>`+TEAMS.map((t,i)=>`<button class="setb ${net.myTeam===i?'on':''}" data-tt="${i}">${t.n}</button>`).join('')):''}
 </div>
 <div class="modes">${H?`<button class="big" id="mStart">▶ MAÇI BAŞLAT (${tot} KİŞİ)</button>`:'<p class="dim" style="margin:6px 0">Oda kurucusunun maçı başlatmasını bekliyorsun…</p>'}<button class="big ghost" id="mLeave">${H?'ODAYI KAPAT':'ODADAN ÇIK'}</button></div></div>`;
 const cp=t=>{try{navigator.clipboard.writeText(t);toast('Kopyalandı!');}catch(e){toast(t);}};
 $('#lCopy').onclick=()=>{sfx('click');cp(st.code);};$('#lLink').onclick=()=>{sfx('click');cp(shareURL(st.code));};
 $('#mLeave').onclick=()=>{sfx('click');leaveNet();};
 if(!H){$$('[data-jt2]').forEach(b=>b.onclick=()=>{joinTeam=+b.dataset.jt2;sfx('click');try{net.hostConn.send({t:'team',team:joinTeam});}catch(e){}});return;}
 $('#mStart').onclick=startOnline;
 $$('.lkick').forEach(b=>b.onclick=()=>{const id=b.dataset.k,c=net.conns[id];sfx('click');try{c&&c.send({t:'kick'});}catch(e){}setTimeout(()=>{try{c&&c.close();}catch(e){}},200);delete net.players[id];delete net.conns[id];lobbySync();});
 $$('.setb').forEach(el=>{const d=el.dataset;if(d.lm!==undefined)el.onclick=()=>{const m=+d.lm;cfgTeams=m===1?1:0;cfgBR=m===2?1:0;if(cfgBR&&cfgBots<=19)cfgBots=Math.max(cfgBots,30);cfgBots=Math.min(cfgBots,botMax());sfx('click');lobbySync();};
  if(d.lc!==undefined)el.onclick=()=>{const n=+d.lc;if(n<humans()){toast('Odada '+humans()+' kişi var');return;}cfgCap=n;try{localStorage.setItem('arena_cap',n);}catch(e){}sfx('click');lobbySync();};
  if(d.lb!==undefined)el.onclick=()=>{cfgBots=d.lb==='max'?botMax():clamp(cfgBots+(+d.lb),0,botMax());sfx('click');lobbySync();};
  if(d.lt!==undefined)el.onclick=()=>{cfgTime=+d.lt;sfx('click');lobbySync();};
  if(d.lz!==undefined)el.onclick=()=>{cfgZoneSpd=+d.lz;sfx('click');lobbySync();};
  if(d.tt!==undefined)el.onclick=()=>{net.myTeam=+d.tt;sfx('click');lobbySync();};});}
function leaveNet(msg){try{if(net&&net.isHost)for(const c of Object.values(net.conns))try{c.send({t:'closed'});}catch(e){}}catch(e){}
 try{net&&net.peer&&net.peer.destroy();}catch(e){}net=null;host=false;myId='me';menuMode='main';buildMenu();if(msg)toast(msg);}
function createRoom(){try{const code=mkCode();net={peer:new Peer('mtarena-'+code),code,isHost:true,players:{},conns:{},myTeam:-1};
 ui.innerHTML=`<div class="panel"><h1>ODA KURULUYOR…</h1><p class="dim">Bir saniye</p></div>`;
 net.peer.on('error',e=>{if(e&&e.type==='unavailable-id'){try{net.peer.destroy();}catch(x){}net=null;createRoom();return;}toast('Bağlantı sorunu: '+(e&&e.type||'?'));});
 net.peer.on('open',()=>{lobbySync();
  net.peer.on('connection',c=>{c.on('open',()=>{if(!net)return;
   c.on('data',d=>{if(!net)return;if(!net.conns[c.peer]){if(d.t!=='hi')return;const why=G&&!G.over?'Maç başladı, biraz sonra tekrar dene':humans()>=cfgCap?'Oda dolu ('+cfgCap+' kişi)':'';if(why){try{c.send({t:'full',why});}catch(e){}setTimeout(()=>{try{c.close();}catch(e){}},400);return;}net.conns[c.peer]=c;}onData(c.peer,d);});c.on('close',()=>{if(net){delete net.conns[c.peer];const pl=net.players[c.peer];delete net.players[c.peer];if(G&&!G.over){const p=G.players.find(q=>q.id===c.peer);if(p){p.bot=true;p.remote=false;p.name=(p.name||'Oyuncu')+' (bot)';}chatPush('📴',(pl&&pl.name||'Bir oyuncu')+' ayrıldı — yerine bot geçti');}else lobbySync();}});});});});}
 catch(e){toast('Online sistem yüklenemedi');}}
function joinRoom(codeIn){const code=(codeIn||($('#jmCode')||{}).value||'').trim().toUpperCase();if(!code||code.length<4){toast('Oda kodunu yaz');return;}
 const ni=$('#jmName');if(ni&&ni.value.trim()){try{localStorage.setItem('arena_name',ni.value.trim().slice(0,16));}catch(e){}}
 try{net={peer:new Peer(),code,isHost:false,players:{},conns:{}};
 ui.innerHTML=`<div class="panel"><h1>BAĞLANIYOR…</h1><p class="dim">Oda kodu: <b style="color:#FFD34D">${esc(code)}</b></p><button class="big ghost" id="mLeave">VAZGEÇ</button></div>`;$('#mLeave').onclick=()=>leaveNet();
 const tmo=setTimeout(()=>{if(net&&!net.last&&!(G&&!G.over))leaveNet('Oda bulunamadı. Kodu kontrol et.');},12000);
 net.peer.on('error',e=>{if(e&&e.type==='peer-unavailable'){clearTimeout(tmo);leaveNet('Bu kodla açık oda yok.');}});
 net.peer.on('open',()=>{const c=net.peer.connect('mtarena-'+code,{reliable:true});net.hostConn=c;
  c.on('open',()=>{c.send({t:'hi',name:myName(),team:joinTeam});c.on('data',d=>onData(c.peer,d));});
  c.on('close',()=>{if(net&&!net.isHost){if(G&&!G.over){chatPush('📴','Oda kurucusuyla bağlantı koptu');toast('Bağlantı koptu');}else leaveNet('Oda kapandı');}});});}catch(e){toast('Bağlantı hatası');}}
function onData(pid,d){if(!net)return;
 if(d.t==='hi'&&net.isHost){net.players[pid]={name:String(d.name||'Oyuncu').slice(0,16),team:d.team};cfgBots=Math.min(cfgBots,botMax());lobbySync();chatPush('🎮',net.players[pid].name+' lobiye girdi');sfx('chat');}
 if(d.t==='team'&&net.isHost&&net.players[pid]){net.players[pid].team=d.team;lobbySync();}
 if(d.t==='lobby'&&!net.isHost){renderLobby(d.st);}
 if(d.t==='full'){leaveNet(d.why||'Oda dolu');return;}
 if(d.t==='kick'){leaveNet('Oda kurucusu seni çıkardı');return;}
 if(d.t==='closed'){leaveNet('Oda kurucusu odayı kapattı');return;}
 if(d.t==='in'){net.in=net.in||{};net.in[pid]=d;}
 if(d.t==='chat'){if(net.isHost){const nm=(net.players[pid]&&net.players[pid].name)||'Oyuncu';for(const [cid,c] of Object.entries(net.conns))if(cid!==pid)try{c.send({t:'chat',n:nm,txt:d.txt});}catch(e){}chatRemote(nm,d.txt);}else chatRemote(d.n||'?',d.txt);}
 if(d.t==='snap'&&!net.isHost)applySnap(d);
 if(d.t==='start'&&!net.isHost){host=false;myId=net.peer.id;net.cfg=d.cfg||{};newGame('online',{time:net.cfg.time,bots:0,seed:net.cfg.seed,teams:net.cfg.teams,br:net.cfg.br,zoneSpd:net.cfg.zoneSpd,storm:net.cfg.storm,world:net.cfg.world});G.net=net;{const m0=me();if(m0)m0.name=myName();}ui.innerHTML='';$('#hud').hidden=false;$('#atkBtn').style.display='block';if(!started)startLoop();}
 if(d.t==='end')endGame();
 if(d.t==='tolobby'&&!net.isHost)backToLobby(false);}
function startOnline(){if(!net)return;host=true;myId=net.peer.id;cfgBots=Math.min(cfgBots,botMax());
 net.cfg={time:cfgTime,bots:cfgBots,seed:ri(0,1e9),teams:cfgTeams,br:cfgBR,zoneSpd:cfgZoneSpd,storm:cfgStorm===-1?undefined:cfgStorm===1?1:0};
 newGame('online',{time:net.cfg.time,bots:0,np:humans()+cfgBots,seed:net.cfg.seed,teams:net.cfg.teams,br:net.cfg.br,zoneSpd:net.cfg.zoneSpd,storm:net.cfg.storm});G.net=net;net.cfg.world=WORLD;
 const meP0=G.players.find(p=>p.id===myId);if(meP0){meP0.name=myName();if(net.myTeam>=0&&net.myTeam<4)meP0.team=net.myTeam;}
 for(const [pid,pl] of Object.entries(net.players||{})){const sp3=spawnPt(G.si++),p=mkPlayer(pid,pl.name||'Oyuncu','aci',sp3.x,sp3.y,false);p.remote=true;if(pl.team>=0&&pl.team<4)p.team=pl.team;initQuests(p);G.players.push(p);}
 for(let i=0;i<cfgBots;i++){const sp4=spawnPt(G.si++),b=mkPlayer('bot'+i,'Bot '+(i+1),'aci',sp4.x,sp4.y,true);initQuests(b);G.players.push(b);}
 if(G.teams)assignTeams();
 const T1=Object.keys(HEROES).filter(id=>HEROES[id].tier===1||HEROES[id].tier===2);
 G.players.forEach((p,i)=>{p.seat=i;if(G.br){p.plane=true;p.dive=0;if(p.id!==myId){const id=T1[ri(0,T1.length-1)],h=HEROES[id];p.hero=id;p.em=h.em;p.col=h.c;p.hist=[id];recalc(p);p.hp=p.maxHp;}}});
 for(const c of Object.values(net.conns))try{c.send({t:'start',cfg:net.cfg});}catch(e){}
 ui.innerHTML='';$('#hud').hidden=false;$('#atkBtn').style.display='block';last=performance.now();if(!started)startLoop();}
function netTick(dt){if(!net||!net.isHost||!G)return;snapT+=dt;if(snapT<0.1)return;snapT=0;const many=G.players.length>40;
 const ps=G.players.map(p=>({id:p.id,n:p.name,h:p.hero,x:Math.round(p.x),y:Math.round(p.y),hp:Math.round(p.hp),mhp:p.maxHp,l:p.lvl,xp:Math.round(p.xp),xn:p.xpN,k:p.kills,s:p.score,a:p.alive?1:0,t:p.team,f:Math.round((p.face||0)*20)/20,dv:Math.round(p.dive||0),wp:p.weapon||'',pn:p.plane?1:0,sh:Math.round(p.sh||0)}));
 const ors=G.ores.map(o=>Math.round(o.hp));const orbs=G.orbs.slice(0,60).map(o=>({x:Math.round(o.x),y:Math.round(o.y),v:o.v}));
 const bs=G.bases?G.bases.map(b=>Math.round(b.hp)):null;const bw=G.bases?G.bases.map(b=>(b.warn||0)>0?1:0):null;const dh=G.houses?G.houses.map(h=>h.doorOpen?1:0):null;const plp=planePos();
 const fl=(G.falling||[]).map(f=>({x:Math.round(f.x),y:Math.round(f.y),t:+f.t.toFixed(1),w:f.weapon,b:f.big?1:0}));
 const dc=G.chests.filter(c=>c.dynamic).map(c=>({x:Math.round(c.x),y:Math.round(c.y),r:c.r,w:c.weapon,hp:Math.round(c.hp),o:c.opened?1:0}));
 const so=[];G.chests.forEach((c,i)=>{if(!c.dynamic&&c.opened)so.push(i);});
 const wo=(G.worbs||[]).slice(0,90).map(w=>[Math.round(w.x),Math.round(w.y),w.weapon||'',w.kind||'']);
 const nd=G.nodes&&G.nodes.length?G.nodes.map(n=>Math.round(n.hp)):null;const z=G.zone?[Math.round(G.zone.x),Math.round(G.zone.y),Math.round(G.zone.r),Math.round(G.zone.nx),Math.round(G.zone.ny),Math.round(G.zone.nr),+(G.zone.warn||0).toFixed(1),G.zone.mv?1:0,G.zone.ph]:null;
 for(const [cid,c] of Object.entries(net.conns)){const bl=G.bolts.filter(b=>b.from!==cid).slice(0,many?120:200).map(b=>[Math.round(b.x),Math.round(b.y),Math.round(b.vx),Math.round(b.vy),b.c||'#FFD34D',b.r||7,+(((b.life||.9)-b.t)).toFixed(2)]);
  try{c.send({t:'snap',ps,ors,orbs,bs,bw,dh,tm:Math.floor(G.time),pl:plp?[Math.round(plp.x),Math.round(plp.y),+plp.a.toFixed(2)]:null,fl,dc,nd,so,wo,bl,z});}catch(e){}}}
function applySnap(d){if(!G)return;const seen={};for(const s of d.ps){seen[s.id]=1;let p=G.players.find(q=>q.id===s.id);if(!p){p=mkPlayer(s.id,s.n||'Oyuncu',s.h||'aci',s.x,s.y,false);p.remote=true;G.players.push(p);}
 if(s.h&&s.h!==p.hero&&HEROES[s.h]){const h=HEROES[s.h];p.hero=s.h;p.em=h.em;p.col=h.c;}if(s.n)p.name=s.n;
 if(p.id===myId){p.hp=s.hp;p.maxHp=s.mhp;p.lvl=s.l;p.kills=s.k;p.score=s.s;p.alive=!!s.a;if(s.sh!==undefined)p.sh=s.sh;if(s.t!==undefined)p.team=s.t;if(s.xp!==undefined)p.xp=s.xp;if(s.xn)p.xpN=s.xn;if(s.wp!==undefined&&s.wp!==p.weapon)p.weapon=s.wp;if(s.pn!==undefined&&!s.pn&&p.plane){p.plane=false;}
  if(Math.hypot((p.x||0)-s.x,(p.y||0)-s.y)>260){p.x=s.x;p.y=s.y;}continue;}
 p.tx=s.x;p.ty=s.y;p.thp=s.hp;p.maxHp=s.mhp;p.lvl=s.l;p.kills=s.k;p.score=s.s;p.alive=!!s.a;if(s.sh!==undefined)p.sh=s.sh;if(s.t!==undefined)p.team=s.t;if(s.f!==undefined)p.face=s.f;if(s.wp!==undefined)p.weapon=s.wp;if(s.dv!==undefined)p.dive=s.dv;if(s.pn!==undefined)p.plane=!!s.pn;}
 if(d.ors)G.ores.forEach((o,i)=>{if(d.ors[i]!==undefined){o.hp=d.ors[i];if(o.hp<=0&&o.respawn===undefined)o.respawn=9999;}});
 if(d.bs&&G.bases)d.bs.forEach((h,i)=>{if(G.bases[i])G.bases[i].hp=h;});
 if(d.bw&&G.bases)d.bw.forEach((w,i)=>{if(G.bases[i])G.bases[i].warn=w?3:0;});
 if(d.dh&&G.houses)d.dh.forEach((v,i)=>{if(G.houses[i])G.houses[i].doorOpen=!!v;});
 if(d.orbs)G.orbs=d.orbs.map(o=>({x:o.x,y:o.y,v:o.v}));if(d.pl!==undefined)G.plPos=d.pl?{x:d.pl[0],y:d.pl[1],a:d.pl[2]}:null;
 if(d.fl)G.falling=d.fl.map(f=>({x:f.x,y:f.y,t:f.t,weapon:f.w,big:!!f.b}));
 if(d.dc){G.chests=G.chests.filter(c=>!c.dynamic);for(const c of d.dc)G.chests.push({x:c.x,y:c.y,r:c.r||24,hp:c.hp,maxHp:c.hp,weapon:c.w,opened:!!c.o,dynamic:true,big:c.r>26});}
 if(d.so){const op={};for(const i of d.so)op[i]=1;G.chests.forEach((c,i)=>{if(!c.dynamic)c.opened=!!op[i];});}
 if(d.wo)G.worbs=d.wo.map(w=>({x:w[0],y:w[1],t:1,weapon:w[2]||undefined,kind:w[3]||undefined}));
 if(d.bl){const mine=G.bolts.filter(b=>b.from===myId);G.bolts=mine.concat(d.bl.map(b=>({x:b[0],y:b[1],vx:b[2],vy:b[3],c:b[4],r:b[5],t:0,life:Math.max(.05,b[6]),from:'h',hit:{},vis:1})));}
 if(d.z&&G.zone){const z=G.zone;[z.x,z.y,z.r,z.nx,z.ny,z.nr,z.warn,z.mv,z.ph]=[d.z[0],d.z[1],d.z[2],d.z[3],d.z[4],d.z[5],d.z[6],d.z[7],d.z[8]];}
 if(d.nd&&G.nodes)G.nodes.forEach((n,i)=>{if(d.nd[i]!==undefined)n.hp=d.nd[i];});
 if(d.tm!==undefined)G.time=d.tm;}
function endFromNet(){}
function backToLobby(send){G=null;['#hud','#lvlBox','#board','#chatIn','#quests'].forEach(s=>{const e=$(s);if(e)e.hidden=true;});$('#atkBtn').style.display='none';document.title='MARVEL.IO — Lobi';
 if(!net)return buildMenu();if(net.isHost){if(send)for(const c of Object.values(net.conns))try{c.send({t:'tolobby'});}catch(e){}lobbySync();}else if(net.last)renderLobby(net.last);else ui.innerHTML='<div class="panel"><h1>LOBİ</h1><p class="dim">Oda kurucusu bekleniyor…</p></div>';}

/* ---------- başlat ---------- */
let started=false,sendT=0;
function startLoop(){started=true;try{sfxPreload();musicStart();}catch(e){}last=performance.now();requestAnimationFrame(loop);}
(function boot(){
 document.title='MARVEL.IO — Marvel Türkiye';
 addEventListener('pointerdown',sfxPreload,{once:true});addEventListener('keydown',sfxPreload,{once:true});
 try{const u=JSON.parse(localStorage.getItem('mt_user')||'null');if(u&&(u.display||u.username))window.__arenaName=u.display||u.username;}catch(e){}
 {const mb=document.getElementById('muteBtn');if(mb){const uu=()=>{mb.textContent=__muted()?'\u{1F507}':'\u{1F50A}';mb.title=__muted()?'Sesi aç':'Sesi kapat';};uu();mb.onclick=()=>{try{localStorage.setItem('arena_mute',__muted()?'0':'1');}catch(e){}uu();if(__muted())musicStop();else{sfx('click');if(G)musicStart();}};}}
 try{const q=new URLSearchParams(location.search).get('oda');if(q&&/^[A-Z0-9]{4,6}$/i.test(q)){window.__joinCode=q.toUpperCase();menuMode='join';}}catch(e){}
 buildMenu();})();
