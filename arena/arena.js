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
 {id:'abcd',em:'🌀',n:'Süper Güç -%12',d:'Q yeteneği daha sık dolar',br:'u'},
];
/* Marvel silahları — sandıklardan düşer, maç boyu senin */
const WEAPONS={
 mjolnir:{em:'🔨',n:'MJOLNİR',d:'Dev çekiç darbeler',c:'#ffd34d',dmg:2.1,spd:.5,r:10,pierce:1,cd:.85,knock:1,t:4},
 vibra:{em:'🛡️',n:'VİBRANYUM',d:'Delici seri atış',c:'#9adcff',pierce:3,cd:.75,dmg:.85,t:3},
 web:{em:'🕸️',n:'ÖRÜMCEK AĞI',d:'3lü hızlı atış',c:'#e8ecff',multi:3,dmg:.4,cd:.55,spd:1.25,t:2},
 reactor:{em:'⚡',n:'ARK REAKTÖR',d:'Çılgın seri ateş',c:'#ff9a3d',cd:.45,dmg:.6,t:5},
 ice:{em:'❄️',n:'BUZ İKSİRİ',d:'Yavaşlatan atışlar',c:'#8fd8ff',slow:1,slowDur:1.8,cd:.8,dmg:.8,t:3},
 storm:{em:'🌩️',n:'ŞİMŞEK',d:'Zincirleme yıldırım',c:'#c9a7ff',chain:1,cd:.8,dmg:.7,t:5},
 /* PUBG tarzi atesli silahlar — nadirlik kademesi t: 1 beyaz 2 yesil 3 mavi 4 mor 5 altin */
 pan:{em:'🍳',n:'TAVA',d:'Yakın dövüş silahı',c:'#c8cfdc',dmg:1.15,cd:.75,knock:2,life:.14,t:1,cls:'mel'},
 pistol:{em:'🔫',n:'TABANCA',d:'Hafif ikincil silah',c:'#c8cfdc',dmg:.7,spd:1.1,cd:.42,pierce:0,mag:15,t:1,cls:'sec'},
 smg:{em:'💥',n:'SMG',d:'Hızlı yakın dövüş',c:'#c8cfdc',dmg:.55,spd:1.4,cd:.34,pierce:0,mag:40,t:1,cls:'sec'},
 shotgun:{em:'🧨',n:'POMPALI',d:'Yakında 6 saçma',c:'#7dd87d',dmg:1.5,spd:.95,cd:.95,multi:6,spread:.4,mag:6,r:-2,t:2,cls:'pri'},
 ar:{em:'🔫',n:'TÜFEK',d:'Dengeli tam otomatik',c:'#7dd87d',dmg:.9,spd:1,cd:.48,pierce:1,mag:30,t:2,cls:'pri'},
 lmg:{em:'🔥',n:'MİNGUN',d:'Ağır seri ateş',c:'#4da3ff',dmg:.7,spd:.85,cd:.4,pierce:1,mag:80,r:2,t:3,cls:'pri'},
 sniper:{em:'🎯',n:'KESKİN NİŞANCI',d:'Çok uzun menzil',c:'#b46bff',dmg:3.4,spd:.75,cd:1.5,pierce:5,life:2,mag:5,r:3,t:4,cls:'pri'},
};
const WTIERC=['#c8cfdc','#c8cfdc','#7dd87d','#4da3ff','#b46bff','#ffd34d'];
const wTier=w=>(w&&w.t)||1;
function pickWeapon(R,minT,maxT){R=R||Math.random;minT=minT||1;maxT=maxT||5;const pool=Object.keys(WEAPONS).filter(k=>{const t=wTier(WEAPONS[k]);return t>=minT&&t<=maxT;});if(!pool.length)return'pan';
 const wt={1:42,2:28,3:16,4:9,5:5},cand=pool.map(k=>[k,wt[wTier(WEAPONS[k])]||10]),tot=cand.reduce((a,c)=>a+c[1],0);let r=R()*tot;for(const[k,w]of cand){r-=w;if(r<=0)return k;}return cand[cand.length-1][0];}
/* PUBG loot — zırh, kask, eklenti, sarf, cephane */
const PG_GEAR={h:[null,{n:'KASK I',em:'🪖',c:'#c8cfdc',red:.06},{n:'KASK II',em:'🪖',c:'#4da3ff',red:.12},{n:'KASK III',em:'🪖',c:'#b46bff',red:.18}],
 v:[null,{n:'YELEK I',em:'🦺',c:'#c8cfdc',red:.12},{n:'YELEK II',em:'🦺',c:'#4da3ff',red:.22},{n:'YELEK III',em:'🦺',c:'#b46bff',red:.32}]};
const PG_ATT={scope:{em:'🔭',n:'2X DÜRBÜN',d:'+menzil & zoom'},grip:{em:'🎯',n:'TUTAMAK',d:'-%8 ateş süresi'},mag:{em:'📎',n:'GENİŞ ŞARJÖR',d:'+%50 şarjör'},stock:{em:'🪵',n:'KABZA',d:'+%6 hareket hızı'}};
const PG_MED={bandage:{em:'🩹',n:'BANDAJ',d:'+40 can (8sn)'},medkit:{em:'💉',n:'AĞRI KESİCİ',d:'+%60 can anında'},drink:{em:'🥤',n:'İÇECEK',d:'+%25 hız 20sn'},pain:{em:'💊',n:'AĞRI KESİCİ',d:'+%15 can + hız'}};
function pubgLoot(big){const out=[],R=Math.random;
 const wpick=(a,b)=>{const pool=[];for(const k in WEAPONS){const w2=WEAPONS[k];if(w2.cls&&w2.t>=a&&w2.t<=b)pool.push([k,w2.cls==='sec'?3:1]);}let tw=pool.reduce((s,x)=>s+x[1],0),r=R()*tw;for(const[k,p]of pool){r-=p;if(r<=0)return k;}return pool.length?pool[0][0]:'pistol';};
 const nW=big?2:(R()<.75?1:2);
 for(let i=0;i<nW;i++)out.push({k:'w',w:wpick(big?2:1,big?4:3)});
 const pool=[];for(let l=1;l<=3;l++){pool.push({k:'h',v:l,wt:(big?6:14)/(l*l)});pool.push({k:'v',v:l,wt:(big?8:16)/(l*l)});}
 for(const ak in PG_ATT)pool.push({k:'att',a:ak,wt:big?9:5});
 for(const mk in PG_MED)pool.push({k:'med',m:mk,wt:big?7:6});
 pool.push({k:'ammo',wt:big?10:7});
 let tw=pool.reduce((s,x)=>s+x.wt,0),cnt=big?3:(1+((R()*3)|0));
 for(let i=0;i<cnt;i++){let r=R()*tw,it=pool[pool.length-1];for(const x of pool){r-=x.wt;if(r<=0){it=x;break;}}
  if(it.k==='h'||it.k==='v')out.push({k:it.k,v:it.v});else if(it.k==='ammo')out.push({k:'ammo'});else if(it.k==='att')out.push({k:'att',a:it.a});else out.push({k:'med',m:it.m});}
 if(big){out.push({k:'med',m:'medkit'},{k:'att',a:'scope'},{k:'w',w:'sniper'});}
 return out;}
function lootCol(l){if(l.k==='w')return WTIERC[(WEAPONS[l.w]||{}).t||1]||'#ffd34d';if(l.k==='h'||l.k==='v')return PG_GEAR[l.k][l.v].c;if(l.k==='att')return'#7dd3ff';if(l.k==='med')return'#7CFC9A';return'#ffd34d';}
function lootIcon(l){if(l.k==='w')return WEAPONS[l.w].em;if(l.k==='h'||l.k==='v')return PG_GEAR[l.k][l.v].em;if(l.k==='att')return PG_ATT[l.a].em;if(l.k==='med')return PG_MED[l.m].em;return'📦';}
function openChestNow(c,byId){if(!c||c.opened||!G)return;c.opened=true;c.hp=0;{const op=G.players.find(q=>q.id===byId);if(op)op.chestN=(op.chestN||0)+1;}
 if(G.pubg){for(const it of pubgLoot(c.big)){G.loot.push({x:c.x+rnd(-46,46),y:c.y+rnd(-46,46),t:rnd(0,1),...it});}}
 else{G.worbs.push({x:c.x,y:c.y-16,t:0,weapon:c.weapon});
  const lootKinds=c.big?['med','sh','en','w2','w2']:['med','sh','en'];
  for(const lk of lootKinds){if(lk==='w2'){let w2;do{w2=pickWeapon(Math.random,2,5);}while(w2===c.weapon);G.worbs.push({x:c.x+rnd(-26,26),y:c.y+rnd(-26,26),t:.4,weapon:w2});}else G.worbs.push({x:c.x+rnd(-26,26),y:c.y+rnd(-26,26),t:.4,kind:lk});}
  for(let i=0;i<5;i++)G.orbs.push({x:c.x+rnd(-24,24),y:c.y+rnd(-24,24),v:9});}
 floats.push({x:c.x,y:c.y-40,t:c.big?'📦 LOOT TAMAMLANDI!':'🎁 SANDIK AÇILDI!',c:'#ffd34d',l:1.5});burst(c.x,c.y,'#ffd34d',c.big?40:26);{const mq=me();if(mq&&Math.hypot(mq.x-c.x,mq.y-c.y)<600){sfx('chest');sfx('loot');if(c.big)play3E(SEV3.chestOpen);}}}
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
 if(G.pubg&&p.gear){const gh=p.gear.h?PG_GEAR.h[p.gear.h]:null,gv=p.gear.v?PG_GEAR.v[p.gear.v]:null;
  if(gv){ctx.save();ctx.translate(p.x,p.y);ctx.beginPath();ctx.ellipse(0,0,prr*1.06,prr*.88,0,0,TAU);ctx.fillStyle=gv.c;ctx.globalAlpha=.38;ctx.fill();ctx.globalAlpha=.95;ctx.lineWidth=prr*.42;ctx.strokeStyle=gv.c;ctx.stroke();ctx.globalAlpha=1;ctx.lineWidth=3;ctx.strokeStyle=INK;ctx.beginPath();ctx.ellipse(0,0,prr*1.06,prr*.88,0,0,TAU);ctx.stroke();ctx.restore();}
  if(gh){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(f);ctx.beginPath();ctx.ellipse(prr*.14,0,prr*.8,prr*.7,0,0,TAU);ctx.fillStyle=gh.c;ctx.globalAlpha=.9;ctx.fill();ctx.globalAlpha=1;ctx.lineWidth=3;ctx.strokeStyle=INK;ctx.stroke();ctx.restore();}}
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
function drawTrees(){if(!G.decor)return;const mp=me();for(const d of G.decor){if(d.k!=='tree'||!inView(d.x,d.y,d.r*1.3))continue;const near=mp&&Math.hypot(mp.x-d.x,mp.y-d.y)<d.r*1.25;ctx.globalAlpha=near?.38:1;const sw=Math.sin(performance.now()/900+d.x*.013)*2.6;
 ctx.beginPath();ctx.arc(d.x+6,d.y+8,d.r*1.15,0,TAU);ctx.fillStyle='rgba(0,0,0,.25)';ctx.fill();
 ctx.beginPath();for(let k=0;k<9;k++){const a=k/9*TAU,rr=d.r*(k%2?1.02:1.18);ctx.lineTo(d.x+sw+Math.cos(a)*rr,d.y+Math.sin(a)*rr);}ctx.closePath();ctx.fillStyle='#2f9a42';ctx.fill();ctx.lineWidth=5;ctx.strokeStyle=INK;ctx.stroke();
 ctx.beginPath();ctx.arc(d.x+sw*1.4-d.r*.3,d.y-d.r*.3,d.r*.45,0,TAU);ctx.fillStyle='#5fc46a';ctx.fill();ctx.globalAlpha=1;}}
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
function resize(){DPR=Math.min(devicePixelRatio||1,(typeof LOWFX!=='undefined'&&LOWFX)?(window.__veryLow||GFX==='low'?1:1.5):2);W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR;cv.style.width=W+'px';cv.style.height=H+'px';ctx.setTransform(DPR,0,0,DPR,0,0);;ZM=clamp(Math.min(W,H)/600,.8,1.45);ZM0=ZM;VW=W/ZM;VH=H/ZM;}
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
function AC(){if(!__ac){try{__ac=new (window.AudioContext||window.webkitAudioContext)();__master=__ac.createGain();__master.gain.value=.9;try{__master.gain.value=.9*(+(localStorage.getItem('arena_vol')??100))/100;}catch(e){}
  const comp=__ac.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=5;__master.connect(comp);comp.connect(__ac.destination);}catch(e){}}
 if(__ac&&__ac.state==='suspended')__ac.resume();return __ac;}
const __dec=(a,buf)=>new Promise((res,rej)=>{const p=a.decodeAudioData(buf,res,rej);if(p&&p.then)p.then(res,rej);});
function sfxPreload(){const a=AC();try{sfx2Preload();sfx3Preload();}catch(e){}if(!a||__sprL)return;__sprL=fetch('../audio/sfx.mp3').then(r=>r.arrayBuffer()).then(b=>__dec(a,b)).then(b=>{__spr=b;}).catch(()=>{});}
const __last={};let __voices=0;
function playSpr(name,vol,rate,maxD,pan){const a=AC();if(!a||__muted())return false;if(!__spr){sfxPreload();return false;}const m=SPR[name];if(!m)return false;
 if(__voices>14)return true;const now=a.currentTime,key=name+'|'+(rate||1);if(__last[key]&&now-__last[key]<.045)return true;__last[key]=now;
 const d=Math.min(m[1],maxD||m[1]),s=a.createBufferSource(),g=a.createGain();s.buffer=__spr;s.playbackRate.value=(rate||1)*(0.96+Math.random()*.08);
 g.gain.setValueAtTime(vol||.5,now);if(d<m[1])g.gain.setTargetAtTime(0,now+d*.65/(rate||1),d*.12);
 let out=g;if(pan&&a.createStereoPanner){const pn=a.createStereoPanner();pn.pan.value=clamp(pan,-1,1);g.connect(pn);out=pn;}
 s.connect(g);out.connect(__master);__voices++;s.onended=()=>{__voices--;};s.start(now,m[0],d+.05);s.stop(now+d/(rate||1)+.2);return true;}
/* yedek: dosya henüz yüklenmediyse kısa sentez */
function tone(f,d,type,v){const a=AC();if(!a)return;const t=a.currentTime,o=a.createOscillator(),g=a.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(v||.1,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(__master);o.start(t);o.stop(t+d+.03);}
function sfx(k,o){if(__muted())return;AC();if(__spr3&&SEV3[k]&&play3E(SEV3[k],(o&&o.v)||1,o&&o.pan))return;if(__spr2&&SEV2[k]&&play2E(SEV2[k],(o&&o.v)||1,o&&o.pan))return;const e=SEV[k];if(!e)return;if(!playSpr(e[0],e[1]*((o&&o.v)||1),e[2],e[3],o&&o.pan))tone(k==='hurt'?140:k==='lvl'?660:420,.08,'triangle',.06);}
function shotSfx(p,far){if(__muted())return;if(__spr3&&!p.weapon&&SHOT3[p.hero]){let v3=1,pn=0;const mp3=me();if(far&&mp3){const dd=Math.hypot(p.x-mp3.x,p.y-mp3.y);if(dd>900)return;v3=Math.max(0,1-dd/900)*.55;pn=(p.x-mp3.x)/700;}play3E(SHOT3[p.hero],v3,pn);return;}const e2=__spr2&&((p.weapon&&WSHOT2[p.weapon])||(!(p.weapon&&WSHOT[p.weapon])&&SHOT2[p.hero]));const e=(p.weapon&&WSHOT[p.weapon])||SHOT[p.hero]||SEV.hit;const mp=me();let v=1,pan=0;
 if(far&&mp){const d=Math.hypot(p.x-mp.x,p.y-mp.y);if(d>900)return;v=Math.max(0,1-d/900)*.55;pan=(p.x-mp.x)/700;}
 if(e2){play2E(e2,v,pan);return;}playSpr(e[0],e[1]*v,e[2],e[3],pan);}
/* savaş müziği (sitenin müziği), düşük seste */
function musicStart(){const a=AC();if(!a||__muted()||__musSrc||!musicOn())return;
 const go=()=>{if(__musSrc||!__mus||__muted())return;__musG=a.createGain();__musG.gain.value=0;__musG.gain.linearRampToValueAtTime(.16,a.currentTime+2);__musSrc=a.createBufferSource();__musSrc.buffer=__mus;__musSrc.loop=true;__musF=a.createBiquadFilter();__musF.type='lowpass';__musF.frequency.value=2400;__musSrc.connect(__musF);__musF.connect(__musG);__musG.connect(__master);__musSrc.start();};
 if(__mus)return go();if(!__musL)__musL=fetch('../audio/music.mp3').then(r=>r.arrayBuffer()).then(b=>__dec(a,b)).then(b=>{__mus=b;go();}).catch(()=>{});}
function musicStop(){if(__musSrc){try{const a=AC();__musG.gain.setTargetAtTime(0,a.currentTime,.4);const s=__musSrc;setTimeout(()=>{try{s.stop();}catch(e){}},1500);}catch(e){}__musSrc=null;}}

/* ---------- PROFESYONEL SES PAKETİ: Kenney.nl (CC0) — arena/arena-sfx.mp3 ---------- */
const SPR2={"footstep_concrete_000":[0.15,0.103],"footstep_concrete_001":[0.403,0.105],"footstep_concrete_002":[0.658,0.11],"footstep_grass_000":[0.918,0.775],"footstep_grass_001":[1.842,0.671],"footstep_grass_002":[2.663,0.69],"footstep_wood_000":[3.503,0.271],"footstep_wood_001":[3.924,0.249],"footstep_wood_002":[4.323,0.248],"impact_bell_heavy_001":[4.721,1.741],"impact_generic_light_000":[6.612,0.161],"impact_generic_light_002":[6.923,0.161],"impact_metal_light_001":[7.234,0.249],"impact_metal_light_003":[7.633,0.482],"impact_mining_001":[8.265,0.869],"impact_plank_medium_001":[9.285,0.779],"impact_plate_heavy_000":[10.214,0.489],"impact_plate_heavy_002":[10.852,0.494],"chop":[11.496,0.24],"cloth1":[11.887,0.661],"creak1":[12.698,0.661],"doorClose_1":[13.509,0.675],"doorOpen_1":[14.334,0.919],"drawKnife1":[15.403,0.4],"drawKnife2":[15.952,0.446],"dropLeather":[16.548,0.415],"handleCoins":[17.113,0.846],"handleCoins2":[18.109,0.338],"metalClick":[18.597,0.446],"door_close_000":[19.193,0.532],"door_open_000":[19.875,0.532],"explosion_crunch_000":[20.556,0.777],"explosion_crunch_002":[21.484,1.256],"explosion_crunch_004":[22.889,1.98],"force_field_000":[25.02,0.954],"force_field_002":[26.124,0.955],"impact_metal_002":[27.229,0.471],"laser_large_000":[27.85,0.677],"laser_large_001":[28.676,0.721],"laser_retro_000":[29.547,0.235],"laser_retro_002":[29.933,0.255],"laser_small_000":[30.338,0.236],"laser_small_001":[30.724,0.244],"laser_small_002":[31.119,0.344],"low_frequency_explosion_000":[31.613,2.0],"combo":[33.763,1.169],"fight":[35.082,0.931],"final_round":[36.162,1.692],"flawless_victory":[38.004,1.869],"game_over":[40.023,1.769],"multi_kill":[41.942,1.423],"prepare_yourself":[43.515,1.692],"sudden_death":[45.357,1.438],"winner":[46.945,1.423],"you_lose":[48.517,1.384],"you_win":[50.052,1.254]};
const FS=['footstep_concrete_000','footstep_concrete_001','footstep_concrete_002'],FG=['footstep_grass_000','footstep_grass_001','footstep_grass_002'],FW=['footstep_wood_000','footstep_wood_001','footstep_wood_002'];
/* olay → [[parçalar], ses, hız, en fazla süre] — yüklenmezse eski SEV'e düşer */
const SEV2={hitm:[['impact_metal_light_001'],.34,1.3,.18],hurt:[['impact_plate_heavy_000','impact_plate_heavy_002'],.5,1.05,.32],
 kill:[['explosion_crunch_000'],.55,1.05,.75],mine:[['impact_mining_001'],.42,1.1,.45],orb:[['handleCoins2'],.16,1.35,.22],
 pickup:[['drawKnife1','drawKnife2'],.6,1],heal:[['force_field_000'],.4,1.25,.7],shield:[['force_field_002'],.45,1,.8],over:[['laser_large_001'],.4,.75,.7],
 chest:[['creak1'],.5,1.1],loot:[['handleCoins'],.45,1],chestHit:[['chop'],.32,1.15,.2],drop:[['low_frequency_explosion_000'],.75,1],
 doorO:[['doorOpen_1'],.5,1.05],doorC:[['doorClose_1'],.5,1.05],jump:[['cloth1'],.55,.9],land:[['impact_plate_heavy_000'],.55,.8,.45],
 base:[['explosion_crunch_004'],.7,.9],zone:[['impact_bell_heavy_001'],.32,.9,1.4],dash:[['cloth1'],.38,1.6,.35],click:[['metalClick'],.26,1.5,.15],wswap:[['metalClick'],.4,1.1,.25]};
/* teknolojik / enerji kahramanları ve silahlar: gerçek lazer sesleri */
const SHOT2={im:[['laser_small_000','laser_small_001'],.28,1.1],sup:[['laser_large_000'],.26,1.35,.35],vis:[['laser_large_001'],.24,1.5,.3],sent:[['laser_large_000'],.24,1.1,.35],
 hyper:[['laser_large_001'],.24,1.2,.35],nova:[['laser_small_002'],.26,1.2],rocket:[['laser_retro_000','laser_retro_002'],.22,1.2],cable:[['laser_retro_000'],.28,.85],
 dead:[['laser_retro_002'],.26,.75,.22],cap:[['impact_metal_light_003'],.34,1.2,.3],hulk:[['impact_plate_heavy_000'],.4,.7,.4],shehulk:[['impact_plate_heavy_002'],.38,.85,.35],
 groot:[['impact_plank_medium_001'],.4,.9,.35],apoc:[['impact_metal_002'],.4,.8,.4],ant:[['laser_small_002'],.2,1.8,.2],gamb:[['laser_retro_002'],.22,1.4,.2]};
const WSHOT2={reactor:[['laser_small_001'],.28,.95],vibra:[['impact_metal_light_003'],.3,1.4,.25]};
let __spr2=null,__spr2L=null;
function sfx2Preload(){const a=AC();if(!a||__spr2L)return;__spr2L=fetch('arena-sfx.mp3?v=63').then(r=>r.arrayBuffer()).then(b=>__dec(a,b)).then(b=>{__spr2=b;}).catch(()=>{});}
function play2(name,vol,rate,maxD,pan){const a=AC();if(!a||__muted()||!__spr2)return false;const m=SPR2[name];if(!m)return false;
 if(__voices>16)return true;const now=a.currentTime,key='2'+name;if(__last[key]&&now-__last[key]<.04)return true;__last[key]=now;
 const r=(rate||1)*(0.95+Math.random()*.1),d=Math.min(m[1],maxD||m[1]),s=a.createBufferSource(),g=a.createGain();s.buffer=__spr2;s.playbackRate.value=r;
 g.gain.setValueAtTime(vol||.5,now);if(d<m[1])g.gain.setTargetAtTime(0,now+d*.7/r,d*.1);
 let out=g;if(pan&&a.createStereoPanner){const pn=a.createStereoPanner();pn.pan.value=clamp(pan,-1,1);g.connect(pn);out=pn;}
 s.connect(g);out.connect(__master);__voices++;s.onended=()=>{__voices--;};s.start(now,m[0],d+.03);s.stop(now+d/r+.15);return true;}
const pick=a=>a[(Math.random()*a.length)|0];
function play2E(e,v,pan){return e&&play2(pick(e[0]),e[1]*(v||1),e[2],e[3],pan);}
/* spiker (Kenney fighter announcer) — üst üste binmez */
let __sayAt=0;function say(n,force){if(__muted()||!__spr2)return;const t=performance.now();if(!force&&t-__sayAt<1600)return;__sayAt=t;play2(n,.85,1);}
/* adım sesleri: yüzeye göre (ev içi tahta, yol beton, gerisi çim) + toz */
let __stp={x:0,y:0,acc:0,alive:false};
function stepTick(){if(!G||G.over)return;const p=me();if(!p){return;}
 if(G.br&&__stp.alive&&!p.alive&&!G.over)say('game_over',true);__stp.alive=p.alive;
 if(!p.alive||p.plane||p.dive>0||p.veh){__stp.x=p.x;__stp.y=p.y;return;}
 const d=Math.hypot(p.x-__stp.x,p.y-__stp.y);__stp.x=p.x;__stp.y=p.y;if(d>40)return;__stp.acc+=d;
 if(__stp.acc<62)return;__stp.acc=0;const hs=houseAt(p.x,p.y),road=!hs&&G.roads&&G.roads.some(r=>p.x>r.x&&p.x<r.x+r.w&&p.y>r.y&&p.y<r.y+r.h);
 if(hs)play2(pick(FW),.2,1,.2);else if(road)play2(pick(FS),.3,1);else play2(pick(FG),.16,1.25,.18);
 if(!hs)for(let i=0;i<2;i++)parts.push({x:p.x+rnd(-8,8),y:p.y+pr(p)*.7,vx:rnd(-25,25),vy:rnd(-30,-5),l:.28,c:road?'rgba(200,200,215,.5)':'rgba(190,160,110,.5)',r:rnd(2,4)});}
/* BR/maç anonsları */
function annTick(){if(!G||G.over)return;const mp=me();if(!mp)return;
 if(G.br){if(!G.__ann0&&mp.plane){G.__ann0=1;setTimeout(()=>say('prepare_yourself',true),900);}
  let al=0;for(const q of G.players)if(q.alive)al++;
  if(!G.__a10&&al<=10&&al>2&&G.players.length>12){G.__a10=1;say('sudden_death',true);toast('☠ SON 10 KAHRAMAN!');}
  if(!G.__a2&&al===2&&mp.alive){G.__a2=1;say('final_round',true);toast('⚔ SON İKİ — FİNAL!');}}
 else{if(!G.__ann0&&performance.now()-G.started>700){G.__ann0=1;say('fight',true);}
  if(!G.teams&&!G.__a30&&G.time<=30&&G.time>0){G.__a30=1;say('final_round',true);toast('⏱ SON 30 SANİYE!');}}}
/* kill anonsu */
function onMyKill(p){const t=performance.now();const k=(G.__kt=G.__kt||[]);k.push(t);while(k.length&&t-k[0]>4500)k.shift();
 if(k.length>=2)say('multi_kill',true);else if(p.streak>=3&&p.streak%3===0)say('combo',true);}
function endSay(win,meP){setTimeout(()=>{if(win)say(meP&&!(meP.deaths>0)?'flawless_victory':(G.br?'winner':'you_win'),true);else say(G.br?'game_over':'you_lose',true);},450);}
/* ---------- ekstra çizim: namlu parlaması, ikmal dumanı, ortam tozu, dash hız çizgileri ---------- */
const __flash=[];function muzzle(p){if(__flash.length>60)__flash.shift();__flash.push({x:p.x+Math.cos(p.face)*(pr(p)+10),y:p.y+Math.sin(p.face)*(pr(p)+10),a:p.face,c:(HEROES[p.hero]||{}).c||'#fff',t:performance.now()});}
function drawMuzzle(){const now=performance.now();ctx.save();ctx.globalCompositeOperation='lighter';
 for(let i=__flash.length-1;i>=0;i--){const f=__flash[i],k=(now-f.t)/80;if(k>=1){__flash.splice(i,1);continue;}if(!inView(f.x,f.y,40))continue;glow(f.x,f.y,44,f.c,(1-k)*.7);
  ctx.save();ctx.translate(f.x,f.y);ctx.rotate(f.a);ctx.globalAlpha=1-k;const s=1+k*.6;
  ctx.fillStyle=f.c;ctx.beginPath();ctx.moveTo(-4*s,0);ctx.lineTo(4*s,-9*s);ctx.lineTo(26*s,0);ctx.lineTo(4*s,9*s);ctx.closePath();ctx.fill();
  ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(-2*s,0);ctx.lineTo(4*s,-4*s);ctx.lineTo(15*s,0);ctx.lineTo(4*s,4*s);ctx.closePath();ctx.fill();ctx.restore();}
 ctx.restore();}
function drawDropSmoke(){if(!G.chests)return;const now=performance.now()/1000;
 for(const c of G.chests){if(!c.big||c.opened||!inView(c.x,c.y-200,420))continue;
  const pu=.5+.5*Math.sin(now*3);const bg=ctx.createLinearGradient(0,c.y,0,c.y-700);bg.addColorStop(0,'rgba(255,90,90,'+(.28+.12*pu)+')');bg.addColorStop(1,'rgba(255,90,90,0)');
  ctx.fillStyle=bg;ctx.fillRect(c.x-14,c.y-700,28,700);
  ctx.strokeStyle='rgba(255,70,80,'+(.5*(1-pu))+')';ctx.lineWidth=3;ctx.beginPath();ctx.arc(c.x,c.y,c.r+12+pu*40,0,TAU);ctx.stroke();
  for(let i=0;i<(LOWFX?5:12);i++){const ph=(now*.32+i/12)%1,x=c.x+Math.sin(ph*6+i*1.7)*18*ph+ph*46,y=c.y-10-ph*280,r=12+ph*36;
   ctx.globalAlpha=(1-ph)*.42;ctx.fillStyle=i%3?'#ff4d5e':'#ff8a7a';ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();}
  ctx.globalAlpha=1;}}
const __mote=[];let __moteT=0;
function drawAmbient(){if(LOWFX){const mp=me();if(!(mp&&mp.alive&&(mp.dashT>0||mp.dive>H*.45)))return;}const now=performance.now(),dt=Math.min(.05,(now-(__moteT||now))/1000);__moteT=now;
 if(!__mote.length)for(let i=0;i<34;i++)__mote.push({x:Math.random()*W,y:Math.random()*H,vx:rnd(8,26),vy:rnd(-6,10),r:rnd(1,2.6),ph:Math.random()*TAU});
 ctx.save();for(const m of __mote){m.x+=m.vx*dt;m.y+=(m.vy+Math.sin(now/900+m.ph)*8)*dt;if(m.x>W+10)m.x=-10;if(m.y>H+10)m.y=-10;if(m.y<-10)m.y=H+10;
  ctx.globalAlpha=.25+.2*Math.sin(now/600+m.ph);ctx.fillStyle='#fff3c4';ctx.beginPath();ctx.arc(m.x,m.y,m.r,0,TAU);ctx.fill();}
 const mp=me();if(mp&&mp.alive&&(mp.dashT>0||mp.dive>0&&mp.dive>H*.45)){const n=26;ctx.strokeStyle='#fff';ctx.lineWidth=2;
  for(let i=0;i<n;i++){const a=i/n*TAU+Math.random()*.1,r0=Math.max(W,H)*.32+Math.random()*60,r1=Math.max(W,H)*.75;ctx.globalAlpha=.18+Math.random()*.2;
   ctx.beginPath();ctx.moveTo(W/2+Math.cos(a)*r0,H/2+Math.sin(a)*r0);ctx.lineTo(W/2+Math.cos(a)*r1,H/2+Math.sin(a)*r1);ctx.stroke();}}
 ctx.restore();}
/* ---------- oyun durumu ---------- */
let G=null, cam={x:0,y:0}, parts=[], floats=[], swings=[], rings=[], ghosts=[], net=null, myId='me', host=false, snapT=0,dashBuf=false;
/* performans: uzaktaki (başkalarına ait) yazı/efektler bana gelmesin */
floats.push=function(f){if(G&&f&&!f.ui){const mq=me();if(mq&&mq.alive&&Math.hypot(f.x-mq.x,f.y-mq.y)>700)return this.length;if(this.length>40)this.shift();}return Array.prototype.push.call(this,f);};
parts.push=function(...a){if(this.length>(LOWFX?110:260))return this.length;return Array.prototype.push.apply(this,a);};
function recalc(p){const h=HEROES[p.hero]||HEROES.aci;p.maxHp=100+(h.hp||0)+(p.upg.hp||0)*30;if(p.hp>p.maxHp)p.hp=p.maxHp;}
function mkPlayer(id,name,hero,x,y,isBot){const h=HEROES[hero]||HEROES.aci;return{id,name,hero,x,y,vx:0,vy:0,hp:100+(h.hp||0),maxHp:100+(h.hp||0),sh:0,maxSh:100,lvl:1,xp:0,xpN:60,kills:0,score:0,alive:true,face:0,cd:0,mineT:0,earned:0,bot:isBot||false,col:HUES[(id.length*7+id.charCodeAt(0))%HUES.length],team:-1,em:h.em,upg:{},ifr:0,hurt:0,prot:8,bulwark:10,dashT:0,dashCd:0,inp:{x:0,y:0,atk:false},weapon:'',wslot:0,inv:[],gear:{h:0,v:0},att:{},meds:{},hot:null,spdT:0,useT:0,healT:0,overT:0,dmgDealt:0,specT:0,marker:null};}
/* deterministik dünya — host ile client aynı haritayı görür */
function genWorld(seed,br,pubg){let s=(seed>>>0)||12345;const R=()=>(s=(s*1664525+1013904223)>>>0)/4294967296;
 const rr=(a,b)=>a+R()*(b-a),ri2=(a,b)=>(a+R()*(b-a+1))|0;
 const ores=[];
 if(!br){ores.push({x:WORLD/2+rr(-220,220),y:WORLD/2+rr(-220,220),r:84,hp:1500,maxHp:1500,type:'core',taken:{},respawn:0});
  const no=Math.round(70+WORLD/55);for(let i=0;i<no;i++){let x,y,ok=0;while(ok++<60){x=rr(180,WORLD-180);y=rr(180,WORLD-180);if(Math.hypot(x-WORLD/2,y-WORLD/2)>470)break;}
   const roll=R(),t=(roll<.10?'gold':roll<.20?'ice':roll<.30?'lava':roll<.36?'ruby':roll<.41?'void':'rock');
   const r=t==='gold'?ri2(17,21):t==='rock'?ri2(14,22):ri2(16,24);
   const hp=t==='gold'?ri2(95,150):t==='ruby'?ri2(160,240):t==='void'?ri2(120,180):t==='lava'?ri2(60,95):ri2(30,75);
   ores.push({x,y,r,hp,maxHp:hp,type:t,taken:{}});}}
 const chests=[],houses=[];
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
    if(R()<.16){for(let k=0;k<5;k++)decor.push({x:lx+rr(40,LW-40),y:ly+rr(40,LH-40),r:rr(22,38),k:'tree'});if(!pubg)chests.push({x:lx+LW/2,y:ly+LH/2,r:24,hp:32,maxHp:32,weapon:pickWeapon(R,1,4),opened:false});continue;}
    const big=R()<.35,w=big?rr(250,LW-34):rr(170,240),h=big?rr(210,LH-34):rr(150,210),x=lx+rr(14,LW-w-14),y=ly+rr(14,LH-h-14);
    /* kapı en yakın sokağa baksın */
    const dTop=y-ly,dBot=ly+LH-(y+h),dL=x-lx,dR=lx+LW-(x+w);const door=r===0&&R()<.5?0:r===rows-1&&R()<.5?1:[[dTop,0],[dBot,1],[dL,2],[dR,3]].sort((p,q)=>p[0]-q[0])[(R()*2)|0][1];
    houses.push({x,y,w,h,door,doorOpen:false,roof:(R()*5)|0});
    const nc=big?2:1+(R()<.35?1:0);for(let k=0;k<nc;k++)chests.push({x:x+40+R()*(w-80),y:y+40+R()*(h-80),r:24,hp:32,maxHp:32,weapon:pickWeapon(R,1,4),opened:false});
    if(R()<.6)decor.push({x:lx+(R()<.5?18:LW-18),y:ly+(R()<.5?18:LH-18),r:rr(14,22),k:'bush'});}}
  /* PUBG: mahalle dışında tek başına büyük evler — loot noktaları */
  if(pubg){const nL=Math.round(clamp(WORLD/430,10,18));
   for(let i=0;i<nL;i++){let x,y,w,h,ok=0;
    while(ok++<140){x=rr(320,WORLD-320);y=rr(320,WORLD-320);if(towns.every(q=>Math.abs(x-q.x)>q.w/2+150||Math.abs(y-q.y)>q.h/2+150)&&houses.every(q=>Math.hypot(x-q.x,y-q.y)>q.w+200)&&chests.every(q=>Math.hypot(x-q.x,y-q.y)>280))break;}
    if(ok>=140)continue;
    const big=R()<.45;w=big?rr(240,340):rr(140,220);h=big?rr(200,300):rr(120,200);x=clamp(x,140,WORLD-140-w);y=clamp(y,140,WORLD-140-h);
    const dx=WORLD/2-x,dy=WORLD/2-y,door=Math.abs(dx)>Math.abs(dy)?(dx>0?3:2):(dy>0?1:0);
    houses.push({x,y,w,h,door,doorOpen:false,roof:(R()*5)|0});
    const nc=big?3:(R()<.45?2:1);for(let k=0;k<nc;k++)chests.push({x:x+30+R()*(w-60),y:y+30+R()*(h-60),r:24,hp:32,maxHp:32,weapon:pickWeapon(R,1,4),opened:false});}}
  /* mahalle dışında dağınık sandıklar ve ağaçlar */
  const nOut=Math.round(WORLD*WORLD/1.6e6);
  for(let i=0;i<nOut;i++){let x,y,ok=0;while(ok++<90){x=rr(160,WORLD-160);y=rr(160,WORLD-160);if(towns.every(q=>Math.abs(x-q.x)>q.w/2+60||Math.abs(y-q.y)>q.h/2+60)&&chests.every(q=>Math.hypot(x-q.x,y-q.y)>200))break;}
   if(!pubg&&ok<90)chests.push({x,y,r:24,hp:32,maxHp:32,weapon:pickWeapon(R,1,4),opened:false});}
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
function initQuests(p){if((G&&G.pubg)||p.quests)return;const pool=[...QUESTS].sort(()=>Math.random()-.5).slice(0,3);p.quests=pool.map(q=>({def:q,prog:0,done:false}));p.qp={};}
function qAdd(p,key,n){if(!p||!p.quests)return;for(const q of p.quests){if(q.done||q.def.key!==key)continue;q.prog+=n;if(q.prog>=q.def.need){q.done=true;q.prog=q.def.need;p.xp+=q.def.rw;p.earned=(p.earned||0)+q.def.rw;p.score+=30;if(p.id===myId){sfx('lvl');floats.push({x:p.x,y:p.y-52,t:'✅ '+q.def.n+'  +'+q.def.rw+'XP',c:'#7CFC9A',l:1.6});toast('✅ GÖREV TAMAM: '+q.def.n);}}}}
function questsHTML(p){if(!p||!p.quests)return'';return p.quests.map(q=>`<div class="q${q.done?' done':''}">${q.def.em} ${esc(q.def.n)} <b>${Math.min(q.prog,q.def.need)}/${q.def.need}</b></div>`).join('');}

/* ---------- SÜPER GÜÇLER (Q / sağ tık / mobil ⚡ butonu) ---------- */
/* k: tür · cd: bekleme sn · dmg: hasar · s: ses */
const AB={
 cap:{n:'Kalkan Duvarı',em:'🛡️',k:'shield',cd:11,t:3,s:'shield'},
 spd:{n:'Ağ Çekişi',em:'🕸️',k:'pull',cd:8,range:420,dmg:18,stun:.9,s:'web'},
 ice:{n:'Buz Fırtınası',em:'❄️',k:'nova',cd:10,r:230,dmg:26,slow:2.8,s:'zap'},
 wol:{n:'Berserker Atılışı',em:'🐺',k:'lunge',cd:7,dmg:42,spd:980,t:.26,rage:3,s:'melee'},
 im:{n:'Unibeam',em:'💥',k:'beam',cd:9,len:640,w:26,dmg:60,s:'over'},
 thor:{n:'Şimşek Yağmuru',em:'⚡',k:'storm',cd:11,r:420,n2:5,dmg:44,s:'storm'},
 hulk:{n:'HULK EZER!',em:'💚',k:'nova',cd:9,r:210,dmg:55,stun:1.1,knock:700,s:'base'},
 dead:{n:'Mermi Yağmuru',em:'🔫',k:'fan',cd:8,n2:10,spread:1.1,dmg:.9,s:'shot'},
 ant:{n:'Kuantum Sıçrama',em:'🐜',k:'blink',cd:6,d:340,r:120,dmg:32,stun:.5,s:'respawn'},
 pan:{n:'Vibranyum Pençe',em:'🐆',k:'lunge',cd:7,dmg:46,spd:1000,t:.25,knock:500,s:'melee'},
 doc:{n:'Portal',em:'🌀',k:'blink',cd:8,d:560,r:140,dmg:30,guard:1,s:'respawn'},
 moon:{n:'Hilal Yağmuru',em:'🌙',k:'fan',cd:8,n2:7,spread:.8,dmg:1.2,s:'shot'},
 torch:{n:'SÜPERNOVA',em:'🔥',k:'nova',cd:10,r:240,dmg:48,s:'base'},
 storm:{n:'Kasırga',em:'🌪️',k:'storm',cd:10,r:380,n2:4,dmg:40,slow:1.5,s:'storm'},
 sup:{n:'Foton Patlaması',em:'⭐',k:'beam',cd:9,len:700,w:30,dmg:68,s:'over'},
 gamb:{n:'Kart Yelpazesi',em:'🃏',k:'fan',cd:8,n2:12,spread:1.4,dmg:.9,s:'shot'},
 mag:{n:'Manyetik Çekim',em:'🧲',k:'pullAll',cd:10,r:360,dmg:22,slow:2,s:'zap'},
 beast:{n:'Canavar Sıçrayışı',em:'🦁',k:'lunge',cd:7,dmg:40,spd:950,t:.26,stun:.6,s:'melee'},
 witch:{n:'Kaos Büyüsü',em:'🪄',k:'nova',cd:10,r:250,dmg:42,slow:2.2,s:'magic'},
 cable:{n:'Plazma Bombası',em:'💣',k:'meteor',cd:10,range:520,r:170,delay:.8,dmg:78,s:'drop'},
 vis:{n:'Zihin Taşı Işını',em:'🔆',k:'beam',cd:9,len:680,w:22,dmg:64,s:'over'},
 surf:{n:'Kozmik Sörf',em:'🏄',k:'lunge',cd:8,dmg:52,spd:1250,t:.32,s:'over'},
 doom:{n:'Doom Bombası',em:'🎭',k:'meteor',cd:10,range:560,r:190,delay:.9,dmg:85,s:'drop'},
 sam:{n:'Samuray Kesişi',em:'⚔️',k:'lunge',cd:7,dmg:56,spd:1100,t:.26,s:'melee'},
 apoc:{n:'Kıyamet Darbesi',em:'☢️',k:'nova',cd:10,r:250,dmg:62,stun:1.2,knock:650,s:'base'},
 sent:{n:'Güneş Işını',em:'💥',k:'beam',cd:9,len:720,w:30,dmg:72,s:'over'},
 hyper:{n:'Güneş Topu',em:'🌞',k:'meteor',cd:10,range:600,r:200,delay:.8,dmg:90,s:'drop'},
 angela:{n:'Melek İnişi',em:'🪽',k:'blink',cd:7,d:420,r:150,dmg:48,stun:.7,s:'respawn'},
 dare:{n:'Radar Duyusu',em:'🤸',k:'rage',cd:12,t:5,s:'lvl'},
 nova:{n:'Nova Patlaması',em:'💫',k:'ring',cd:9,n2:16,dmg:1,s:'shot'},
 loki:{n:'İllüzyon Kaçışı',em:'😈',k:'blink',cd:7,d:420,guard:1.6,s:'respawn'},
 thanos:{n:'ŞIKLATMA',em:'👊',k:'meteor',cd:12,range:560,r:240,delay:1,dmg:100,stun:.8,s:'drop'},
 groot:{n:'Ben Groot!',em:'🌳',k:'heal',cd:12,amt:70,r:230,stun:1.2,s:'heal'},
 rocket:{n:'Füze Salvosu',em:'🚀',k:'fan',cd:8,n2:8,spread:.6,dmg:1.4,s:'shot'},
 venom:{n:'Simbiyot Çekişi',em:'🐍',k:'pull',cd:8,range:400,dmg:30,stun:1,heal:20,s:'web'},
 shehulk:{n:'Yer Sarsıntısı',em:'💪',k:'nova',cd:9,r:220,dmg:52,stun:.9,knock:600,s:'base'},
 prof:{n:'Zihin Felci',em:'🧠',k:'nova',cd:12,r:320,dmg:20,stun:1.6,s:'magic'}
};
const isFoe=(p,q)=>q&&q!==p&&q.alive&&!q.plane&&!(q.dive>0)&&(!TM()||q.team!==p.team);
const __fx=[];
function fx(k,x,y,r,c,a,w,d,from){const f={k,x,y,r,c,a:a||0,w:w||0,d:d||.5,t:0,from};__fx.push(f);if(__fx.length>80)__fx.shift();
 if(net&&net.isHost){(G.fxOut=G.fxOut||[]).push([k,Math.round(x),Math.round(y),Math.round(r||0),c,+(a||0).toFixed(2),Math.round(w||0),+(d||.5).toFixed(2),from||'']);if(G.fxOut.length>40)G.fxOut.shift();}}
function abSfx(p,s){const mp=me();if(!mp)return;const d=Math.hypot(p.x-mp.x,p.y-mp.y);if(d>900)return;const v=p===mp?1:Math.max(.15,1-d/900)*.7,pan=(p.x-mp.x)/800;
 if(s==='shot'){shotSfx(p,p!==mp);return;}if(s==='web'||s==='zap'||s==='magic'){const e=s==='web'?['web',.45,1]:s==='zap'?['zap',.42,.8]:['magic',.42,1.1,.9];playSpr(e[0],e[1]*v,e[2],e[3],pan);return;}
 sfx(s,{v,pan});}
function aoe(p,x,y,r,dm,o){o=o||{};let n=0;for(const q of G.players){if(!isFoe(p,q))continue;const dx=q.x-x,dy=q.y-y,d=Math.hypot(dx,dy);if(d>r+pr(q))continue;n++;
  if(dm>0)damage(q,dm*(1-.35*Math.min(1,d/r)),p);if(!q.alive)continue;const nx=dx/(d||1),ny=dy/(d||1);
  if(o.knock){q.vx+=nx*o.knock;q.vy+=ny*o.knock;q.x=clamp(q.x+nx*o.knock*.08,30,WORLD-30);q.y=clamp(q.y+ny*o.knock*.08,30,WORLD-30);}
  if(o.stun)q.stunT=Math.max(q.stunT||0,o.stun);if(o.slow)q.ifr=Math.max(q.ifr||0,o.slow);}
 if(!G.pubg&&G.chests&&dm>0)for(const c of G.chests)if(!c.opened&&Math.hypot(c.x-x,c.y-y)<r+c.r)c.hp=Math.max(1,c.hp-dm*.6);
 return n;}
function mkAbBolt(p,a,ang,dm){const h=HEROES[p.hero]||HEROES.aci,bs=(h.boltSpd||560)*1.1;
 G.bolts.push({x:p.x,y:p.y,vx:Math.cos(ang)*bs,vy:Math.sin(ang)*bs,dmg:(12+h.dmg*6)*dm,from:p.id,team:p.team,t:0,life:Math.max(.55,h.boltLife||.9),r:(h.boltR||7)+1,pierce:1,hit:{},c:h.c});}
function useAbility(p){if(G&&G.pubg)return false;if(!G||!p||!p.alive||p.down||p.veh||G.ab===0||p.plane||p.dive>0||(p.abCd||0)>0||(p.stunT||0)>0)return false;const a=AB[p.hero];if(!a)return false;
 const auth=!net||net.isHost,h=HEROES[p.hero],c=h.c;p.abCd=a.cd*Math.max(.5,1-(p.upg.abcd||0)*.12);p.prot=0;p.healT=0;
 const aim=(p.aim&&isFinite(p.aim.x)&&isFinite(p.aim.y))?p.aim:{x:p.x+Math.cos(p.face||0)*220,y:p.y+Math.sin(p.face||0)*220};
 const ang=Math.atan2(aim.y-p.y,aim.x-p.x)||0;p.face=ang;const dm=(a.dmg||0)*(1+(p.upg.dmg||0)*.18)*((p.overT||0)>0?1.35:1)*(1+Math.max(0,p.lvl-3)*.025);
 switch(a.k){
  case 'nova':if(auth)aoe(p,p.x,p.y,a.r,dm,a);fx('ring',p.x,p.y,a.r,c,0,0,.55,p.id);if(a.stun)fx('ring',p.x,p.y,a.r*.6,'#ffffff',0,0,.4,p.id);break;
  case 'lunge':p.dashT=a.t;p.dashX=Math.cos(ang);p.dashY=Math.sin(ang);p.lunge={t:a.t,spd:a.spd,dmg:dm,hit:{},knock:a.knock||0,stun:a.stun||0};if(a.rage){p.overT=Math.max(p.overT||0,a.rage);}fx('dash',p.x,p.y,a.spd*a.t,c,ang,0,.4,p.id);break;
  case 'beam':{if(auth){const ca=Math.cos(ang),sa=Math.sin(ang);for(const q of G.players){if(!isFoe(p,q))continue;const dx=q.x-p.x,dy=q.y-p.y,along=dx*ca+dy*sa,perp=Math.abs(-dx*sa+dy*ca);if(along>0&&along<a.len&&perp<a.w+pr(q))damage(q,dm,p);}}
   fx('beam',p.x,p.y,a.len,c,ang,a.w,.45,p.id);G.shake=p.id===myId?Math.max(G.shake||0,.2):G.shake;break;}
  case 'blink':{const d=Math.min(a.d,Math.hypot(aim.x-p.x,aim.y-p.y)||a.d);fx('ring',p.x,p.y,60,c,0,0,.4,p.id);
   let nx=clamp(p.x+Math.cos(ang)*d,40,WORLD-40),ny=clamp(p.y+Math.sin(ang)*d,40,WORLD-40);const hs=houseAt(nx,ny);if(hs&&!houseAt(p.x,p.y)){nx=p.x+Math.cos(ang)*Math.max(0,d*.4);ny=p.y+Math.sin(ang)*Math.max(0,d*.4);}
   p.x=nx;p.y=ny;p.vx=p.vy=0;if(a.guard)p.guard=Math.max(p.guard||0,a.guard);if(a.r&&auth)aoe(p,p.x,p.y,a.r,dm,a);fx('ring',p.x,p.y,a.r||70,c,0,0,.5,p.id);break;}
  case 'shield':p.guard=a.t;fx('ring',p.x,p.y,90,c,0,0,.5,p.id);break;
  case 'rage':p.overT=Math.max(p.overT||0,a.t);p.rageT=a.t;fx('ring',p.x,p.y,80,'#ff9f1c',0,0,.5,p.id);break;
  case 'heal':{if(auth){p.hp=Math.min(p.maxHp,p.hp+a.amt);for(const q of G.players)if(q!==p&&q.alive&&TM()&&q.team===p.team&&dist(p,q)<a.r)q.hp=Math.min(q.maxHp,q.hp+a.amt*.6);aoe(p,p.x,p.y,a.r*.75,0,{stun:a.stun});}
   fx('ring',p.x,p.y,a.r,'#7CFC9A',0,0,.6,p.id);break;}
  case 'pull':{let best=null,bd=1e9;for(const q of G.players){if(!isFoe(p,q))continue;const dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy);if(d>a.range)continue;let da=Math.abs(Math.atan2(dy,dx)-ang);if(da>Math.PI)da=TAU-da;const sc=d*(1+da*2);if(da<.7&&sc<bd){bd=sc;best=q;}}
   const ex=best?best.x:p.x+Math.cos(ang)*a.range,ey=best?best.y:p.y+Math.sin(ang)*a.range;fx('line',p.x,p.y,0,c,0,0,.35,p.id);__fx[__fx.length-1].x2=ex;__fx[__fx.length-1].y2=ey;
   if(G.fxOut&&G.fxOut.length)G.fxOut[G.fxOut.length-1].push(Math.round(ex),Math.round(ey));
   if(best&&auth){const d=dist(p,best),k=Math.max(0,d-pr(p)-pr(best)-14)/(d||1);best.x=clamp(best.x-(best.x-p.x)*k,30,WORLD-30);best.y=clamp(best.y-(best.y-p.y)*k,30,WORLD-30);best.vx=best.vy=0;best.stunT=Math.max(best.stunT||0,a.stun);damage(best,dm,p);if(a.heal)p.hp=Math.min(p.maxHp,p.hp+a.heal);}break;}
  case 'pullAll':{if(auth)for(const q of G.players){if(!isFoe(p,q))continue;const d=dist(p,q);if(d>a.r)continue;const k=.55*Math.max(0,d-pr(p)-pr(q)-20)/(d||1);q.x=clamp(q.x-(q.x-p.x)*k,30,WORLD-30);q.y=clamp(q.y-(q.y-p.y)*k,30,WORLD-30);q.vx=q.vy=0;q.ifr=Math.max(q.ifr||0,a.slow);damage(q,dm,p);}
   fx('ring',p.x,p.y,a.r,c,0,0,.6,p.id);break;}
  case 'fan':for(let i=0;i<a.n2;i++)mkAbBolt(p,a,ang+(i-(a.n2-1)/2)*(a.spread/(a.n2-1)),a.dmg);break;
  case 'ring':for(let i=0;i<a.n2;i++)mkAbBolt(p,a,ang+i/a.n2*TAU,a.dmg);fx('ring',p.x,p.y,70,c,0,0,.4,p.id);break;
  case 'storm':{const ts=[];if(auth){for(const q of G.players)if(isFoe(p,q)&&dist(p,q)<a.r)ts.push(q);ts.sort((u,v)=>dist(p,u)-dist(p,v));ts.length=Math.min(ts.length,a.n2);
    for(const q of ts){damage(q,dm,p);if(a.slow&&q.alive)q.ifr=Math.max(q.ifr||0,a.slow);fx('bolt',q.x,q.y,40,c,0,0,.45,p.id);}}
   if(!ts.length)fx('bolt',aim.x,aim.y,40,c,0,0,.45,p.id);fx('ring',p.x,p.y,a.r,c,0,0,.5,p.id);break;}
  case 'meteor':{const d=Math.min(a.range,Math.hypot(aim.x-p.x,aim.y-p.y)),tx=clamp(p.x+Math.cos(ang)*d,40,WORLD-40),ty=clamp(p.y+Math.sin(ang)*d,40,WORLD-40);
   if(auth)(G.meteors=G.meteors||[]).push({x:tx,y:ty,r:a.r,t:a.delay,dmg:dm,from:p.id,stun:a.stun||0});fx('warn',tx,ty,a.r,c,0,0,a.delay,p.id);break;}
 }
 abSfx(p,a.s==='drop'?'zone':a.s);
 if(p.id===myId)floats.push({x:p.x,y:p.y-64,t:a.em+' '+a.n.toUpperCase()+'!',c:'#FFD34D',l:1.2,big:1});
 p.abN=(p.abN||0)+1;return true;}
/* her oyuncu için kare başı: süre sayaçları, atılış çarpması, bot kullanımı */
function abTick(p,dt){p.abCd=Math.max(0,(p.abCd||0)-dt);p.guard=Math.max(0,(p.guard||0)-dt);p.rageT=Math.max(0,(p.rageT||0)-dt);p.stunT=Math.max(0,(p.stunT||0)-dt);
 const auth=!net||net.isHost;
 if(p.lunge){p.lunge.t-=dt;if(auth)for(const q of G.players){if(!isFoe(p,q)||p.lunge.hit[q.id])continue;if(dist(p,q)<pr(p)+pr(q)+16){p.lunge.hit[q.id]=1;damage(q,p.lunge.dmg,p);if(q.alive){if(p.lunge.knock){const a=Math.atan2(q.y-p.y,q.x-p.x);q.vx+=Math.cos(a)*p.lunge.knock;q.vy+=Math.sin(a)*p.lunge.knock;}if(p.lunge.stun)q.stunT=Math.max(q.stunT||0,p.lunge.stun);}}}
  if(Math.random()<.7)parts.push({x:p.x,y:p.y,vx:0,vy:0,l:.25,c:p.col||'#fff',r:pr(p)*.5});if(p.lunge.t<=0)p.lunge=null;}
 if(p.bot&&auth&&AB[p.hero]&&p.abCd<=0&&Math.random()<dt*1.6*[.45,1,1.6][G.diff??1]&&!p.plane&&!(p.dive>0)){const a=AB[p.hero];
  let t=p.tgtId?G.players.find(q=>q.id===p.tgtId):null;if(!isFoe(p,t)){t=null;let bd=1e9;for(const q of G.players)if(isFoe(p,q)){const d=dist(p,q);if(d<bd&&d<700){bd=d;t=q;}}}
  const d=t?dist(p,t):1e9,close=a.k==='nova'||a.k==='lunge'||a.k==='heal'||a.k==='shield'||a.k==='rage'||a.k==='pullAll',rng=close?(a.r||a.spd*a.t*.8||200):(a.range||a.len*.9||a.r||a.d||420);
  let ok=false;if(a.k==='heal')ok=p.hp<p.maxHp*.5||(t&&d<a.r*.7);else if(a.k==='shield')ok=p.hurt>0&&p.hp<p.maxHp*.75;else if(a.k==='blink'&&a.guard&&!a.r)ok=p.hp<p.maxHp*.35&&t&&d<300;else ok=t&&d<rng;
  if(ok){if(t)p.aim={x:t.x,y:t.y};if(a.k==='blink'&&a.guard&&!a.r&&t)p.aim={x:p.x-(t.x-p.x),y:p.y-(t.y-p.y)};useAbility(p);}}}
/* göktaşı/bomba: gecikmeli patlama (sunucu/solo) */
function abWorld(dt){if(!G.meteors||!G.meteors.length)return;for(let i=G.meteors.length-1;i>=0;i--){const m=G.meteors[i];m.t-=dt;if(m.t>0)continue;G.meteors.splice(i,1);
  const p=G.players.find(q=>q.id===m.from)||{id:m.from,team:-9,upg:{},x:m.x,y:m.y};aoe(p,m.x,m.y,m.r,m.dmg,{stun:m.stun,knock:420});fx('boom',m.x,m.y,m.r,'#ffb627',0,0,.6,'');
  const mp=me();if(mp){const d=Math.hypot(mp.x-m.x,mp.y-m.y);if(d<1100){sfx('drop',{v:Math.max(.2,1-d/1100)*.8,pan:(m.x-mp.x)/900});if(d<500)G.shake=Math.max(G.shake||0,.35);}}}}
function applyFx(list){for(const f of list){if(f[8]===myId)continue;const o={k:f[0],x:f[1],y:f[2],r:f[3],c:f[4],a:f[5],w:f[6],d:f[7],t:0};if(f.length>10){o.x2=f[9];o.y2=f[10];}__fx.push(o);
  if(o.k==='boom'){const mp=me();if(mp){const d=Math.hypot(mp.x-o.x,mp.y-o.y);if(d<1100)sfx('drop',{v:Math.max(.2,1-d/1100)*.8});if(d<500)G.shake=Math.max(G.shake||0,.35);}}}
 if(__fx.length>80)__fx.splice(0,__fx.length-80);}
let __fxT=0;function drawFx(){const now=performance.now(),dt=Math.min(.05,(now-(__fxT||now))/1000);__fxT=now;for(let i=__fx.length-1;i>=0;i--){const f=__fx[i];f.t+=dt;if(f.t>=f.d){__fx.splice(i,1);continue;}const k=f.t/f.d;if(f.k==='boom'&&!f.sp){f.sp=1;bigBoom(f.x,f.y,f.r,f.c);}
  if(!inView(f.x,f.y,(f.r||60)+(f.k==='beam'?f.r:0)))continue;ctx.save();
  if(f.k==='boom')glow(f.x,f.y,f.r*(1.2-k*.5),'#ff9a3d',(1-k)*.95);else if(f.k==='ring')glow(f.x,f.y,f.r*.55,f.c,(1-k)*.4);
  if(drawFx2(f,k,now)){ctx.restore();continue;}
  if(f.k==='ring'||f.k==='boom'){ctx.globalAlpha=(1-k)*.85;ctx.strokeStyle=f.c;ctx.lineWidth=(f.k==='boom'?14:8)*(1-k)+2;ctx.beginPath();ctx.arc(f.x,f.y,f.r*(.25+.75*Math.pow(k,.6)),0,TAU);ctx.stroke();
   ctx.globalAlpha=(1-k)*(f.k==='boom'?.45:.18);ctx.fillStyle=f.c;ctx.beginPath();ctx.arc(f.x,f.y,f.r*(.25+.75*Math.pow(k,.6)),0,TAU);ctx.fill();
   if(f.k==='boom'&&k<.3){ctx.globalAlpha=1-k/.3;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(f.x,f.y,f.r*.5,0,TAU);ctx.fill();}}
  else if(f.k==='warn'){const pu=.5+.5*Math.sin(now/70);ctx.globalAlpha=.25+.35*pu;ctx.fillStyle=f.c;ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,TAU);ctx.fill();ctx.globalAlpha=.9;ctx.strokeStyle='#FF3B4E';ctx.lineWidth=4;ctx.setLineDash([14,10]);ctx.stroke();ctx.setLineDash([]);
   ctx.globalAlpha=.9;ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(f.x,f.y,f.r*(1-k),0,TAU);ctx.stroke();
   const fy=f.y-(1-k)*520;ctx.globalAlpha=1;ctx.fillStyle=f.c;ctx.shadowColor=f.c;ctx.shadowBlur=20;ctx.beginPath();ctx.arc(f.x+(1-k)*120,fy,18+k*10,0,TAU);ctx.fill();}
  else if(f.k==='beam'){ctx.translate(f.x,f.y);ctx.rotate(f.a);const w=f.w*(1-k*.6);ctx.globalAlpha=1-k;ctx.fillStyle=f.c;ctx.fillRect(0,-w,f.r,w*2);ctx.fillStyle='#fff';ctx.fillRect(0,-w*.4,f.r,w*.8);
   ctx.strokeStyle=INK;ctx.lineWidth=3;ctx.strokeRect(0,-w,f.r,w*2);}
  else if(f.k==='line'){ctx.globalAlpha=1-k;ctx.strokeStyle='#f4f6ff';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(f.x,f.y);ctx.lineTo(f.x2||f.x,f.y2||f.y);ctx.stroke();ctx.lineWidth=1.5;ctx.strokeStyle=f.c;ctx.stroke();}
  else if(f.k==='bolt'){ctx.globalAlpha=1-k;ctx.strokeStyle='#fff8c4';ctx.lineWidth=6;ctx.shadowColor=f.c;ctx.shadowBlur=18;ctx.beginPath();let x=f.x+rnd(-30,30),y=f.y-560;ctx.moveTo(x,y);
   while(y<f.y){y+=rnd(50,90);x=f.x+rnd(-28,28);ctx.lineTo(x,Math.min(y,f.y));}ctx.stroke();ctx.lineWidth=2;ctx.strokeStyle=f.c;ctx.stroke();ctx.shadowBlur=0;ctx.globalAlpha=(1-k)*.5;ctx.fillStyle=f.c;ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,TAU);ctx.fill();}
  else if(f.k==='dash'){ctx.translate(f.x,f.y);ctx.rotate(f.a);ctx.globalAlpha=(1-k)*.6;ctx.fillStyle=f.c;ctx.beginPath();ctx.moveTo(0,-14);ctx.lineTo(f.r,0);ctx.lineTo(0,14);ctx.closePath();ctx.fill();}
  ctx.restore();}
 /* kalkan balonu + sersemleme yıldızları */
 for(const p of G.players){if(!p.alive||!inView(p.x,p.y,80))continue;
  if((p.guard||0)>0||p.gd){ctx.save();ctx.globalAlpha=.35+.15*Math.sin(now/120);ctx.strokeStyle=p.col||'#9adcff';ctx.lineWidth=4;ctx.beginPath();ctx.arc(p.x,p.y,pr(p)+14,0,TAU);ctx.stroke();ctx.globalAlpha=.12;ctx.fillStyle='#9adcff';ctx.fill();ctx.restore();}
  if((p.stunT||0)>0||p.stn){ctx.save();ctx.font='14px sans-serif';ctx.textAlign='center';for(let i=0;i<3;i++){const a=now/250+i*TAU/3;ctx.fillText('⭐',p.x+Math.cos(a)*18,p.y-pr(p)-10+Math.sin(a)*5);}ctx.restore();}}}
/* HUD: süper güç göstergesi (masaüstü) + mobil buton */
function drawAbHud(){const mp=me();const btn=document.getElementById('abBtn');if(!mp||!mp.alive||mp.plane||mp.dive>0){if(btn)btn.classList.remove('show');return;}
 const a=AB[mp.hero],cd=mp.abCd||0,mx=a?a.cd*Math.max(.5,1-(mp.upg.abcd||0)*.12):1;
 if(btn){btn.classList.add('show');btn.classList.toggle('rdy',!!a&&cd<=0);btn.innerHTML=a?(cd>0?'<b>'+Math.ceil(cd)+'</b>':a.em):'🔒';btn.style.setProperty('--p',a?(1-cd/mx)*100+'%':'0%');}
 if(btn&&getComputedStyle(btn).display!=='none')return;
 const x=W/2+(W<760?118:150),y=H-(W<760?54:58),R=28;ctx.save();
 ctx.fillStyle='rgba(10,9,18,.85)';ctx.strokeStyle=INK;ctx.lineWidth=4;ctx.beginPath();ctx.arc(x,y,R,0,TAU);ctx.fill();ctx.stroke();
 if(a){ctx.strokeStyle=cd>0?'#7a7690':'#FFD34D';ctx.lineWidth=5;ctx.beginPath();ctx.arc(x,y,R-4,-Math.PI/2,-Math.PI/2+TAU*(1-cd/mx));ctx.stroke();
  ctx.globalAlpha=cd>0?.45:1;ctx.font='24px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(a.em,x,y+1);ctx.globalAlpha=1;
  if(cd>0){ctx.font='20px Bangers, Impact, sans-serif';ctx.lineWidth=4;ctx.strokeStyle=INK;ctx.strokeText(Math.ceil(cd),x,y+1);ctx.fillStyle='#fff';ctx.fillText(Math.ceil(cd),x,y+1);}
  else if(Math.sin(performance.now()/180)>0){ctx.strokeStyle='rgba(255,211,77,.6)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,R+5,0,TAU);ctx.stroke();}}
 else{ctx.font='20px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('🔒',x,y);}
 ctx.font='12px Bangers, Impact, sans-serif';ctx.textBaseline='alphabetic';ctx.fillStyle='#FFD34D';ctx.lineWidth=3;ctx.strokeStyle=INK;const lb=a?'Q · '+a.n.toUpperCase():'LV3 KAHRAMAN';ctx.strokeText(lb,x,y-R-6);ctx.fillText(lb,x,y-R-6);ctx.restore();}


/* ---------- KADRO (2'li/4'lü BR) · yere düşme/kaldırma · ping · hızlı sohbet · ölüm özeti · ses radarı ---------- */
function TM(){return !!G&&(!!G.teams||!!G.ti||(G.sq||1)>1);}
function mate(p,q){return TM()&&!!p&&!!q&&p!==q&&p.team===q.team;}
function assignSquads(){if(!G||!((G.sq||1)>1))return;G.players.forEach((p,i)=>{p.team=Math.floor(i/G.sq);});}
function canDown(t){return !!G&&G.br&&(G.sq||1)>1&&!t.down&&!t._fin&&G.players.some(q=>q!==t&&q.alive&&!q.down&&q.team===t.team);}
function goDown(t,from){t.down=true;t.hp=t.maxHp*.6;t.downBy=from?from.id:null;t.revT=0;t.healT=0;t.lunge=null;t.dashT=0;t.guard=0;t.vx=t.vy=0;
 floats.push({x:t.x,y:t.y-40,t:'⬇ DÜŞTÜ!',c:'#ff9f1c',l:1.4});
 if(t.id===myId){toast('⬇ DÜŞTÜN! Takım arkadaşın yanına gelip seni kaldırabilir');sfx('hurt');}
 else if(mate(me(),t))chatPush('🛡',t.name+' düştü! Yanına git, 3 sn bekle — kaldırırsın');
 if(from&&from.id===myId){floats.push({x:t.x,y:t.y-62,t:'⬇ DÜŞÜRDÜN!',c:'#FFD34D',l:1.2});sfx('kill');}}
/* sunucu/solo: kanama, kaldırma, takım elenince downed ölür */
function downTick(dt){if(!G||!((G.sq||1)>1))return;
 for(const p of G.players){if(!p.alive||!p.down)continue;
  const standing=G.players.some(q=>q!==p&&q.alive&&!q.down&&q.team===p.team);p.hp-=dt*4.5;
  if(!standing||p.hp<=0){p.down=false;p._fin=true;const k=G.players.find(q=>q.id===p.downBy);p.hp=.5;p.prot=0;p.bulwark=0;p.guard=0;damage(p,99999,k&&k.alive?k:null);continue;}
  let rv=null;for(const q of G.players)if(q!==p&&q.alive&&!q.down&&q.team===p.team&&dist(p,q)<pr(p)+pr(q)+46){rv=q;break;}
  if(rv){p.revT=(p.revT||0)+dt;if(p.revT>=3){if(p.id===myId||rv.id===myId)play3E(SEV3.revive);p.down=false;p.revT=0;p.hp=p.maxHp*.35;p.ifr=0;p.prot=1.2;rv.score+=40;rv.revN=(rv.revN||0)+1;
    floats.push({x:p.x,y:p.y-44,t:'✚ KALDIRILDI!',c:'#7CFC9A',l:1.4});rings.push({x:p.x,y:p.y,t:0,c:'#7CFC9A'});if(p.id===myId||rv.id===myId)sfx('heal');
    if(mate(me(),p)||p.id===myId)chatPush('🛡',rv.name+' → '+p.name+' kaldırıldı!');}}
  else p.revT=Math.max(0,(p.revT||0)-dt*2);}}
/* bot: yerdeyse arkadaşına sürün, arkadaşı yerdeyse kaldırmaya git */
function botSquad(b,dt){if(!((G.sq||1)>1))return false;
 if(b.down){let m=null,md=1e9;for(const q of G.players)if(q!==b&&q.alive&&!q.down&&q.team===b.team){const d=dist(b,q);if(d<md){md=d;m=q;}}
  if(m){const a=Math.atan2(m.y-b.y,m.x-b.x);b.inp.x=Math.cos(a);b.inp.y=Math.sin(a);}else{b.inp.x=b.inp.y=0;}b.inp.atk=false;return true;}
 if((b._rvT=(b._rvT||0)-dt)<0){b._rvT=.8;b._rv=null;let dn=null,dd=1e9;for(const q of G.players)if(q!==b&&q.alive&&q.down&&q.team===b.team){const d=dist(b,q);if(d<dd&&d<800){dd=d;dn=q;}}
  if(dn){let thr=false;for(const q of G.players)if(isFoe(b,q)&&!q.down&&dist(b,q)<300){thr=true;break;}if(!thr)b._rv=dn.id;}}
 if(b._rv){const t=G.players.find(q=>q.id===b._rv);if(t&&t.alive&&t.down){const d=dist(b,t),a=Math.atan2(t.y-b.y,t.x-b.x);if(d>pr(b)+pr(t)+20){b.inp.x=Math.cos(a);b.inp.y=Math.sin(a);}else{b.inp.x=b.inp.y=0;}b.inp.atk=false;b.aim={x:t.x,y:t.y};return true;}b._rv=null;}
 return false;}
/* ---------- PING (Z / orta tık / 📍) ---------- */
const PINGK={enemy:['⚠','DÜŞMAN!','#FF3B4E'],loot:['📦','LOOT','#FFD34D'],go:['📍','BURAYA','#4da3ff'],help:['🆘','YARDIM!','#ff9f1c']};
let __pings=[],__pingT=0;
function pingHere(wx,wy){const mp=me();if(!G||!mp||G.over||mp.plane)return;const now=performance.now();if(now-__pingT<450)return;__pingT=now;
 if(wx===undefined){const a=mp.aim||{x:mp.x+Math.cos(mp.face||0)*260,y:mp.y+Math.sin(mp.face||0)*260};wx=a.x;wy=a.y;}
 let k='go';for(const q of G.players)if(isFoe(mp,q)&&Math.hypot(q.x-wx,q.y-wy)<90){k='enemy';wx=q.x;wy=q.y;break;}
 if(k==='go'){for(const c of G.chests||[])if(!c.opened&&Math.hypot(c.x-wx,c.y-wy)<80){k='loot';wx=c.x;wy=c.y;break;}
  if(k==='go')for(const w of G.worbs||[])if(Math.hypot(w.x-wx,w.y-wy)<70){k='loot';wx=w.x;wy=w.y;break;}}
 if(mp.down){k='help';wx=mp.x;wy=mp.y;}
 addPing(mp.name,mp.team,mp.id,wx,wy,k);
 if(net){const m={t:'ping',x:Math.round(wx),y:Math.round(wy),k};if(net.isHost)relayPing(mp.id,mp.name,mp.team,m);else if(net.hostConn)try{net.hostConn.send(m);}catch(e){}}}
function relayPing(id,n,team,m){if(!TM())return;for(const [cid,c] of Object.entries(net.conns)){if(cid===id)continue;const cp=G.players.find(q=>q.id===cid);if(!cp||cp.team!==team)continue;try{c.send({t:'ping',x:m.x,y:m.y,k:m.k,n,team,id});}catch(e){}}}
function addPing(n,team,id,x,y,k){const mp=me();if(!mp||!PINGK[k])return;if(id!==myId&&!(TM()&&team===mp.team))return;
 const mine=__pings.filter(p=>p.id===id);if(mine.length>=2)__pings.splice(__pings.indexOf(mine[0]),1);
 __pings.push({x,y,k,n,id,t:performance.now()});const K=PINGK[k];chatPush(K[0]+' '+n,K[1]);if(k==='enemy'&&id!==myId)voice('war_look_out');else if(k==='help'&&id!==myId)voice('war_medic');(play3E(k==='enemy'?SEV3.pingE:SEV3.ping))||play2('metalClick',.5,k==='enemy'?.8:1.3)||sfx('chat');}
function drawPings(){if(!__pings.length)return;const now=performance.now();__pings=__pings.filter(p=>now-p.t<7000);
 for(const p of __pings){if(!inView(p.x,p.y,120))continue;const K=PINGK[p.k],a=now-p.t,pu=(a%900)/900;ctx.save();
  ctx.globalAlpha=.85*(1-pu);ctx.strokeStyle=K[2];ctx.lineWidth=4;ctx.beginPath();ctx.arc(p.x,p.y,14+pu*46,0,TAU);ctx.stroke();
  const g=ctx.createLinearGradient(0,p.y,0,p.y-260);g.addColorStop(0,K[2]+'99');g.addColorStop(1,K[2]+'00');ctx.globalAlpha=1;ctx.fillStyle=g;ctx.fillRect(p.x-5,p.y-260,10,260);
  ctx.font='26px sans-serif';ctx.textAlign='center';ctx.fillText(K[0],p.x,p.y-34);
  ctx.font='16px Bangers, Impact, sans-serif';ctx.lineWidth=4;ctx.strokeStyle=INK;ctx.strokeText(K[1]+' · '+p.n,p.x,p.y-62);ctx.fillStyle=K[2];ctx.fillText(K[1]+' · '+p.n,p.x,p.y-62);ctx.restore();}}
/* ekran kenarı: ping + takım arkadaşı okları (ekran koordinatı) */
function edgeMark(wx,wy,col,label,icon){const sx=(wx-cam.x)*ZM,sy=(wy-cam.y)*ZM;if(sx>-10&&sx<W+10&&sy>-10&&sy<H+10)return;
 const cx=clamp(sx,34,W-34),cy=clamp(sy,74,H-70),a=Math.atan2(sy-H/2,sx-W/2);ctx.save();ctx.translate(cx,cy);
 ctx.save();ctx.rotate(a);ctx.fillStyle=col;ctx.strokeStyle=INK;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(16,0);ctx.lineTo(-6,-11);ctx.lineTo(-6,11);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
 ctx.font='15px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';if(icon)ctx.fillText(icon,0,-22);
 ctx.font='12px Bangers, Impact, sans-serif';ctx.lineWidth=3;ctx.strokeStyle=INK;ctx.strokeText(label,0,22);ctx.fillStyle=col;ctx.fillText(label,0,22);ctx.restore();}
function drawSquadHud(){const mp=me();if(!G||!mp)return;const now=performance.now();
 for(const p of __pings){const K=PINGK[p.k];edgeMark(p.x,p.y,K[2],Math.round(Math.hypot(p.x-mp.x,p.y-mp.y)/10)+'m',K[0]);}
 if(TM())for(const p of G.players)if(p!==mp&&p.alive&&p.team===mp.team)edgeMark(p.x,p.y,p.down?'#ff9f1c':'#7CFC9A',(p.down?'⬇ ':'')+p.name.slice(0,10),'');
 /* takım listesi */
 let el=document.getElementById('sqd');if(!el){el=document.createElement('div');el.id='sqd';document.body.appendChild(el);}
 if(!TM()||G.over){el.hidden=true;return;}el.hidden=false;
 if(now-(el._t||0)>220){el._t=now;const ms=G.players.filter(p=>p!==mp&&p.team===mp.team);
  el.innerHTML=ms.slice(0,4).map(p=>`<div class="sm ${!p.alive?'ded':p.down?'dn':''}"><img src="${heroAvatar(p.hero)}" alt=""><span>${esc(p.name.slice(0,12))}${!p.alive?' ☠':p.down?' ⬇':''}</span><i style="width:${p.alive?Math.max(0,Math.min(100,p.hp/p.maxHp*100)):0}%"></i>${p.down?`<em style="width:${Math.min(100,(p.revT||0)/3*100)}%"></em>`:''}</div>`).join('');}}
/* yerdeki oyuncu + takım arkadaşı işareti (dünya) */
function drawSquadWorld(){const mp=me();if(!G||!mp)return;const now=performance.now();
 for(const p of G.players){if(!p.alive||!inView(p.x,p.y,90))continue;
  if(mate(mp,p)){ctx.save();ctx.strokeStyle='#7CFC9A';ctx.lineWidth=3;ctx.globalAlpha=.8;ctx.beginPath();ctx.ellipse(p.x,p.y+pr(p)*.85,pr(p)*.9,pr(p)*.35,0,0,TAU);ctx.stroke();
   ctx.fillStyle='#7CFC9A';ctx.beginPath();ctx.moveTo(p.x,p.y-pr(p)-46);ctx.lineTo(p.x-7,p.y-pr(p)-56);ctx.lineTo(p.x+7,p.y-pr(p)-56);ctx.closePath();ctx.fill();ctx.restore();}
  if(p.down){ctx.save();ctx.globalAlpha=.5+.3*Math.sin(now/200);ctx.fillStyle='#FF3B4E';ctx.fillRect(p.x-5,p.y-17,10,34);ctx.fillRect(p.x-17,p.y-5,34,10);ctx.restore();
   ctx.save();ctx.fillStyle='#0a0912';ctx.fillRect(p.x-30,p.y+pr(p)+16,60,7);ctx.fillStyle='#ff9f1c';ctx.fillRect(p.x-30,p.y+pr(p)+16,60*clamp(p.hp/(p.maxHp*.6),0,1),7);
   if((p.revT||0)>0){ctx.strokeStyle='#7CFC9A';ctx.lineWidth=5;ctx.beginPath();ctx.arc(p.x,p.y,pr(p)+18,-Math.PI/2,-Math.PI/2+TAU*Math.min(1,p.revT/3));ctx.stroke();}
   ctx.font='14px Bangers, Impact, sans-serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle=INK;const t=(p.revT||0)>0?'✚ KALDIRILIYOR':'⬇ YERDE';ctx.strokeText(t,p.x,p.y+pr(p)+38);ctx.fillStyle=(p.revT||0)>0?'#7CFC9A':'#ff9f1c';ctx.fillText(t,p.x,p.y+pr(p)+38);ctx.restore();}}}
/* ---------- hızlı sohbet (C / 💬) ---------- */
const QCHAT=['🆘 Yardım!','⬇ Beni kaldır!','🏃 Geliyorum','⚠ Dikkat, düşman!','📦 Loot buldum','🔙 Geri çekil','🎯 Hedefi vur','👍 Tamam'];
function toggleQC(force){let el=document.getElementById('qc');if(!el){el=document.createElement('div');el.id='qc';el.hidden=true;el.innerHTML=QCHAT.map((t,i)=>`<button data-q="${i}">${t}</button>`).join('')+'<button data-q="w">⌨ Yaz...</button>';document.body.appendChild(el);
  el.querySelectorAll('button').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(b.dataset.q==='w')openTyping();else chatLocal(QCHAT[+b.dataset.q],true);el.hidden=true;}));}
 el.hidden=force!==undefined?!force:!el.hidden;}
/* ---------- ölüm özeti ---------- */
function recapHTML(mp){const now=performance.now(),logs=(mp.dlog||[]).filter(x=>now-x[4]<10000),by={};let tot=0;
 for(const x of logs){const k=x[0];(by[k]=by[k]||{n:k,h:x[1],w:x[2],d:0}).d+=x[3];tot+=x[3];}
 const rows=Object.values(by).sort((a,b)=>b.d-a.d).slice(0,5),mx=Math.max(1,...rows.map(r=>r.d));
 const kn=mp.lastDmg&&mp.lastDmg.n?mp.lastDmg.n:(rows[0]?rows[0].n:'Bilinmiyor'),kp=G.players.find(q=>q.name===kn&&q!==mp),kr=by[kn]||rows[0]||{};
 const hn=kp?(HEROES[kp.hero]||{}).n:(HEROES[kr.h]||{}).n,wn=kp&&kp.weapon&&WEAPONS[kp.weapon]?WEAPONS[kp.weapon]:(kr.w&&WEAPONS[kr.w]?WEAPONS[kr.w]:null);
 return `<div class="recap"><div class="rk">☠ <b>${esc(kn)}</b>${hn?` <span>· ${esc(hn)}</span>`:''}${wn?` <span>· ${wn.em} ${esc(wn.n)}</span>`:''}</div>
 ${kp&&kp.alive?`<div class="dim">Onun kalan canı: <b style="color:#ff9f9f">${Math.round(kp.hp)} / ${kp.maxHp}</b></div>`:''}
 ${rows.length?`<div class="rl">${rows.map(r=>`<div class="rr"><span>${esc(r.n)}</span><i style="width:${r.d/mx*100}%"></i><b>${Math.round(r.d)}</b></div>`).join('')}</div><div class="dim">Son 10 saniyede ${Math.round(tot)} hasar aldın</div>`:''}</div>`;}
/* ---------- ses radarı: yakındaki ayak sesleri ve atışların yönü ---------- */
function drawRadar(){const mp=me();if(!G||!mp||!mp.alive||mp.plane||mp.dive>0)return;const now=performance.now(),B=24,bk=new Array(B).fill(0),br=new Array(B).fill(0);let any=false;
 for(const p of G.players){if(!isFoe(mp,p))continue;const dx=p.x-mp.x,dy=p.y-mp.y,d=Math.hypot(dx,dy);const mv=Math.hypot(p.x-(p._rx??p.x),p.y-(p._ry??p.y));p._rx=p.x;p._ry=p.y;
  if(d>650||d<10||(inView(p.x,p.y,0)&&!hiddenInside(p.x,p.y)))continue;if(mv<.6)continue;const i=((Math.round(Math.atan2(dy,dx)/TAU*B)%B)+B)%B;bk[i]=Math.max(bk[i],1-d/650);any=true;}
 for(const b of G.bolts){if(b.from===myId||(TM()&&b.team===mp.team))continue;const dx=b.x-mp.x,dy=b.y-mp.y,d=Math.hypot(dx,dy);if(d>950||inView(b.x,b.y,0))continue;const i=((Math.round(Math.atan2(dy,dx)/TAU*B)%B)+B)%B;br[i]=Math.max(br[i],1-d/950);any=true;}
 if(!any)return;const cx=(mp.x-cam.x)*ZM,cy=(mp.y-cam.y)*ZM,R=pr(mp)*ZM+58;ctx.save();ctx.lineCap='round';
 for(let i=0;i<B;i++){const a=i/B*TAU;if(br[i]>0){ctx.globalAlpha=.35+.6*br[i];ctx.strokeStyle='#FF3B4E';ctx.lineWidth=7;ctx.beginPath();ctx.arc(cx,cy,R+8,a-.11,a+.11);ctx.stroke();}
  if(bk[i]>0){ctx.globalAlpha=.25+.55*bk[i];ctx.strokeStyle='#ffffff';ctx.lineWidth=4;ctx.beginPath();ctx.arc(cx,cy,R,a-.09,a+.09);ctx.stroke();}}ctx.restore();}


/* ---------- ARAÇLAR: Motosiklet 🏍 (2), Araba 🚗 (4), Quinjet ✈ (4) — F ile bin / in ---------- */
const VEH={bike:{n:'MOTOSİKLET',em:'🏍',seats:2,hp:180,max:520,acc:950,turn:7.5,r:24,fly:false},
 car:{n:'ARABA',em:'🚗',seats:4,hp:340,max:440,acc:760,turn:5.2,r:30,fly:false},
 jet:{n:'QUINJET',em:'✈',seats:4,hp:420,max:460,acc:460,turn:4.2,r:46,fly:true}};
const SEAT_OFF={bike:[[-10,0],[10,0]],car:[[-16,-11],[16,-11],[-16,11],[16,11]],jet:[[10,0],[-14,-14],[-14,14],[-30,0]]};
let fSeq=0;
function vehById(id){return G&&G.vehicles?G.vehicles.find(v=>v.id===id):null;}
function spawnVehicles(){if(!G)return;G.vehicles=[];let n=0;const roads=(G.roads||[]).filter(r=>r.w*r.h>4000);
 const clear=(x,y,m)=>!houseAt(x,y)&&!(G.houses||[]).some(h=>x>h.x-m&&x<h.x+h.w+m&&y>h.y-m&&y<h.y+h.h+m)&&!(G.ores||[]).some(o=>o.hp>0&&Math.hypot(x-o.x,y-o.y)<o.r+m);
 const spot=k=>{for(let i=0;i<60;i++){let x,y,a=Math.random()*TAU;
  if(roads.length&&Math.random()<.75){const r=roads[(Math.random()*roads.length)|0];x=r.x+r.w*(.15+.7*Math.random());y=r.y+r.h*(.15+.7*Math.random());a=r.w>r.h?(Math.random()<.5?0:Math.PI):(Math.random()<.5?Math.PI/2:-Math.PI/2);}
  else{x=200+Math.random()*(WORLD-400);y=200+Math.random()*(WORLD-400);}
  if(clear(x,y,k==='jet'?90:60))return{x,y,a};}
  return{x:WORLD/2+rnd(-300,300),y:WORLD/2+rnd(-300,300),a:0};};
 const nb=clamp(Math.round(WORLD/700),6,14),nc=clamp(Math.round(WORLD/1400),3,8);
 for(let i=0;i<nb;i++){const s=spot('bike');G.vehicles.push({id:'v'+(n++),k:'bike',x:s.x,y:s.y,a:s.a,v:0,hp:VEH.bike.hp,occ:[]});}
 for(let i=0;i<nc;i++){const s=spot('car');G.vehicles.push({id:'v'+(n++),k:'car',x:s.x,y:s.y,a:s.a,v:0,hp:VEH.car.hp,occ:[]});}
 if(G.br){const nj=clamp(Math.round(WORLD/3200),2,4);for(let i=0,t=0;i<nj&&t<200;t++){const s=spot('jet');G.vehicles.push({id:'v'+(n++),k:'jet',x:s.x,y:s.y,a:s.a,v:0,hp:VEH.jet.hp,occ:[]});i++;}}}
/* bin / in (sunucu/solo) */
function toggleVeh(p){if(!G||!G.vehicles||!p||!p.alive||p.plane||p.dive>0||p.down)return;
 if(p.veh){const v=vehById(p.veh);exitVeh(p,v);return;}
 let best=null,bd=1e9;for(const v of G.vehicles){if(v.hp<=0)continue;const d=Math.hypot(v.x-p.x,v.y-p.y);if(d>VEH[v.k].r+95||d>=bd)continue;
  if(v.occ.length>=VEH[v.k].seats)continue;if(v.occ.some(id=>{const q=G.players.find(z=>z.id===id);return q&&TM()&&!mate(p,q);}))continue;best=v;bd=d;}
 if(!best){if(p.id===myId)toast('Yakında boş araç yok');return;}
 best.occ.push(p.id);p.veh=best.id;p.drv=best.occ[0]===p.id;p.healT=0;p.dashT=0;p.lunge=null;
 if(p.id===myId){play3E(SEV3.vIn)||sfx(best.k==='jet'?'over':'dash');toast(VEH[best.k].em+' '+VEH[best.k].n+(p.drv?' — sürüyorsun · SHIFT/💨 nitro · ateş edebilirsin · F: in':' — yolcusun, ateş edebilirsin (F: in)'));}}
function exitVeh(p,v){if(p.id===myId&&p.veh)play3E(SEV3.vOut);p.veh=null;p.drv=false;p.inJet=false;if(v){v.occ=v.occ.filter(id=>id!==p.id);const a=v.a+Math.PI/2,o=VEH[v.k].r+26;
  let nx=clamp(v.x+Math.cos(a)*o,40,WORLD-40),ny=clamp(v.y+Math.sin(a)*o,40,WORLD-40);if(houseAt(nx,ny)){nx=clamp(v.x-Math.cos(a)*o,40,WORLD-40);ny=clamp(v.y-Math.sin(a)*o,40,WORLD-40);}
  p.x=nx;p.y=ny;p.vx=Math.cos(v.a)*v.v*.3;p.vy=Math.sin(v.a)*v.v*.3;if(v.k==='jet')p.ifr=Math.max(p.ifr||0,.6);
  if(v.occ.length&&!v.occ.some(id=>{const q=G.players.find(z=>z.id===id);return q&&q.drv;})){const q=G.players.find(z=>z.id===v.occ[0]);if(q)q.drv=true;}}}
function destroyVeh(v,from){if(v.dead)return;v.dead=true;v.hp=0;const occ=v.occ.slice();
 for(const id of occ){const q=G.players.find(z=>z.id===id);if(q){exitVeh(q,v);q.hurt=.3;}}
 v.occ=[];fx('boom',v.x,v.y,VEH[v.k].r*2.6,'#ff7a3d',0,0,.7,'');
 const auth=!net||net.isHost;if(auth){const fp=from||{id:'_',team:-9,upg:{}};for(const id of occ){const q=G.players.find(z=>z.id===id);if(q&&q.alive)damage(q,v.k==='jet'?35:20,from&&from.alive?from:null);}aoe(fp,v.x,v.y,VEH[v.k].r*2.2,25,{knock:300});}
 const mp=me();if(mp&&Math.hypot(mp.x-v.x,mp.y-v.y)<1000)sfx('drop',{v:.7});
 setTimeout(()=>{if(G&&G.vehicles){const i=G.vehicles.indexOf(v);if(i>=0)G.vehicles.splice(i,1);}},400);}
/* hasarı araç emer (jet tamamen, motor %35) — damage() içinden */
function vehAbsorb(t,d,from){const v=vehById(t.veh);if(!v||v.dead)return d;
 if(v.k==='jet'){v.hp-=d;v.hit=performance.now();if(v.hp<=0)destroyVeh(v,from);return 0;}
 v.hp-=d*.35;v.hit=performance.now();if(v.hp<=0)destroyVeh(v,from);return d;}
function vehPush(v,r){if(!G.houses)return false;let hit=false;
 for(const hs of G.houses)for(const w of houseWalls(hs)){const nx=clamp(v.x,w[0],w[0]+w[2]),ny=clamp(v.y,w[1],w[1]+w[3]),dx=v.x-nx,dy=v.y-ny,d2=dx*dx+dy*dy;
  if(d2<r*r&&d2>.001){const d=Math.sqrt(d2),pu=(r-d)/d;v.x+=dx*pu;v.y+=dy*pu;hit=hit||{x:0,y:0};hit.x+=dx/d;hit.y+=dy/d;}}if(hit){const m=Math.hypot(hit.x,hit.y)||1;hit.x/=m;hit.y/=m;}return hit;}
/* sunucu/solo: araç fiziği + çarpma + bot kullanımı */
function vehTick(dt){if(!G||!G.vehicles)return;const auth=!net||net.isHost;
 for(const v of G.vehicles){if(v.dead)continue;const K=VEH[v.k];
  v.occ=v.occ.filter(id=>{const q=G.players.find(z=>z.id===id);if(!q||!q.alive||q.down||q.veh!==v.id){if(q&&q.veh===v.id){q.veh=null;q.drv=false;q.inJet=false;}return false;}return true;});
  if(!auth)continue;
  const dr=v.occ.length?G.players.find(z=>z.id===v.occ[0]):null;if(dr&&!dr.drv){dr.drv=true;}
  let ix=0,iy=0;if(dr&&dr.drv){ix=dr.inp.x||0;iy=dr.inp.y||0;}const im=Math.hypot(ix,iy);
  v.bt=Math.max(0,(v.bt||0)-dt);v.bcd=Math.max(0,(v.bcd||0)-dt);const bm=v.bt>0?1.45:1;
  if(im>.15){const ta=Math.atan2(iy,ix);let da=ta-v.a;while(da>Math.PI)da-=TAU;while(da<-Math.PI)da+=TAU;const tr=K.turn*(v.v<120?1.6:1);v.a+=clamp(da,-tr*dt,tr*dt);
   const want=K.max*bm*Math.min(1,im*1.2)*(Math.abs(da)>1.7?.55:1);v.v+=clamp(want-v.v,-K.acc*2*dt,K.acc*(v.bt>0?2:1)*dt);
   if(v.bt>0&&Math.random()<.8)parts.push({x:v.x-Math.cos(v.a)*K.r*1.2,y:v.y-Math.sin(v.a)*K.r*1.2,vx:-Math.cos(v.a)*200+rnd(-30,30),vy:-Math.sin(v.a)*200+rnd(-30,30),l:.3,c:Math.random()<.5?'#ff9f1c':'#ffd34d',r:rnd(3,6)});}
  else v.v=Math.max(0,v.v-K.acc*2.2*dt);
  if(dr)dr.vdist=(dr.vdist||0)+v.v*dt;v.x=clamp(v.x+Math.cos(v.a)*v.v*dt,40,WORLD-40);v.y=clamp(v.y+Math.sin(v.a)*v.v*dt,40,WORLD-40);
  if(!K.fly){const pn=vehPush(v,K.r);if(pn){const dx=Math.cos(v.a),dy=Math.sin(v.a),dot=dx*pn.x+dy*pn.y;if(dot<-.1){const tx=dx-pn.x*dot,ty=dy-pn.y*dot;if(Math.hypot(tx,ty)>.25)v.a=Math.atan2(ty,tx);v.v*=.82;}}
   for(const o of G.ores||[]){if(o.hp<=0)continue;const dx=v.x-o.x,dy=v.y-o.y,d=Math.hypot(dx,dy),mn=o.r+K.r*.8;if(d<mn&&d>.01){v.x=o.x+dx/d*mn;v.y=o.y+dy/d*mn;v.v*=.5;}}
   if(v.v>260&&dr){v.rh=v.rh||{};const now=performance.now();for(const q of G.players){if(!isFoe(dr,q)||q.veh)continue;if(Math.hypot(q.x-v.x,q.y-v.y)>K.r+pr(q))continue;if(now-(v.rh[q.id]||0)<700)continue;v.rh[q.id]=now;
     damage(q,18+v.v*.05,dr);if(q.alive){q.vx+=Math.cos(v.a)*v.v*.9;q.vy+=Math.sin(v.a)*v.v*.9;q.stunT=Math.max(q.stunT||0,.4);}v.hp-=10;v.v*=.7;if(v.hp<=0)destroyVeh(v,null);}}}
  if(G.zone&&!v.occ.length){const d=Math.hypot(v.x-G.zone.x,v.y-G.zone.y);if(d>G.zone.r+200&&G.zone.ph>=3){v.hp-=dt*6;if(v.hp<=0)destroyVeh(v,null);}}}
 /* botlar: araç kullanımı — BR'de bölge rotasyonu, diğer modlarda taktiksel binme */
 if(auth)for(const b of G.players){if(!b.bot||!b.alive||b.plane||b.dive>0||b.down)continue;botVeh(b,dt);}}
/* bot araç AI: BR'de bölge dışına rotasyon, diğer modlarda boş araçları taktiksel kullanır */
function botVeh(b,dt){if(!G.vehicles||!G.vehicles.length)return;b._vT=(b._vT||0)-dt;
 const foeNear=()=>{let nf=1e9;for(const q of G.players)if(isFoe(b,q)&&!q.veh)nf=Math.min(nf,Math.hypot(q.x-b.x,q.y-b.y));return nf;};
 if(b.veh){const v=vehById(b.veh);if(!v||v.dead)return;
  if(v.hp<45||(G.zone&&Math.hypot(b.x-G.zone.x,b.y-G.zone.y)<G.zone.r*.35)){exitVeh(b,v);b._comm=null;return;}
  if(G.zone){const zd=Math.hypot(b.x-G.zone.x,b.y-G.zone.y),nf=foeNear();if((zd<G.zone.r*.6&&nf<340)||zd<G.zone.r*.3){exitVeh(b,v);b._comm=null;return;}}
  else if(foeNear()<170&&v.k!=='jet'){exitVeh(b,v);b._comm=null;}return;}
 /* binmek için uygun mu */
 if(G.zone){if(Math.hypot(b.x-G.zone.x,b.y-G.zone.y)<Math.max(500,G.zone.r*.7))return;}
 else if(foeNear()<430&&Math.random()<.75)return;
 /* hedef araç: yoldaki ya da yeni bulunan */
 let bv=b._comm?vehById(b._comm):null;if(bv&&bv.dead)bv=null;
 if(!bv&&b._vT<=0){b._vT=.9+Math.random()*.9;let bd=1e9;
  for(const v of G.vehicles){if(v.dead)continue;const d=Math.hypot(v.x-b.x,v.y-b.y);if(d>760||d>=bd)continue;
   if(v.occ.length>=VEH[v.k].seats)continue;
   if(v.occ.some(id=>{const q=G.players.find(z=>z.id===id);return q&&TM()&&!mate(b,q);}))continue;bd=d;bv=v;}}
 if(!bv)return;b._comm=bv.id;const d=Math.hypot(bv.x-b.x,bv.y-b.y);
 if(d<=VEH[bv.k].r+70){toggleVeh(b);b._comm=null;return;}
 const a=Math.atan2(bv.y-b.y,bv.x-b.x);b.inp.x=Math.cos(a);b.inp.y=Math.sin(a);b.inp.atk=false;b.aim={x:bv.x,y:bv.y};}
/* her oyuncu güncellemesinin sonunda: araçtaysa koltuğa oturt */
function vehSeat(p){const v=vehById(p.veh);if(!v||v.dead){p.veh=null;p.drv=false;p.inJet=false;return;}
 const i=Math.max(0,v.occ.indexOf(p.id)),K=VEH[v.k];const s=(SEAT_OFF[v.k]||[[0,0]])[i]||[0,0],ox=Math.cos(v.a)*s[0]-Math.sin(v.a)*s[1],oy=Math.sin(v.a)*s[0]+Math.cos(v.a)*s[1];
 p.x=(v.rx??v.x)+ox;p.y=(v.ry??v.y)+oy;p.vx=Math.cos(v.a)*v.v;p.vy=Math.sin(v.a)*v.v;p.inJet=K.fly;if(p.drv)p.face=v.a;p.healT=0;}
/* çizim */
function drawVehLow(){if(!G||!G.vehicles)return;const mp=me(),now=performance.now();
 for(const v of G.vehicles){if((v.k!=='bike'&&v.k!=='car')||!inView(v.rx??v.x,v.ry??v.y,60))continue;const x=v.rx??v.x,y=v.ry??v.y;ctx.save();ctx.translate(x,y);ctx.rotate(v.ra??v.a);
  ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();ctx.ellipse(3,5,v.k==='car'?36:30,v.k==='car'?15:12,0,0,TAU);ctx.fill();
  if(v.k==='car'){
   ctx.fillStyle='#15131d';ctx.fillRect(-32,-17,9,34);ctx.fillRect(23,-17,9,34);
   ctx.fillStyle=v.hit&&now-v.hit<120?'#fff':'#3d7bff';ctx.strokeStyle=INK;ctx.lineWidth=3;
   ctx.beginPath();ctx.moveTo(-31,-13);ctx.lineTo(14,-13);ctx.lineTo(25,-8);ctx.lineTo(29,0);ctx.lineTo(25,8);ctx.lineTo(14,13);ctx.lineTo(-31,13);ctx.closePath();ctx.fill();ctx.stroke();
   ctx.fillStyle='rgba(170,215,255,.55)';ctx.beginPath();ctx.moveTo(-8,-9);ctx.lineTo(9,-9);ctx.lineTo(17,-4);ctx.lineTo(17,4);ctx.lineTo(9,9);ctx.lineTo(-8,9);ctx.closePath();ctx.fill();
   ctx.fillStyle='#fff8c4';ctx.fillRect(24,-10,4,4);ctx.fillRect(24,6,4,4);
  }else{
  ctx.fillStyle='#15131d';ctx.fillRect(-28,-5,14,10);ctx.fillRect(14,-5,14,10);
  ctx.fillStyle=v.hit&&now-v.hit<120?'#fff':'#FF3B4E';ctx.strokeStyle=INK;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-18,-8);ctx.lineTo(10,-9);ctx.lineTo(20,0);ctx.lineTo(10,9);ctx.lineTo(-18,8);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#FFD34D';ctx.fillRect(-12,-3,18,6);ctx.fillStyle='#c0c8d8';ctx.fillRect(12,-12,3,24);
  ctx.fillStyle='#fff8c4';ctx.beginPath();ctx.arc(22,0,3,0,TAU);ctx.fill();}
  if(v.v>60){ctx.globalAlpha=.35;ctx.fillStyle='#fff3b0';ctx.beginPath();ctx.moveTo(24,0);ctx.lineTo(130,-36);ctx.lineTo(130,36);ctx.closePath();ctx.fill();ctx.globalAlpha=1;
   for(let i=0;i<2;i++)if(Math.random()<.5)parts.push({x:x-Math.cos(v.a)*30,y:y-Math.sin(v.a)*30,vx:rnd(-20,20),vy:rnd(-20,20),l:.35,c:'rgba(160,150,170,.45)',r:rnd(3,6)});}
  ctx.restore();vehBar(v,x,y-30);vehPrompt(v,x,y,mp);}}
function drawVehHigh(){if(!G||!G.vehicles)return;const mp=me(),now=performance.now();
 for(const v of G.vehicles){if(v.k!=='jet'||!inView(v.rx??v.x,v.ry??v.y,140))continue;const x=v.rx??v.x,y=v.ry??v.y,hov=v.occ.length?1:0,alt=hov?26+Math.sin(now/300)*3:4;
  ctx.save();ctx.fillStyle='rgba(0,0,0,'+(hov?.22:.32)+')';ctx.translate(x+alt*.8,y+alt);ctx.rotate(v.ra??v.a);ctx.beginPath();ctx.moveTo(52,0);ctx.lineTo(-30,-46);ctx.lineTo(-40,0);ctx.lineTo(-30,46);ctx.closePath();ctx.fill();ctx.restore();
  ctx.save();ctx.translate(x,y);ctx.rotate(v.ra??v.a);const hit=v.hit&&now-v.hit<120;
  ctx.fillStyle=hit?'#fff':'#1d2433';ctx.strokeStyle=INK;ctx.lineWidth=3.5;
  ctx.beginPath();ctx.moveTo(56,0);ctx.lineTo(10,-12);ctx.lineTo(-26,-48);ctx.lineTo(-40,-44);ctx.lineTo(-30,-12);ctx.lineTo(-44,-10);ctx.lineTo(-44,10);ctx.lineTo(-30,12);ctx.lineTo(-40,44);ctx.lineTo(-26,48);ctx.lineTo(10,12);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#4da3ff';ctx.fillRect(-24,-40,20,6);ctx.fillRect(-24,34,20,6);
  ctx.fillStyle='#9adcff';ctx.beginPath();ctx.moveTo(44,0);ctx.lineTo(18,-7);ctx.lineTo(8,0);ctx.lineTo(18,7);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#FFD34D';ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.save();ctx.rotate(Math.PI/2);ctx.fillText('A',0,14);ctx.restore();
  if(hov){ctx.globalCompositeOperation='lighter';ctx.fillStyle='rgba(120,190,255,'+(.5+.3*Math.random())+')';ctx.beginPath();ctx.arc(-46,-6,6+Math.random()*3,0,TAU);ctx.arc(-46,6,6+Math.random()*3,0,TAU);ctx.fill();ctx.globalCompositeOperation='source-over';}
  ctx.restore();
  if(v.occ.length){ctx.save();ctx.font='13px Bangers, Impact, sans-serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle=INK;const nm=v.occ.map(id=>{const q=G.players.find(z=>z.id===id);return q?q.name.slice(0,8):'';}).join(' · ');
   const fr=v.occ.some(id=>id===myId)||v.occ.some(id=>{const q=G.players.find(z=>z.id===id);return q&&mate(mp,q);});ctx.strokeText(nm,x,y-62);ctx.fillStyle=fr?'#7CFC9A':'#ff9f9f';ctx.fillText(nm,x,y-62);ctx.restore();}
  vehBar(v,x,y-52);vehPrompt(v,x,y,mp);}}
function vehBar(v,x,y){const K=VEH[v.k];if(v.hp>=K.hp&&!v.occ.length)return;ctx.fillStyle='#0a0912';ctx.fillRect(x-26,y,52,6);ctx.fillStyle=v.hp/K.hp>.4?'#9adcff':'#ff5b6e';ctx.fillRect(x-26,y,52*clamp(v.hp/K.hp,0,1),6);}
function vehPrompt(v,x,y,mp){if(!mp||mp.veh||!mp.alive||mp.plane||mp.dive>0)return;const K=VEH[v.k];if(Math.hypot(mp.x-x,mp.y-y)>K.r+95||v.occ.length>=K.seats)return;
 ctx.save();ctx.font='15px Bangers, Impact, sans-serif';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle=INK;const t=(document.body.classList.contains('touch')?'🚗':'F')+' — '+K.n+'\'E BİN';ctx.strokeText(t,x,y+K.r+22);ctx.fillStyle='#FFD34D';ctx.fillText(t,x,y+K.r+22);ctx.restore();}
/* motor sesi (sadece kendi aracın) */
let __eng=null;
function engineTick(){const mp=me(),v=mp&&mp.veh?vehById(mp.veh):null;const a=__ac;
 if(!v||!a||__muted()||!G||G.over){if(__eng){try{__eng.g.gain.setTargetAtTime(0,a.currentTime,.1);const e=__eng;setTimeout(()=>{try{e.o.stop();e.o2.stop();}catch(x){}},400);}catch(x){}__eng=null;}return;}
 if(!__eng){const o=a.createOscillator(),o2=a.createOscillator(),f=a.createBiquadFilter(),g=a.createGain();o.type='sawtooth';o2.type='square';f.type='lowpass';f.frequency.value=700;g.gain.value=0;
  o.connect(f);o2.connect(f);f.connect(g);g.connect(__master);o.start();o2.start();__eng={o,o2,f,g,k:v.k};}
 const sp=Math.min(1,(v.v||Math.hypot(mp.vx||0,mp.vy||0))/VEH[v.k].max),t=a.currentTime;
 if(v.k==='jet'){__eng.o.frequency.setTargetAtTime(110+sp*90,t,.1);__eng.o2.frequency.setTargetAtTime(55+sp*40,t,.1);__eng.f.frequency.setTargetAtTime(500+sp*900,t,.1);}
 else{__eng.o.frequency.setTargetAtTime(48+sp*120,t,.08);__eng.o2.frequency.setTargetAtTime(24+sp*60,t,.08);__eng.f.frequency.setTargetAtTime(380+sp*700,t,.08);}
 __eng.g.gain.setTargetAtTime(.035+sp*.03,t,.1);}
/* istemci: araç konumlarını yumuşat */
function vehLerp(dt){if(!G||!G.vehicles)return;for(const p of G.players)if(!p.veh)p.inJet=false;for(const v of G.vehicles)for(const id of v.occ){const q=G.players.find(z=>z.id===id);if(q)q.inJet=v.k==='jet';}const k=1-Math.exp(-12*dt);for(const v of G.vehicles){if(v.rx===undefined){v.rx=v.x;v.ry=v.y;v.ra=v.a;continue;}
 if(Math.hypot(v.rx-v.x,v.ry-v.y)>300){v.rx=v.x;v.ry=v.y;}v.rx+=(v.x-v.rx)*k;v.ry+=(v.y-v.ry)*k;let da=v.a-v.ra;while(da>Math.PI)da-=TAU;while(da<-Math.PI)da+=TAU;v.ra+=da*k;}}

function vehPress(){if(!G||G.over||G.spectating)return;fSeq++;if(!net||net.isHost)toggleVeh(me());}
function vehHud(){const b=document.getElementById('vehBtn');if(!b)return;const mp=me();let show=false,txt='🚗';
 if(G&&G.vehicles&&mp&&mp.alive&&!mp.plane&&!(mp.dive>0)){if(mp.veh){show=true;txt='⏏';}else for(const v of G.vehicles){const K=VEH[v.k];if(!v.dead&&v.occ.length<K.seats&&Math.hypot(v.x-mp.x,v.y-mp.y)<K.r+95){show=true;txt=K.em;break;}}}
 b.classList.toggle('show',show);if(b.textContent!==txt)b.textContent=txt;
 if(mp&&mp.veh){const v=vehById(mp.veh);if(v){const K=VEH[v.k],x=W/2-(W<760?150:250),y=H-(W<760?54:44);ctx.save();ctx.font='12px Bangers, Impact, sans-serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle=INK;
  const t=K.em+' '+K.n+' · '+Math.round(v.hp)+'/'+K.hp;ctx.strokeText(t,x,y-34);ctx.fillStyle='#9adcff';ctx.fillText(t,x,y-34);ctx.fillStyle='#0a0912';ctx.fillRect(x-40,y-26,80,8);ctx.fillStyle=v.hp/K.hp>.4?'#9adcff':'#ff5b6e';ctx.fillRect(x-40,y-26,80*clamp(v.hp/K.hp,0,1),8);
  ctx.font='20px Bangers, Impact, sans-serif';const sp=Math.round((v.v||0)/4);ctx.strokeText(sp+' km/s',x,y);ctx.fillStyle='#fff';ctx.fillText(sp+' km/s',x,y);ctx.restore();}}}


/* ---------- SEZON PASS · DOLAP (kozmetik) · GÜNLÜK GÖREVLER · site puanı kuyruğu ---------- */
/* sitenin sezonu ile aynı takvim: 31 Eki 2026 21:00 UTC'den itibaren 28 günlük sezonlar */
const SZ_ANCHOR=Date.UTC(2026,9,31,21,0,0),SZ_LEN=28*864e5,SZ_TIER=300,SZ_MAX=30;
function szNow(){const no=Math.max(1,Math.floor((Date.now()-SZ_ANCHOR)/SZ_LEN)+1);return{no,id:'S'+String(no).padStart(2,'0'),end:SZ_ANCHOR+no*SZ_LEN};}
const COS={
 trail:{fire:{n:'Alev İzi',em:'🔥'},ice:{n:'Buz İzi',em:'❄️'},web:{n:'Ağ İzi',em:'🕸️'},bolt:{n:'Şimşek İzi',em:'⚡'},cosmic:{n:'Kozmik Toz',em:'✨'},gold:{n:'Altın Toz',em:'🪙'},stones:{n:'Sonsuzluk Taşları',em:'💎'}},
 frame:{gold:{n:'Altın Çerçeve',em:'🟡'},stark:{n:'Stark Zırhı',em:'🔴'},vibra:{n:'Vibranyum',em:'🟣'},asgard:{n:'Asgard Şimşeği',em:'🔵'},flame:{n:'Alev Halkası',em:'🟠'},cosmic:{n:'Kozmik Halka',em:'🌈'}},
 title:{rookie:{n:'Yeni Avenger',em:'🎖️'},asg:{n:'Asgard Savaşçısı',em:'🔨'},wak:{n:'Wakanda Muhafızı',em:'🐆'},mut:{n:'Mutant Lideri',em:'🧬'},cos:{n:'Kozmik Varlık',em:'🌌'},inf:{n:'Sonsuzluk Bekçisi',em:'💠'},leg:{n:'EFSANE',em:'👑'}},
 kfx:{snap:{n:'Thanos Şıklatması',em:'👊'},thunder:{n:'Şimşek İnişi',em:'🌩️'},confetti:{n:'Konfeti',em:'🎉'},portal:{n:'Portal',em:'🌀'}}};
const COSTYPE={trail:'İZ',frame:'ÇERÇEVE',title:'UNVAN',kfx:'ÖLDÜRME EFEKTİ'};
/* sezon ödül yolu (30 seviye) */
const SZ_REW=[['title','rookie'],['trail','gold'],['frame','gold'],['kfx','confetti'],['trail','fire'],['title','asg'],['frame','stark'],['trail','ice'],['kfx','portal'],['frame','asgard'],
 ['title','wak'],['trail','web'],['frame','vibra'],['trail','bolt'],['kfx','thunder'],['title','mut'],['frame','flame'],['trail','cosmic'],['title','cos'],['kfx','snap'],
 ['frame','cosmic'],['title','inf'],['trail','stones'],['xp',300],['xp',300],['xp',400],['xp',400],['xp',500],['xp',500],['title','leg']];
const DAILY=[{k:'kills',n:'Bugün 8 düşman indir',need:8,r:150},{k:'dmg',n:'Bugün 2500 hasar ver',need:2500,r:150},{k:'wins',n:'Bir maç kazan',need:1,r:250},{k:'top10',n:'BR\'de ilk 10\'a gir',need:1,r:150},
 {k:'revives',n:'Takım arkadaşını kaldır',need:1,r:120},{k:'chests',n:'5 sandık aç',need:5,r:120},{k:'vdist',n:'Araçla 2000 m yol yap',need:20000,r:120},{k:'ab',n:'Süper gücü 8 kez kullan',need:8,r:120},
 {k:'lvl',n:'Bir maçta level 10 ol',need:10,r:150,max:1},{k:'games',n:'3 maç oyna',need:3,r:100}];
const dayKey=()=>{const d=new Date(Date.now()+3*3600e3);return d.toISOString().slice(0,10);};
function szLoad(){let s;try{s=JSON.parse(localStorage.getItem('mt_season')||'{}');}catch(e){s={};}const z=szNow();
 if(s.id!==z.id){s.id=z.id;s.xp=0;s.claimed=0;}s.own=s.own||{trail:[],frame:[],title:['rookie'],kfx:[]};s.eq=s.eq||{trail:'',frame:'',title:'rookie',kfx:''};
 if(s.day!==dayKey()){s.day=dayKey();s.dc={};s.done={};s.first=0;}s.dc=s.dc||{};s.done=s.done||{};return s;}
function szSave(s){try{localStorage.setItem('mt_season',JSON.stringify(s));}catch(e){}}
function todays(){const d=dayKey();let h=0;for(const c of d)h=(h*31+c.charCodeAt(0))>>>0;const idx=[];let i=0;while(idx.length<3&&i<50){const k=(h+i*7919)%DAILY.length;if(!idx.includes(k))idx.push(k);i++;h=(h*1103515245+12345)>>>0;}return idx.map(k=>DAILY[k]);}
function myCos(){return{t:'',f:'',n:'',k:''};}
function cosStr(c){return c?[c.t||'',c.f||'',c.n||'',c.k||''].join('|'):'|||';}
function cosParse(x){const a=String(x||'').split('|');const ok=(t,v)=>v&&COS[t][v]?v:'';return{t:ok('trail',a[0]),f:ok('frame',a[1]),n:ok('title',a[2]),k:ok('kfx',a[3])};}
function botCos(){return{t:'',f:'',n:'',k:''};if(Math.random()<.55)return{t:'',f:'',n:'',k:''};const pk=t=>Math.random()<.5?'':Object.keys(COS[t])[(Math.random()*Object.keys(COS[t]).length)|0];return{t:pk('trail'),f:pk('frame'),n:pk('title'),k:pk('kfx')};}
/* maç sonu: sezon XP + görevler + ödüller */
function seasonMatchEnd(st){const s=szLoad(),T=todays();let gain=Math.round(st.pts/4+st.kills*25+(st.win?150:0)+(st.top10?50:0)+st.revives*30+Math.min(60,st.ab*4));
 const notes=[];if(!s.first){s.first=1;gain+=100;notes.push('☀ Günün ilk maçı +100');}
 const add={kills:st.kills,dmg:st.dmg,wins:st.win?1:0,top10:st.top10?1:0,revives:st.revives,chests:st.chests,vdist:st.vdist,ab:st.ab,games:1};
 for(const k in add)s.dc[k]=(s.dc[k]||0)+(add[k]||0);s.dc.lvl=Math.max(s.dc.lvl||0,st.lvl||0);
 for(const c of T){if(s.done[c.k])continue;if((s.dc[c.k]||0)>=c.need){s.done[c.k]=1;gain+=c.r;notes.push('✅ '+c.n+' +'+c.r);}}
 const t0=Math.min(SZ_MAX,Math.floor(s.xp/SZ_TIER));s.xp+=gain;const t1=Math.min(SZ_MAX,Math.floor(s.xp/SZ_TIER));const un=[];
 for(let t=t0+1;t<=t1;t++){const r=SZ_REW[t-1];if(!r)continue;if(r[0]==='xp'){un.push('⭐ Seviye '+t+': +'+r[1]+' bonus puan');st.bonus=(st.bonus||0)+r[1];}else{if(!s.own[r[0]].includes(r[1])){s.own[r[0]].push(r[1]);un.push('🎁 '+COS[r[0]][r[1]].em+' '+COS[r[0]][r[1]].n+' açıldı! ('+COSTYPE[r[0]]+')');}}}
 szSave(s);return{gain,t0,t1,xp:s.xp,notes,un,bonus:st.bonus||0};}
function seasonHTML(r){const z=szNow(),pr=Math.min(1,(r.xp%SZ_TIER)/SZ_TIER),tier=Math.min(SZ_MAX,Math.floor(r.xp/SZ_TIER));
 return `<div class="szend"><div class="szh">SEZON ${z.no} PASS · <b>+${r.gain} SXP</b>${r.t1>r.t0?` · <em>SEVİYE ${r.t0} → ${r.t1}!</em>`:` · Seviye ${tier}`}</div><div class="szbar"><i style="width:${tier>=SZ_MAX?100:pr*100}%"></i></div>${[...r.un,...r.notes].map(x=>`<div class="szn">${esc(x)}</div>`).join('')}</div>`;}
/* site puanı: arena sayfası siteden ayrı olduğu için puan sıraya yazılır, sitenin ana sayfası açılınca aktarılır */
function sendSitePoints(pts){pts=Math.round(pts||0);if(pts<=0)return;
 try{if(window.mtScoreSync&&window.submitScore){window.submitScore('arena',pts);return;}}catch(e){}
 try{const w=window.opener||((window.parent!==window)?window.parent:null);if(w&&w.submitScore){w.submitScore('arena',pts);return;}}catch(e){}
 try{const q=JSON.parse(localStorage.getItem('mt_pending')||'[]');q.push({g:'arena',s:Math.min(pts,4000),at:Date.now()});while(q.length>30)q.shift();localStorage.setItem('mt_pending',JSON.stringify(q));}catch(e){}}
/* menü: sezon + dolap ekranı */
let szTab='trail';
function openSeason(){const s=szLoad(),z=szNow(),T=todays(),tier=Math.min(SZ_MAX,Math.floor(s.xp/SZ_TIER)),pr=Math.min(1,(s.xp%SZ_TIER)/SZ_TIER),left=Math.max(0,z.end-Date.now()),dd=Math.floor(left/864e5),hh=Math.floor(left%864e5/36e5);
 const rew=SZ_REW.map((r,i)=>{const got=i<tier,ic=r[0]==='xp'?'⭐':COS[r[0]][r[1]].em,nm=r[0]==='xp'?'+'+r[1]+' puan':COS[r[0]][r[1]].n;return `<div class="szt ${got?'got':''} ${i===tier?'next':''}" title="${esc(nm)}"><small>${i+1}</small><span>${ic}</span></div>`;}).join('');
 const items=Object.entries(COS[szTab]).map(([id,c])=>{const own=s.own[szTab].includes(id),on=s.eq[szTab]===id;return `<button class="szi ${own?'':'lock'} ${on?'on':''}" data-ci="${id}" ${own?'':'disabled'}><span>${own?c.em:'🔒'}</span><b>${esc(c.n)}</b><small>${on?'TAKILI':own?'TAK':'Sezon ödülü'}</small></button>`;}).join('');
 ui.innerHTML=`<div class="panel szp" style="pointer-events:auto;max-width:720px">
 <h1>SEZON <em>${z.no}</em> PASS</h1><p class="dim">Sitenin sezonuyla aynı · bitişe ${dd} gün ${hh} saat · maç oynadıkça SXP kazan, ödülleri aç</p>
 <div class="szh2"><b>SEVİYE ${tier}/${SZ_MAX}</b><span>${s.xp} SXP</span></div><div class="szbar"><i style="width:${tier>=SZ_MAX?100:pr*100}%"></i></div>
 <div class="sztrack">${rew}</div>
 <div class="szsec">📅 GÜNLÜK GÖREVLER <span class="dim">(her gün yenilenir)</span></div>
 <div class="szday">${T.map(c=>{const v=Math.min(c.need,s.dc[c.k]||0),dn=s.done[c.k];return `<div class="szd ${dn?'dn':''}"><b>${dn?'✅':'◻'} ${esc(c.n)}</b><small>${c.k==='vdist'?Math.round(v/10)+'/'+c.need/10+' m':v+'/'+c.need} · +${c.r} SXP</small><i style="width:${v/c.need*100}%"></i></div>`;}).join('')}</div>
 <div class="szsec">🎒 DOLAP</div>
 <div class="sztabs">${Object.keys(COSTYPE).map(t=>`<button class="setb ${szTab===t?'on':''}" data-ct="${t}">${COSTYPE[t]}</button>`).join('')}${s.eq[szTab]?`<button class="setb" data-cu="1">ÇIKAR</button>`:''}</div>
 <div class="szgrid">${items}</div>
 <button class="big ghost" id="szBack">↩ ANA MENÜ</button></div>`;ui.style.pointerEvents='auto';
 $$('[data-ct]').forEach(b=>b.onclick=()=>{szTab=b.dataset.ct;sfx('click');openSeason();});
 $$('[data-ci]').forEach(b=>b.onclick=()=>{const s2=szLoad();s2.eq[szTab]=b.dataset.ci;szSave(s2);sfx('wswap');openSeason();});
 $$('[data-cu]').forEach(b=>b.onclick=()=>{const s2=szLoad();s2.eq[szTab]='';szSave(s2);sfx('click');openSeason();});
 $('#szBack').onclick=()=>{sfx('click');ui.style.pointerEvents='';menuMode='main';buildMenu();};}
/* oyun içi çizim: çerçeve, unvan, iz */
const STONEC=['#ff3b4e','#ff9f1c','#ffd34d','#39d98a','#4da3ff','#9b7bff'];
function cosDraw(p,prr,dme){const c=p.cs;if(!c)return;const now=performance.now();
 if(c.f){ctx.save();const R=prr+6;ctx.lineWidth=4;
  if(c.f==='gold'){ctx.strokeStyle='#FFD34D';ctx.beginPath();ctx.arc(p.x,p.y,R,0,TAU);ctx.stroke();}
  else if(c.f==='stark'){ctx.strokeStyle='#FF3B4E';ctx.beginPath();ctx.arc(p.x,p.y,R,0,TAU);ctx.stroke();ctx.lineWidth=2;ctx.strokeStyle='#FFD34D';ctx.beginPath();ctx.arc(p.x,p.y,R+4,0,TAU);ctx.stroke();}
  else if(c.f==='vibra'){ctx.strokeStyle='#9b7bff';ctx.setLineDash([8,6]);ctx.lineDashOffset=-now/40;ctx.beginPath();ctx.arc(p.x,p.y,R,0,TAU);ctx.stroke();ctx.setLineDash([]);}
  else if(c.f==='asgard'){ctx.strokeStyle='#4da3ff';ctx.beginPath();ctx.arc(p.x,p.y,R,0,TAU);ctx.stroke();ctx.strokeStyle='#e9f6ff';ctx.lineWidth=2;ctx.beginPath();const a0=now/300%TAU;for(let i=0;i<=8;i++){const a=a0+i*.12,r=R+(i%2?4:-2);ctx.lineTo(p.x+Math.cos(a)*r,p.y+Math.sin(a)*r);}ctx.stroke();}
  else if(c.f==='flame'){for(let i=0;i<10;i++){const a=i/10*TAU+now/700,r=R+2+Math.sin(now/90+i)*3;ctx.fillStyle=i%2?'#ff9f1c':'#ff5b3d';ctx.beginPath();ctx.arc(p.x+Math.cos(a)*r,p.y+Math.sin(a)*r,3.2,0,TAU);ctx.fill();}}
  else if(c.f==='cosmic'){for(let i=0;i<24;i++){const a=i/24*TAU;ctx.strokeStyle=`hsl(${(i*15+now/8)%360},90%,62%)`;ctx.beginPath();ctx.arc(p.x,p.y,R,a,a+TAU/24+.02);ctx.stroke();}}
  ctx.restore();}
 if(c.n&&(dme<300)){const t=COS.title[c.n];if(t){ctx.save();ctx.font='bold 10px sans-serif';ctx.textAlign='center';ctx.fillStyle=c.n==='leg'?'#FFD34D':'#c9b8ff';ctx.strokeStyle='rgba(8,7,14,.85)';ctx.lineWidth=3;const y=p.y+prr+(G.br?24:20);ctx.strokeText(t.em+' '+t.n,p.x,y);ctx.fillText(t.em+' '+t.n,p.x,y);ctx.restore();}}
 if(c.t&&dme<(LOWFX?(p.id===myId?1:-1):520)){const mv=Math.hypot(p.vx||0,p.vy||0);if(mv>60&&Math.random()<.55){const x=p.x-(p.vx/mv)*prr*.8+rnd(-5,5),y=p.y-(p.vy/mv)*prr*.8+rnd(-5,5);let col='#fff',r=rnd(2,4);
   if(c.t==='fire')col=Math.random()<.5?'#ff9f1c':'#ff5b3d';else if(c.t==='ice')col='#bfeaff';else if(c.t==='web')col='#f4f6ff';else if(c.t==='bolt')col='#ffe14d';else if(c.t==='cosmic')col=`hsl(${260+Math.random()*60},90%,70%)`;else if(c.t==='gold')col='#FFD34D';else if(c.t==='stones')col=STONEC[(Math.random()*6)|0];
   parts.push({x,y,vx:-p.vx*.08+rnd(-12,12),vy:-p.vy*.08+rnd(-12,12),l:c.t==='web'?.6:.45,c:col,r});}}}
function killFx(k,x,y){if(!k||!inView(x,y,80))return;
 if(k==='snap'){for(let i=0;i<26;i++)parts.push({x:x+rnd(-14,14),y:y+rnd(-14,14),vx:rnd(20,90),vy:rnd(-60,-10),l:rnd(.6,1.1),c:Math.random()<.5?'#8a7a6a':'#c4b39e',r:rnd(1.5,3.5)});}
 else if(k==='thunder')__fx.push({k:'bolt',x,y,r:50,c:'#9adcff',a:0,w:0,d:.5,t:0});
 else if(k==='confetti'){const cc=['#FF3B4E','#FFD34D','#4da3ff','#39d98a','#ff6bd6'];for(let i=0;i<30;i++)parts.push({x,y,vx:rnd(-160,160),vy:rnd(-220,-40),l:rnd(.6,1),c:cc[i%5],r:rnd(2,4)});}
 else if(k==='portal')__fx.push({k:'ring',x,y,r:70,c:'#ff9f1c',a:0,w:0,d:.6,t:0});}


/* ---------- MOBİL: otomatik nişan, kayan joystick, düşük grafik modu, titreşim, dikey ekran uyarısı ---------- */
var GFX=(()=>{try{return localStorage.getItem('arena_gfx')||'auto'}catch(e){return 'auto'}})();
var LOWFX=GFX==='low'||(GFX==='auto'&&matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<500);
function setGfx(m){GFX=m;try{localStorage.setItem('arena_gfx',m);}catch(e){}LOWFX=m==='low'||(m==='auto'&&matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<500);resize();}
/* FPS izleme: otomatikte 4 sn boyunca yavaşsa düşük moda geç */
const __fpsS={t:0,n:0,slow:0};
function fpsWatch(dt){if(GFX!=='auto'||window.__veryLow||!G||G.over)return;__fpsS.t+=dt;__fpsS.n++;if(__fpsS.t<2)return;const fps=__fpsS.n/__fpsS.t;__fpsS.t=0;__fpsS.n=0;
 if(fps<38){if(++__fpsS.slow>=2){__fpsS.slow=0;if(!LOWFX){LOWFX=true;toast('⚙ Oyun yavaş — düşük grafik moduna geçildi (menüden değiştirebilirsin)');}else window.__veryLow=true;resize();}}else __fpsS.slow=0;}
/* otomatik nişan (dokunmatik): en yakın görünür düşman, yoksa sandık/maden */
let __aimT=null;
function autoAim(p){const h=HEROES[p.hero]||HEROES.aci,w=WEAPONS[p.weapon]||{},bs=(h.boltSpd||520)*(w.spd||1),rng=Math.min(620,Math.max(260,bs*(h.boltLife||.9)*1.15));
 let best=null,bd=1e9;for(const q of G.players){if(!isFoe(p,q)||q.inJet)continue;if(!inView(q.x,q.y,0)||hiddenInside(q.x,q.y))continue;const d=Math.hypot(q.x-p.x,q.y-p.y);if(d>rng)continue;const sc=d*(q.down?1.6:1);if(sc<bd){bd=sc;best=q;}}
 if(best){const d=Math.hypot(best.x-p.x,best.y-p.y),t=Math.min(.6,d/bs);__aimT=best;return{x:best.x+(best.vx||0)*t,y:best.y+(best.vy||0)*t};}
 __aimT=null;let tg=null;bd=1e9;
 for(const c of G.chests||[]){if(c.opened)continue;const d=Math.hypot(c.x-p.x,c.y-p.y);if(d<Math.min(rng,320)&&d<bd){bd=d;tg=c;}}
 if(!tg&&G.nodes)for(const n of G.nodes){if(n.hp<=0)continue;const d=Math.hypot(n.x-p.x,n.y-p.y);if(d<Math.min(rng,320)&&d<bd){bd=d;tg=n;}}
 if(!tg&&!G.br)for(const o of G.ores){if(o.hp<=0)continue;const d=Math.hypot(o.x-p.x,o.y-p.y);if(d<Math.min(rng,300)&&d<bd){bd=d;tg=o;}}
 return tg?{x:tg.x,y:tg.y}:null;}
function drawAimAssist(){const t=__aimT,mp=me();if(!t||!mp||mouseUsed||!t.alive||!inView(t.x,t.y,40))return;const r=pr(t)+12,now=performance.now(),k=4+Math.sin(now/120)*2;ctx.save();ctx.strokeStyle='#FF3B4E';ctx.lineWidth=3;
 for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;const cx=t.x+Math.cos(a)*r,cy=t.y+Math.sin(a)*r;ctx.beginPath();ctx.moveTo(cx-Math.cos(a)*k-Math.sin(a)*8,cy-Math.sin(a)*k+Math.cos(a)*8);ctx.lineTo(cx,cy);ctx.lineTo(cx-Math.cos(a)*k+Math.sin(a)*8,cy-Math.sin(a)*k-Math.cos(a)*8);ctx.stroke();}ctx.restore();}
/* kayan joystick: ekranın sol yarısında nereye dokunursan orada çıkar */
let __joyHome=null;
function joyStart(e){const el=$('#joy');if(!el)return;if(!__joyHome){const r=el.getBoundingClientRect();__joyHome={l:r.left,t:r.top,w:r.width};}
 const w=__joyHome.w;el.style.left=clamp(e.clientX-w/2,4,innerWidth*.5-w/2)+'px';el.style.top=clamp(e.clientY-w/2,innerHeight*.25,innerHeight-w-4)+'px';el.style.bottom='auto';el.classList.add('act');
 joy.on=true;joy.id=e.pointerId;joyX(e);}
function joyEnd(){const el=$('#joy');if(el){el.style.left='';el.style.top='';el.style.bottom='';el.classList.remove('act');}}
/* titreşim (Android) */
const __hap={hp:null,k:0,t:0};
function hapticTick(){if(!navigator.vibrate||!document.body.classList.contains('touch'))return;const mp=me();if(!mp)return;const now=performance.now();
 if(__hap.hp!==null&&mp.hp<__hap.hp-2&&now-__hap.t>180){__hap.t=now;try{navigator.vibrate(mp.down?70:18);}catch(e){}}
 if((mp.kills||0)>__hap.k){try{navigator.vibrate([25,40,25]);}catch(e){}}__hap.hp=mp.hp;__hap.k=mp.kills||0;}
/* dikey ekran uyarısı */
function orientTick(){const el=document.getElementById('rot');const need=document.body.classList.contains('touch')&&innerHeight>innerWidth*1.1&&G&&!G.over;
 if(!el&&need){const d=document.createElement('div');d.id='rot';d.innerHTML='📱↻ Daha rahat oynamak için telefonu <b>yan çevir</b> <button>✕</button>';d.querySelector('button').onclick=()=>{d.remove();window.__rotNo=1;};if(!window.__rotNo)document.body.appendChild(d);}
 else if(el&&!need)el.remove();}
/* mobilde yazılı sohbet: hızlı sohbet panelindeki "⌨ Yaz" ile açılır */
function openTyping(){document.body.classList.add('chatopen');const i=$('#chatTxt');if(i){i.focus();}}

if(LOWFX)resize();
function mmTap(e){if(G.bigMap){G.bigMap=false;sfx('click');return true;}const mob=W<760||matchMedia('(pointer:coarse)').matches;if(!mob)return false;const ms=Math.min(108,W*.28),mx=W-ms-12,my=118;
 if(e.clientX>mx-6&&e.clientX<mx+ms+6&&e.clientY>my-6&&e.clientY<my+ms+6){G.bigMap=true;sfx('click');return true;}return false;}


/* ---------- ÖLÜM ANI (killcam): son 6 saniye kaydedilir, ölünce tekrar izlenir ---------- */
const KC={buf:[],t:0,deadAt:0};
function kcRec(dt){if(!G||G.over||G.kc)return;KC.t+=dt;if(KC.t<.1)return;KC.t=0;const mp=me();if(!mp||mp.plane||mp.dive>0)return;
 if(!mp.alive){if(!KC.deadAt)KC.deadAt=performance.now();if(performance.now()-KC.deadAt>900)return;}else KC.deadAt=0;
 const R=1300,ps=[],bs=[],fl=[],fxr=[];
 for(const p of G.players){if(!p.alive&&p!==mp)continue;if(p.plane||Math.abs(p.x-mp.x)>R||Math.abs(p.y-mp.y)>R)continue;
  ps.push([p.id,Math.round(p.x),Math.round(p.y),p.hero,+(p.face||0).toFixed(2),p.hurt>0?1:0,p.weapon||'',p.lvl||1,Math.round(p.hp),p.maxHp,p.name,p.alive?1:0,p.inJet?1:0,p.down?1:0,(p.guard||0)>0?1:0,p.team??-1]);}
 for(const b of G.bolts){if(Math.abs(b.x-mp.x)>R||Math.abs(b.y-mp.y)>R)continue;bs.push([Math.round(b.x),Math.round(b.y),b.c||'#FFD34D',b.r||7,Math.round(b.vx||0),Math.round(b.vy||0)]);if(bs.length>90)break;}
 for(const f of floats){if(f.pow||!f.t||Math.abs(f.x-mp.x)>900||Math.abs(f.y-mp.y)>900)continue;if(!/^-\d|💥|☠/.test(f.t))continue;fl.push([Math.round(f.x),Math.round(f.y),String(f.t).slice(0,14),f.c,f.big?1:0]);if(fl.length>16)break;}
 for(const f of __fx){if(Math.abs(f.x-mp.x)>R||Math.abs(f.y-mp.y)>R)continue;if(!/ring|boom|beam|bolt|warn|line|star/.test(f.k))continue;fxr.push([f.k,Math.round(f.x),Math.round(f.y),Math.round(f.r||0),f.c,+(f.a||0).toFixed(2),f.w||0,+(f.t/f.d).toFixed(2),f.x2||0,f.y2||0]);if(fxr.length>14)break;}
 KC.buf.push({ps,bs,fl,fx:fxr,mx:mp.x,my:mp.y});if(KC.buf.length>70)KC.buf.shift();}
function kcPlay(again){const mp=me();if(!G||!mp||KC.buf.length<8||G.kc)return;const fr=again&&KC.last?KC.last:KC.buf.slice(-50);KC.last=fr;
 const kn=mp.lastDmg&&mp.lastDmg.n?mp.lastDmg.n:'';let kid=null;for(const f of fr)for(const q of f.ps)if(q[10]===kn&&q[0]!==myId)kid=q[0];
 let di=fr.length-1;for(let i=1;i<fr.length;i++){const a=fr[i-1].ps.find(q=>q[0]===myId),b=fr[i].ps.find(q=>q[0]===myId);if(a&&a[11]&&(!b||!b[11])){di=i;break;}}
 let hp0=null;for(const f of fr){const q=f.ps.find(z=>z[0]===myId);if(q){hp0=q[8];break;}}
 G.kc={fr,t:0,last:performance.now(),kid,kn,di,hp0,ko:0,zoom:1,ui:G.kc&&G.kc.ui||ui.innerHTML};
 ui.innerHTML=`<div class="kcbar"><b>🎥 ÖLÜM ANI</b>${kn?`<span>☠ ${esc(kn)}</span>`:''}<button id="kcAgain">↺ TEKRAR</button><button id="kcSkip">ATLA ⏭</button></div>`;ui.style.pointerEvents='';
 $('#kcSkip').onclick=()=>kcStop();$('#kcAgain').onclick=()=>{const h=G.kc.ui;G.kc=null;kcPlay(true);if(G.kc)G.kc.ui=h;};sfx('zone',{v:.5});}
function kcHouses(){if(!G.houses)return;for(const hs of G.houses){if(!inView(hs.x+hs.w/2,hs.y+hs.h/2,Math.max(hs.w,hs.h)))continue;ctx.fillStyle='#6b4a2f';ctx.fillRect(hs.x,hs.y,hs.w,hs.h);
 ctx.strokeStyle='rgba(40,26,14,.35)';ctx.lineWidth=1.5;for(let yy=hs.y+17;yy<hs.y+hs.h-10;yy+=13){ctx.beginPath();ctx.moveTo(hs.x+10,yy);ctx.lineTo(hs.x+hs.w-10,yy);ctx.stroke();}
 ctx.fillStyle='#54486e';for(const w of houseWalls(hs))ctx.fillRect(w[0],w[1],w[2],w[3]);ctx.strokeStyle=INK;ctx.lineWidth=2;for(const w of houseWalls(hs))ctx.strokeRect(w[0],w[1],w[2],w[3]);}}
function kcStop(){if(!G||!G.kc)return;const h=G.kc.ui;G.kc=null;ui.innerHTML=h;kcBind();bindDeath();}
function kcBind(){const b=document.getElementById('kcBtn');if(b)b.onclick=()=>{sfx('click');kcPlay();};}
function drawKC(){{const sp=document.getElementById('spec');if(sp)sp.hidden=true;}const K=G.kc,now=performance.now(),rdt=Math.min(.05,(now-K.last)/1000);K.last=now;const n=K.fr.length,T=(n-1)*.1,tDie=K.di*.1;
 const slow=K.t>tDie-1.3&&K.t<tDie+.2;if(K.ko>0){K.ko-=rdt;}else K.t+=rdt*(slow?.42:1);
 if(K.t>=tDie&&!K.koDone){K.koDone=1;K.ko=.9;G.shake=.4;sfx('kill');}
 if(K.t>=Math.max(T,tDie)+.6&&K.ko<=0){kcStop();return;}
 const tt=Math.min(K.t,T),i=Math.min(n-2,Math.floor(tt/.1)),k=clamp((tt-i*.1)/.1,0,1),A=K.fr[i],B=K.fr[i+1]||A;
 const bm={};for(const q of B.ps)bm[q[0]]=q;const ps=A.ps.map(a=>{const b=bm[a[0]]||a;let df=b[4]-a[4];while(df>Math.PI)df-=TAU;while(df<-Math.PI)df+=TAU;
  return{id:a[0],x:a[1]+(b[1]-a[1])*k,y:a[2]+(b[2]-a[2])*k,hero:b[3],face:a[4]+df*k,hurt:b[5],weapon:b[6],lvl:b[7],hp:a[8]+(b[8]-a[8])*k,maxHp:b[9],name:b[10],alive:b[11],inJet:b[12],down:b[13],guard:b[14],team:b[15]};});
 const kp=ps.find(p=>p.id===K.kid),vp=ps.find(p=>p.id===myId);
 /* kamera: ikisinin ortası, son anlarda yakınlaş */
 let fx0=kp||vp||{x:A.mx,y:A.my};if(kp&&vp){fx0={x:(kp.x*2+vp.x)/3,y:(kp.y*2+vp.y)/3};}
 const zt=slow||K.ko>0?1.35:1;K.zoom+=(zt-K.zoom)*Math.min(1,rdt*3);const z=ZM*K.zoom,vw=W/z,vh=H/z;
 cam.x=fx0.x-vw/2;cam.y=fx0.y-vh/2;const oVW=VW,oVH=VH;VW=vw;VH=vh;
 ctx.fillStyle='#0d0b16';ctx.fillRect(0,0,W,H);ctx.save();if(G.shake>0)ctx.translate(rnd(-1,1)*G.shake*14,rnd(-1,1)*G.shake*14);ctx.scale(z,z);ctx.translate(-cam.x,-cam.y);
 drawGround();drawStreets();drawDecals();drawDecorLow();kcHouses();
 for(const f of A.fx){const [kk,x,y,r,c,a,w,pg,x2,y2]=f;ctx.save();ctx.globalAlpha=Math.max(0,1-pg)*.85;
  if(kk==='ring'||kk==='boom'){glow(x,y,r*.7,c,(1-pg)*.6);ctx.strokeStyle=c;ctx.lineWidth=6*(1-pg)+2;ctx.beginPath();ctx.arc(x,y,r*(.25+.75*pg),0,TAU);ctx.stroke();}
  else if(kk==='beam'){ctx.translate(x,y);ctx.rotate(a);ctx.fillStyle=c;ctx.fillRect(0,-w,r,w*2);ctx.fillStyle='#fff';ctx.fillRect(0,-w*.4,r,w*.8);}
  else if(kk==='warn'){ctx.fillStyle=c;ctx.globalAlpha=.3;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();}
  else if(kk==='line'){ctx.strokeStyle='#f4f6ff';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2||x,y2||y);ctx.stroke();}
  else if(kk==='bolt'){ctx.strokeStyle='#fff8c4';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x,y-500);ctx.lineTo(x+rnd(-20,20),y-250);ctx.lineTo(x,y);ctx.stroke();}
  ctx.restore();}
 for(const b of A.bs){const sp=Math.hypot(b[4],b[5])||1;glow(b[0],b[1],b[3]*3.2,b[2],.55);ctx.strokeStyle=b[2];ctx.globalAlpha=.5;ctx.lineWidth=b[3]*1.2;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(b[0]-b[4]/sp*b[3]*5,b[1]-b[5]/sp*b[3]*5);ctx.lineTo(b[0],b[1]);ctx.stroke();ctx.globalAlpha=1;
  ctx.beginPath();ctx.arc(b[0],b[1],b[3]+2,0,TAU);ctx.fillStyle=b[2];ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=INK;ctx.stroke();}
 for(const p of ps){if(p.inJet||!p.alive&&p.id!==myId)continue;const prr=pr(p);ctx.save();if(!p.alive)ctx.globalAlpha=.35;
  ctx.beginPath();ctx.ellipse(p.x,p.y+prr*.9,prr*.75,prr*.3,0,0,TAU);ctx.fillStyle='rgba(0,0,0,.35)';ctx.fill();
  if(p.id===K.kid||p.id===myId){ctx.beginPath();ctx.arc(p.x,p.y,prr+9,0,TAU);ctx.lineWidth=4;ctx.strokeStyle=p.id===K.kid?'#FF3B4E':'#FFD34D';ctx.stroke();}
  else if(G.ti&&TEAMS[p.team]){ctx.beginPath();ctx.arc(p.x,p.y,prr+6,0,TAU);ctx.lineWidth=3;ctx.strokeStyle=TEAMS[p.team].c;ctx.stroke();}
  if(p.guard){ctx.beginPath();ctx.arc(p.x,p.y,prr+14,0,TAU);ctx.strokeStyle='#9adcff';ctx.lineWidth=3;ctx.stroke();}
  drawHero(p,prr,0,p.face);ctx.restore();
  ctx.font='bold 11px sans-serif';ctx.textAlign='center';ctx.fillStyle=p.id===K.kid?'#ff9f9f':p.id===myId?'#FFD34D':'#fff';ctx.fillText(p.name,p.x,p.y-prr-12);
  ctx.fillStyle='#0a0912';ctx.fillRect(p.x-20,p.y+prr+6,40,5);ctx.fillStyle=p.hp/p.maxHp>.4?'#39d98a':'#FF3B4E';ctx.fillRect(p.x-20,p.y+prr+6,40*clamp(p.hp/p.maxHp,0,1),5);}
 ctx.textAlign='center';for(const f of A.fl){ctx.font=(f[4]?24:17)+'px Bangers, Impact, sans-serif';ctx.lineWidth=4;ctx.strokeStyle=INK;ctx.strokeText(f[2],f[0],f[1]);ctx.fillStyle=f[3]||'#fff';ctx.fillText(f[2],f[0],f[1]);}
 drawTrees();drawSmokeDeb();ctx.restore();VW=oVW;VH=oVH;
 /* film + bilgi kartı */
 ctx.fillStyle='rgba(60,20,30,.16)';ctx.fillRect(0,0,W,H);ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(0,0,W,34);ctx.fillRect(0,H-34,W,34);
 ctx.globalAlpha=.05;ctx.fillStyle='#fff';for(let y=(now/20)%4;y<H;y+=4)ctx.fillRect(0,y,W,1);ctx.globalAlpha=1;
 const vq=vp||{hp:0},taken=Math.max(0,Math.round((K.hp0??vq.hp)-vq.hp));
 if(kp||K.kn){const x=14,y=H-140;ctx.save();ctx.fillStyle='rgba(16,13,26,.92)';ctx.strokeStyle=INK;ctx.lineWidth=3;ctx.fillRect(x,y,230,92);ctx.strokeRect(x,y,230,92);
  ctx.textAlign='left';ctx.font='12px Bangers, Impact, sans-serif';ctx.fillStyle='#9a94ad';ctx.fillText('SENİ ÖLDÜREN',x+10,y+18);
  ctx.font='22px Bangers, Impact, sans-serif';ctx.fillStyle='#ff9f9f';ctx.fillText('☠ '+(K.kn||'?'),x+10,y+42);
  ctx.font='bold 12px sans-serif';ctx.fillStyle='#e7e2f5';const h=kp?HEROES[kp.hero]:null,w=kp&&kp.weapon&&WEAPONS[kp.weapon];ctx.fillText((h?h.n:'')+(w?'  ·  '+w.em+' '+w.n:''),x+10,y+60);
  if(kp){ctx.fillStyle='#0a0912';ctx.fillRect(x+10,y+70,140,8);ctx.fillStyle='#FF3B4E';ctx.fillRect(x+10,y+70,140*clamp(kp.hp/kp.maxHp,0,1),8);ctx.fillStyle='#fff';ctx.font='bold 11px sans-serif';ctx.fillText(Math.round(kp.hp)+'/'+kp.maxHp,x+158,y+78);}
  ctx.restore();}
 ctx.save();ctx.textAlign='right';ctx.font='18px Bangers, Impact, sans-serif';ctx.lineWidth=4;ctx.strokeStyle=INK;const tx='ALDIĞIN HASAR: '+taken;ctx.strokeText(tx,W-16,H-46);ctx.fillStyle='#ff9f9f';ctx.fillText(tx,W-16,H-46);ctx.restore();
 if(slow&&K.ko<=0){ctx.font='22px Bangers, Impact, sans-serif';ctx.textAlign='center';ctx.lineWidth=5;ctx.strokeStyle=INK;ctx.strokeText('◉ AĞIR ÇEKİM',W/2,H-46);ctx.fillStyle='#FF3B4E';ctx.fillText('◉ AĞIR ÇEKİM',W/2,H-46);}
 if(K.ko>0){const a=Math.min(1,K.ko/.3),s=1+(.9-K.ko)*.4;ctx.save();ctx.fillStyle=`rgba(255,60,80,${.25*a})`;ctx.fillRect(0,0,W,H);ctx.translate(W/2,H/2);ctx.rotate(-.12);ctx.scale(s,s);
  ctx.font='96px Bangers, Impact, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=12;ctx.strokeStyle=INK;ctx.strokeText('K.O.!',0,0);ctx.fillStyle='#FFD34D';ctx.fillText('K.O.!',0,0);ctx.restore();}
 ctx.fillStyle='#FF3B4E';ctx.fillRect(0,H-5,W*clamp(K.t/(Math.max(T,tDie)+.6),0,1),5);}

/* ---------- lobi: davet, hazır, takım seçimi, lobi sohbeti ---------- */
function assignSquadsNet(){if(!G||!((G.sq||1)>1))return;const sq=G.sq,cnt={},put=(p,t)=>{p.team=t;cnt[t]=(cnt[t]||0)+1;};
 const pref=id=>id===myId?(net.mySqt??-1):(((net.players||{})[id]||{}).sqt??-1);const hs=G.players.filter(p=>!p.bot),bs=G.players.filter(p=>p.bot);
 for(const h of hs){const k=pref(h.id);if(k>=0&&(cnt[k]||0)<sq)put(h,k);else h.team=-2;}
 const ht=(G.players.find(p=>p.id===myId)||{}).team;
 for(const h of hs)if(h.team===-2){let t=(ht>=0&&(cnt[ht]||0)<sq)?ht:0;while((cnt[t]||0)>=sq)t++;put(h,t);}
 for(const b of bs){let t=0;while((cnt[t]||0)>=sq)t++;put(b,t);}}
function inviteText(code){return 'Marvel io\'da bana katıl! Oda kodu: '+code+' → '+shareURL(code);}
function lobbyChatAdd(n,t){net.lchat=net.lchat||[];net.lchat.push({n:String(n).slice(0,16),t:String(t).replace(/[\u0000-\u001f<>]/g,'').slice(0,60)});while(net.lchat.length>8)net.lchat.shift();}
const DIFF=['KOLAY','NORMAL','ZOR'];


/* ---------- GRAFİK 2.0: parıltı sprite'ları, patlamalar, duman, enkaz, yanık izleri, bölge duvarı, yağmur, kamera ---------- */
const __glow={};
function hexA(c,a){if(typeof c==='string'&&c[0]==='#'&&c.length>=7){const n=parseInt(c.slice(1,7),16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`;}return `rgba(255,220,120,${a})`;}
function glowSpr(c){let g=__glow[c];if(g)return g;const s=64,cv2=document.createElement('canvas');cv2.width=cv2.height=s;const x=cv2.getContext('2d');
 const gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,.95)');gr.addColorStop(.18,hexA(c,.9));gr.addColorStop(.5,hexA(c,.3));gr.addColorStop(1,hexA(c,0));x.fillStyle=gr;x.fillRect(0,0,s,s);
 if(Object.keys(__glow).length>60)for(const k in __glow)delete __glow[k];return __glow[c]=cv2;}
function glow(x,y,r,c,a){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a==null?1:a;ctx.drawImage(glowSpr(c),x-r,y-r,r*2,r*2);ctx.restore();}
/* duman + enkaz + yanık izi */
const __smoke=[],__deb=[],__decal=[];
function smokeAt(x,y,n,big){for(let i=0;i<n;i++){if(__smoke.length>(LOWFX?40:120))__smoke.shift();__smoke.push({x:x+rnd(-12,12)*(big?2:1),y:y+rnd(-12,12)*(big?2:1),vx:rnd(-30,30),vy:rnd(-50,-10),r:rnd(10,22)*(big?1.6:1),gr:rnd(18,34),l:0,ml:rnd(1.2,2.2),c:Math.random()<.5?'#3b3545':'#5a5266'});}}
function debrisAt(x,y,n,cols){for(let i=0;i<n;i++){if(__deb.length>(LOWFX?40:110))__deb.shift();const a=Math.random()*TAU,s=rnd(140,420);__deb.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,rot:Math.random()*TAU,vr:rnd(-12,12),w:rnd(3,8),h:rnd(2,5),l:0,ml:rnd(.5,1),c:cols[(Math.random()*cols.length)|0]});}}
function scorch(x,y,r){if(__decal.length>30)__decal.shift();__decal.push({x,y,r,t0:performance.now(),a:Math.random()*TAU});}
/* büyük patlama: ateş topu + şok dalgası + duman + enkaz + yanık izi */
function bigBoom(x,y,r,col){if(!inView(x,y,r+120))return;smokeAt(x,y,LOWFX?4:10,true);debrisAt(x,y,LOWFX?6:14,['#ffb627','#ff5b3d','#2a2438','#ffd34d']);scorch(x,y,r*.8);
 for(let i=0;i<(LOWFX?8:20);i++){const a=Math.random()*TAU,s=rnd(120,380);parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:rnd(.3,.6),c:Math.random()<.5?'#ffd34d':'#ff7a3d',r:rnd(2,4)});}}
function drawDecals(){if(!__decal.length)return;const now=performance.now();for(let i=__decal.length-1;i>=0;i--){const d=__decal[i],age=(now-d.t0)/1000;if(age>22){__decal.splice(i,1);continue;}if(!inView(d.x,d.y,d.r))continue;
 const a=Math.min(1,(22-age)/6)*.55;ctx.save();ctx.translate(d.x,d.y);ctx.rotate(d.a);ctx.globalAlpha=a;ctx.fillStyle='#14101c';ctx.beginPath();for(let k=0;k<12;k++){const aa=k/12*TAU,rr=d.r*(k%2?.75:1)*(.9+.2*Math.sin(k*7.3));ctx.lineTo(Math.cos(aa)*rr,Math.sin(aa)*rr);}ctx.closePath();ctx.fill();
 ctx.globalAlpha=a*.6;ctx.fillStyle='#2a1f1a';ctx.beginPath();ctx.arc(0,0,d.r*.45,0,TAU);ctx.fill();ctx.restore();}}
let __sfxT=0;
function drawSmokeDeb(){const now=performance.now(),dt=Math.min(.05,(now-(__sfxT||now))/1000);__sfxT=now;
 for(let i=__smoke.length-1;i>=0;i--){const s=__smoke[i];s.l+=dt;if(s.l>=s.ml){__smoke.splice(i,1);continue;}s.x+=s.vx*dt;s.y+=s.vy*dt;s.vx*=.98;s.r+=s.gr*dt;if(!inView(s.x,s.y,s.r))continue;
  ctx.globalAlpha=.42*(1-s.l/s.ml);ctx.fillStyle=s.c;ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,TAU);ctx.fill();}
 for(let i=__deb.length-1;i>=0;i--){const d=__deb[i];d.l+=dt;if(d.l>=d.ml){__deb.splice(i,1);continue;}d.x+=d.vx*dt;d.y+=d.vy*dt;d.vx*=.93;d.vy*=.93;d.rot+=d.vr*dt;if(!inView(d.x,d.y,10))continue;
  ctx.globalAlpha=1-d.l/d.ml;ctx.save();ctx.translate(d.x,d.y);ctx.rotate(d.rot);ctx.fillStyle=d.c;ctx.fillRect(-d.w/2,-d.h/2,d.w,d.h);ctx.strokeStyle=INK;ctx.lineWidth=1;ctx.strokeRect(-d.w/2,-d.h/2,d.w,d.h);ctx.restore();}
 ctx.globalAlpha=1;}
/* ölünce kahraman parçalara ayrılır */
function shatter(p){if(!inView(p.x,p.y,60))return;const [c1,c2]=artOf(p.hero);debrisAt(p.x,p.y,LOWFX?6:12,[c1,c2,'#ffffff']);smokeAt(p.x,p.y,LOWFX?2:4,false);}
/* bölge duvarı: parlayan kenar + yükselen enerji parçacıkları */
function drawZoneWall(){if(!G.br||!G.zone||G.plane)return;const z=G.zone,now=performance.now();ctx.save();
 for(const [w,a] of [[46,.06],[24,.1],[10,.18]]){ctx.strokeStyle=`rgba(255,60,90,${a})`;ctx.lineWidth=w;ctx.beginPath();ctx.arc(z.x,z.y,z.r+w*.3,0,TAU);ctx.stroke();}
 ctx.restore();
 const n=LOWFX?1:3;for(let i=0;i<n;i++){const mp=me();if(!mp)break;const base=Math.atan2(mp.y-z.y,mp.x-z.x),a=base+rnd(-1,1)*Math.min(1.4,VW/(z.r||1));const x=z.x+Math.cos(a)*z.r,y=z.y+Math.sin(a)*z.r;
  if(inView(x,y,20))parts.push({x,y,vx:rnd(-10,10),vy:rnd(-70,-30),l:rnd(.5,.9),c:Math.random()<.5?'#ff5b6e':'#c77dff',r:rnd(1.5,3.2)});}}
/* fırtına: yağmur + karanlık (ekran koordinatı) */
const __rain=[];
function drawRain(){const st=G.storm;if(!st||!(st.on>0))return;const n=LOWFX?40:110;while(__rain.length<n)__rain.push({x:Math.random()*W,y:Math.random()*H,s:rnd(700,1100),l:rnd(10,22)});
 ctx.save();ctx.fillStyle='rgba(10,16,40,.22)';ctx.fillRect(0,0,W,H);ctx.strokeStyle='rgba(170,200,255,.38)';ctx.lineWidth=1.2;ctx.beginPath();
 for(const r of __rain){r.y+=r.s/60;r.x-=r.s/240;if(r.y>H){r.y=-20;r.x=Math.random()*(W+100);}ctx.moveTo(r.x,r.y);ctx.lineTo(r.x+r.l*.25,r.y-r.l);}ctx.stroke();ctx.restore();}
/* kamera: araçta uzaklaş, kill alınca kısa yakınlaşma */
var ZM0;let __zf=1,__kz=0,__fxK=0,__fxL=1;
function camZoom(dt){const mp=me();if(!G||!mp)return;if((mp.kills||0)>__fxK){__kz=1;}__fxK=mp.kills||0;
 if((mp.lvl||1)>__fxL&&mp.alive){__fx.push({k:'pillar',x:mp.x,y:mp.y,r:60,c:mp.col||'#FFD34D',a:0,w:0,d:1.1,t:0});}__fxL=mp.lvl||1;
 const v=mp.veh?vehById(mp.veh):null,tz=(v?(v.k==='jet'?.74:.85):1)*(1+__kz*.06);__kz=Math.max(0,__kz-dt*3);let zf=tz;
 const _eqA=eqAtt(mp);if(G.pubg&&_eqA.scope>0&&mp.weapon&&WEAPONS[mp.weapon]&&WEAPONS[mp.weapon].cls!=='mel')zf*=1+.22*_eqA.scope;
 if(mp.ads&&mp.alive)zf*=1+.05+.32*(_eqA.scope||0);
 __zf+=(zf-__zf)*Math.min(1,dt*3);
 ZM=(ZM0||ZM)*__zf;VW=W/ZM;VH=H/ZM;}

function drawFx2(f,k,now){if(f.k==='pillar'){const w=46*(1-k*.6);const g=ctx.createLinearGradient(0,f.y,0,f.y-420);g.addColorStop(0,hexA(f.c,.75*(1-k)));g.addColorStop(1,hexA(f.c,0));ctx.fillStyle=g;ctx.fillRect(f.x-w/2,f.y-420,w,420);glow(f.x,f.y,90,f.c,(1-k)*.9);
  if(Math.random()<.6)parts.push({x:f.x+rnd(-24,24),y:f.y+rnd(-10,10),vx:rnd(-10,10),vy:rnd(-260,-140),l:.6,c:f.c,r:rnd(2,4)});return true;}
 if(f.k==='star'){ctx.translate(f.x,f.y);ctx.rotate(f.a+Math.PI/4);const r=f.r*(.6+k*.8);ctx.globalAlpha=1-k;ctx.fillStyle='#fff';ctx.beginPath();for(let i=0;i<8;i++){const a=i/8*TAU,rr=i%2?r*.28:r;ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);}ctx.closePath();ctx.fill();ctx.strokeStyle=INK;ctx.lineWidth=2;ctx.stroke();return true;}
 return false;}


/* ---------- SES 2.0: ikinci Kenney paketi (CC0) · gerçek motor sesleri · ortam sesi · dinamik müzik ---------- */
const SPR3={"impact_glass_heavy_000":[0.15,0.238],"impact_glass_medium_001":[0.538,0.54],"impact_metal_heavy_000":[1.229,0.165],"impact_metal_heavy_002":[1.544,0.114],"impact_punch_heavy_000":[1.808,0.649],"impact_punch_heavy_001":[2.607,0.536],"impact_punch_heavy_002":[3.293,0.457],"impact_punch_medium_000":[3.9,0.431],"impact_punch_medium_001":[4.481,0.402],"impact_soft_heavy_000":[5.033,0.527],"impact_soft_medium_000":[5.709,0.115],"impact_tin_medium_000":[5.975,0.156],"impact_wood_heavy_000":[6.28,0.31],"computer_noise_000":[6.74,1.0],"engine_circular_000":[7.89,2.5],"explosion_crunch_001":[10.54,1.357],"explosion_crunch_003":[12.047,1.553],"force_field_001":[13.751,0.953],"impact_metal_000":[14.854,0.635],"laser_large_002":[15.639,0.744],"laser_large_003":[16.533,0.716],"laser_retro_001":[17.398,0.236],"laser_retro_003":[17.784,0.255],"laser_small_003":[18.189,0.297],"low_frequency_explosion_001":[18.636,1.0],"slime_000":[19.786,0.5],"space_engine_large_000":[20.436,2.5],"thruster_fire_000":[23.086,1.1],"click_002":[24.336,0.012],"confirmation_002":[24.498,0.539],"drawKnife3":[25.187,0.477],"drop_002":[25.813,0.188],"error_004":[26.152,0.104],"glitch_002":[26.406,0.027],"handleSmallLeather":[26.583,0.338],"hurry_up":[27.071,0.676],"jingles_HIT00":[27.898,0.284],"jingles_HIT05":[28.332,0.613],"jingles_NES00":[29.094,1.758],"jingles_NES03":[31.002,0.604],"jingles_STEEL00":[31.756,0.933],"jingles_STEEL04":[32.839,0.909],"knifeSlice":[33.898,0.6],"knifeSlice2":[34.647,0.569],"level_up":[35.366,0.811],"maximize_004":[36.327,0.418],"metalLatch":[36.895,0.261],"mission_completed":[37.306,1.263],"new_highscore":[38.719,1.232],"power_up":[40.101,0.797],"select_003":[41.048,0.38],"toggle_002":[41.578,0.136],"war_go_go_go":[41.864,0.985],"war_look_out":[42.999,0.608],"war_medic":[43.757,0.667],"war_target_destroyed":[44.573,1.341]};
let __spr3=null,__spr3L=null;
function sfx3Preload(){const a=AC();if(!a||__spr3L)return;__spr3L=fetch('arena-sfx2.mp3?v=73').then(r=>r.arrayBuffer()).then(b=>__dec(a,b)).then(b=>{__spr3=b;}).catch(()=>{});}
/* kahramana göre yakın dövüş sesleri (yumruk, pençe, kılıç, simbiyot) */
const SHOT3={aci:[['impact_punch_medium_000','impact_punch_medium_001'],.42,1.1,.3],wol:[['knifeSlice','knifeSlice2'],.38,1.25,.3],pan:[['knifeSlice2'],.38,1.1,.3],beast:[['knifeSlice'],.36,.95,.3],
 dare:[['knifeSlice','knifeSlice2'],.34,1.35,.25],sam:[['knifeSlice2'],.42,.9,.35],angela:[['knifeSlice'],.4,1.05,.35],venom:[['slime_000'],.45,.9,.35],
 hulk:[['impact_punch_heavy_000','impact_punch_heavy_001'],.5,.8,.4],shehulk:[['impact_punch_heavy_002'],.48,.95,.35],apoc:[['impact_punch_heavy_001'],.5,.7,.4],groot:[['impact_wood_heavy_000'],.5,.8,.35],
 thanos:[['explosion_crunch_001'],.32,1.3,.4],doom:[['laser_large_003'],.28,.9,.35],sent:[['laser_large_002'],.26,1.2,.35],hyper:[['laser_large_003'],.26,1.05,.35],
 rocket:[['laser_retro_001','laser_retro_003'],.22,1.25],cable:[['laser_retro_003'],.28,.8],moon:[['laser_small_003'],.26,.8],torch:[['force_field_001'],.24,1.6,.3],ant:[['laser_small_003'],.2,1.8,.2]};
const SEV3={hurt:[['impact_soft_heavy_000','impact_punch_medium_001'],.55,1,.35],guardHit:[['impact_glass_medium_001'],.4,1.2,.3],shieldBreak:[['impact_glass_heavy_000'],.6,.9],
 dash:[['thruster_fire_000'],.32,1.4,.4],killDing:[['impact_metal_heavy_002'],.38,1.3],lvl:[['force_field_001'],.38,1.35,.7],abReady:[['maximize_004'],.22,1.2],revive:[['confirmation_002'],.5,1],
 vIn:[['metalLatch'],.5,1],vOut:[['handleSmallLeather'],.5,1],boost:[['thruster_fire_000'],.55,.9,1],pickup:[['drawKnife3'],.55,1],
 boom2:[['explosion_crunch_001','explosion_crunch_003'],.6,1],drop:[['low_frequency_explosion_001'],.7,1],click:[['toggle_002'],.3,1],ping:[['select_003'],.45,1],pingE:[['error_004'],.5,.9],
 tier:[['confirmation_002'],.5,1],chestOpen:[['metalLatch'],.4,1.2]};
function play3(name,vol,rate,maxD,pan){const a=AC();if(!a||__muted()||!__spr3)return false;const m=SPR3[name];if(!m)return false;if(__voices>18)return true;
 const now=a.currentTime,key='3'+name;if(__last[key]&&now-__last[key]<.04)return true;__last[key]=now;
 const r=(rate||1)*(0.96+Math.random()*.08),d=Math.min(m[1],maxD||m[1]),src=a.createBufferSource(),g=a.createGain();src.buffer=__spr3;src.playbackRate.value=r;
 g.gain.setValueAtTime(vol||.5,now);if(d<m[1])g.gain.setTargetAtTime(0,now+d*.7/r,d*.1);let out=g;if(pan&&a.createStereoPanner){const pn=a.createStereoPanner();pn.pan.value=clamp(pan,-1,1);g.connect(pn);out=pn;}
 src.connect(g);out.connect(__master);__voices++;src.onended=()=>{__voices--;};src.start(now,m[0],d+.03);src.stop(now+d/r+.15);return true;}
function play3E(e,v,pan){return !!e&&play3(e[0][(Math.random()*e[0].length)|0],e[1]*(v||1),e[2],e[3],pan);}
let __vlT=0;function voice(n){if(__muted()||!__spr3)return;const t=performance.now();if(t-__vlT<2500)return;__vlT=t;play3(n,.75,1);}
/* motor sesleri: gerçek kayıtlar döngüde, hıza göre perde */
let __eng2=null;
function engineTick2(){const a=__ac,mp=me(),v=mp&&mp.veh?vehById(mp.veh):null;
 if(!v||!a||__muted()||!__spr3||!G||G.over){if(__eng2){try{__eng2.g.gain.setTargetAtTime(0,a.currentTime,.12);const e=__eng2;setTimeout(()=>{try{e.s.stop();}catch(x){}},500);}catch(x){}__eng2=null;}return false;}
 const nm=v.k==='jet'?'space_engine_large_000':'engine_circular_000';
 if(!__eng2||__eng2.k!==v.k){if(__eng2){try{__eng2.s.stop();}catch(x){}}const m=SPR3[nm],s2=a.createBufferSource(),g=a.createGain();s2.buffer=__spr3;s2.loop=true;s2.loopStart=m[0]+.05;s2.loopEnd=m[0]+m[1]-.05;g.gain.value=0;s2.connect(g);g.connect(__master);s2.start(0,m[0]+.05);__eng2={s:s2,g,k:v.k};}
 const sp=Math.min(1.4,(v.v||0)/VEH[v.k].max),t=a.currentTime;__eng2.s.playbackRate.setTargetAtTime((v.k==='jet'?.8:.7)+sp*(v.k==='jet'?.5:.75),t,.1);__eng2.g.gain.setTargetAtTime((v.k==='jet'?.2:.16)+sp*.12,t,.1);return true;}
/* ortam: sadece fırtınada yağmur sesi (sürekli arka plan uğultusu kaldırıldı) */
let __amb=null;
function ambTick(){const a=__ac;const want=!!(a&&G&&!G.over&&!__muted()&&!G.kc&&G.storm&&G.storm.on>0);
 if(!__amb){if(!want)return;const len=a.sampleRate*2,b=a.createBuffer(1,len,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;
  const s2=a.createBufferSource();s2.buffer=b;s2.loop=true;const fl=a.createBiquadFilter();fl.type='bandpass';fl.frequency.value=2600;fl.Q.value=.6;const g=a.createGain();g.gain.value=0;s2.connect(fl);fl.connect(g);g.connect(__master);s2.start();__amb={rg:g};}
 __amb.rg.gain.setTargetAtTime(want?.07:0,a?a.currentTime:0,.8);}
/* müzik: çatışmada yükselir ve açılır, sakinken kısılır; uçakta boğuk */
let __musF=null;
function musicTick(){if(!__musG||!__ac)return;const a=__ac,t=a.currentTime,mp=me();if(!G||!mp){return;}
 const fight=mp.lastDmg&&performance.now()-mp.lastDmg.at<4000||mp.dmgFlag&&performance.now()-mp.dmgFlag<4000;const calm=mp.plane||mp.dive>0;
 __musG.gain.setTargetAtTime(G.over?.1:fight?.22:calm?.1:.14,t,.8);if(__musF)__musF.frequency.setTargetAtTime(calm?600:fight?16000:2400,t,.6);}
/* ses olayları: yeni pakete yönlendir */
let __abRdy=false,__shPrev=0;
function sndTick(){const mp=me();if(!mp||!G)return;const a=AB[mp.hero];const rdy=!!a&&(mp.abCd||0)<=0&&mp.alive;if(rdy&&!__abRdy&&mp.lvl>=3)play3E(SEV3.abReady);__abRdy=rdy;
 if(__shPrev>8&&(mp.sh||0)<=0&&mp.alive)play3E(SEV3.shieldBreak);__shPrev=mp.sh||0;
 engineTick2()||engineTick();ambTick();musicTick();}
function vehBoost(p){const v=vehById(p.veh);if(!v||v.bcd>0)return;v.bt=1.3;v.bcd=5;if(p.id===myId){play3E(SEV3.boost)||sfx('dash');floats.push({x:p.x,y:p.y-40,t:'🔥 NİTRO!',c:'#ff9f1c',l:.8});}}

/* ---------- İZLEME (ölünce) · MAÇI BİTİR · DURAKLATMA MENÜSÜ ---------- */
function specTarget(){const mp=me();let t=G.players.find(p=>p.id===G.specId&&p.alive&&!p.plane);
 if(!t){const kn=mp&&mp.lastDmg&&mp.lastDmg.n;t=(kn&&G.players.find(p=>p.alive&&p!==mp&&p.name===kn))||G.players.find(p=>p.alive&&mate(mp,p));
  if(!t&&mp){let bd=1e9;for(const p of G.players)if(p.alive&&p!==mp&&!p.plane){const d=Math.hypot(p.x-mp.x,p.y-mp.y);if(d<bd){bd=d;t=p;}}}
  if(t&&t.id!==G.specId){G.specId=t.id;}}return t;}
function canSkip(){return !!G&&!G.over&&(!net||net.isHost)&&!G.players.some(p=>p.alive&&!p.bot);}
function specHud(){let el=document.getElementById('spec');const on=G&&G.spectating&&!G.over&&!G.kc&&me()&&!me().alive;
 if(!on){if(el)el.hidden=true;return;}if(!el){el=document.createElement('div');el.id='spec';document.body.appendChild(el);}el.hidden=false;
 const now=performance.now();if(now-(el._t||0)<250)return;el._t=now;const t=specTarget();const h=t?(HEROES[t.hero]||{}):{};
 const mate2=t&&mate(me(),t);const html=`<button class="sb" data-sp="-1">◀</button><div class="si"><small>👁 İZLENİYOR${mate2?' · TAKIM ARKADAŞIN':''}</small><b>${t?esc(t.name):'—'}</b><span>${t?esc(h.n||'')+' · 💀'+(t.kills||0)+' · Lv'+(t.lvl||1):''}</span><i style="width:${t?clamp(t.hp/t.maxHp,0,1)*100:0}%"></i></div><button class="sb" data-sp="1">▶</button>${G.deathHTML?'<button class="sb2" data-sp="s">📋 ÖZET</button>':''}${canSkip()?'<button class="sb2 skip" data-sp="k">⏭ MAÇI BİTİR</button>':''}`;
 if(el._h!==html){el._h=html;el.innerHTML=html;el.querySelectorAll('button').forEach(b=>b.onclick=()=>{const v=b.dataset.sp;if(v==='s'){ui.innerHTML=G.deathHTML;kcBind();bindDeath();}else if(v==='k'){sfx('click');endGame('skip');}else cycleSpec(+v);});}}
function bindDeath(){const w=document.getElementById('dWatch');if(w)w.onclick=()=>{sfx('click');ui.innerHTML='';};const k=document.getElementById('dSkip');if(k)k.onclick=()=>{sfx('click');endGame('skip');};}
/* duraklatma menüsü (ESC / ⏸) */
function setVol(v){v=clamp(v,0,100);try{localStorage.setItem('arena_vol',v);}catch(e){}if(__master)__master.gain.value=.9*v/100;}
function musicOn(){try{return localStorage.getItem('arena_music')!=='0'}catch(e){return true}}
function togglePause(force){if(!G||G.over)return;let el=document.getElementById('pm');const open=force!==undefined?force:!(el&&!el.hidden);
 if(!el){el=document.createElement('div');el.id='pm';el.hidden=true;document.body.appendChild(el);}
 if(!open){el.hidden=true;G.pauseM=false;return;}
 if(!net)G.pauseM=true;let vol=100;try{vol=+(localStorage.getItem('arena_vol')??100);}catch(e){}
 el.innerHTML=`<div class="panel pmp"><h1>${net?'MENÜ':'DURAKLATILDI'}</h1>${net?'<p class="dim">Online maçta oyun durmaz</p>':''}
 <button class="big" id="pmGo">▶ DEVAM ET</button>
 <div class="setgrp"><div class="setrow"><span>SES</span><input id="pmVol" type="range" min="0" max="100" value="${vol}" style="flex:1"><b id="pmVolT">${vol}%</b></div>
 <div class="setrow"><span>MÜZİK</span><button class="setb ${musicOn()?'on':''}" data-pmm="1">AÇIK</button><button class="setb ${musicOn()?'':'on'}" data-pmm="0">KAPALI</button></div>
 <div class="setrow"><span>GRAFİK</span>${[['auto','OTO'],['high','YÜKSEK'],['low','DÜŞÜK']].map(([v,l])=>`<button class="setb ${GFX===v?'on':''}" data-pmg="${v}">${l}</button>`).join('')}</div></div>
 <p class="dim pmk">WASD hareket · Sol tık/SPACE ateş · Q süper güç · SHIFT atılma/nitro · F araç · E kapı · Z işaret · C hızlı sohbet · T sohbet · M harita · 1-2 silah · H iyileş · ESC menü</p>
 <button class="big ghost" id="pmQuit">🚪 MAÇTAN ÇIK</button><button class="big ghost" id="pmSite">← ANA SİTEYE DÖN</button></div>`;el.hidden=false;
 $('#pmGo').onclick=()=>{sfx('click');togglePause(false);};
 const vr=$('#pmVol');vr.oninput=()=>{setVol(+vr.value);$('#pmVolT').textContent=vr.value+'%';};
 el.querySelectorAll('[data-pmm]').forEach(b=>b.onclick=()=>{try{localStorage.setItem('arena_music',b.dataset.pmm);}catch(e){}if(b.dataset.pmm==='0')musicStop();else musicStart();togglePause(true);});
 el.querySelectorAll('[data-pmg]').forEach(b=>b.onclick=()=>{setGfx(b.dataset.pmg);togglePause(true);});
 const q=$('#pmQuit');q.onclick=()=>{if(!q.dataset.ok){q.dataset.ok=1;q.textContent='EMİN MİSİN? TEKRAR BAS';return;}if(net)leaveNet();location.reload();};
 const ps=$('#pmSite');if(ps)ps.onclick=()=>{if(net)leaveNet();location.href='../#oyunlar';};}

/* ---------- AÇIK LOBİLER: oda kurucusu "vitrin" kimliği açar, katılmak isteyen hepsini tarar ---------- */
const PUB_N=20;
function roomInfo(){return{t:'info',code:net.code,n:myName(),mode:cfgBR?2:cfgTeams?1:(window.cfgTI?3:0),sq:cfgSq,hu:humans(),cap:cfgCap,bots:Math.min(cfgBots,botMax()),ing:!!(G&&!G.over)};}
function beaconStart(slot){slot=slot||1;if(!net||!net.isHost||net.beacon||net.priv||slot>PUB_N)return;let b;try{b=new Peer('mtarena-pub-'+slot);}catch(e){return;}net.beacon=b;net.slot=slot;
 b.on('error',e=>{if(e&&e.type==='unavailable-id'){try{b.destroy();}catch(x){}if(net&&net.beacon===b){net.beacon=null;beaconStart(slot+1);}}});
 b.on('connection',c=>{c.on('open',()=>{try{c.send(roomInfo());}catch(e){}setTimeout(()=>{try{c.close();}catch(e){}},2500);});});}
function beaconStop(){if(net&&net.beacon){try{net.beacon.destroy();}catch(e){}net.beacon=null;}}
let __scan=null;
function scanRooms(force){if(__scan&&!force&&performance.now()-__scan.t<8000){renderRoomList();return;}if(__scan)try{__scan.p.destroy();}catch(e){}
 let p;try{p=new Peer();}catch(e){return;}const sc={p,found:{},done:false,t:performance.now()};__scan=sc;
 p.on('open',()=>{for(let i=1;i<=PUB_N;i++){try{const c=p.connect('mtarena-pub-'+i,{reliable:true});c.on('data',d=>{if(d&&d.t==='info'&&d.code){sc.found[d.code]=d;renderRoomList();}});}catch(e){}}});
 p.on('error',()=>{});setTimeout(()=>{if(__scan===sc){sc.done=true;renderRoomList();setTimeout(()=>{try{p.destroy();}catch(e){}},500);}},6500);renderRoomList();}
const MODEN=['IO ARENA','TAKIM 4\'LÜ','BATTLE ROYALE','TAKIM IO'];
function renderRoomList(){const el=document.getElementById('rooms');if(!el||!__scan)return;const L=Object.values(__scan.found).sort((a,b)=>(a.ing-b.ing)||(b.hu-a.hu));
 el.innerHTML=L.length?L.map(r=>`<div class="rm ${r.ing?'ing':''}"><div><b>👑 ${esc(String(r.n||'Oyuncu').slice(0,16))} · ODASI</b><small>${MODEN[r.mode]||'?'}${r.mode===2&&r.sq>1?' · '+(r.sq===2?'İKİLİ':'DÖRTLÜ'):''} · 👥 ${r.hu}/${r.cap} · 🤖 ${r.bots}${r.ing?' · 🎮 MAÇTA':''}</small></div><button class="setb" data-jr="${esc(r.code)}" ${r.ing||r.hu>=r.cap?'disabled':''}>${r.ing?'MAÇTA':r.hu>=r.cap?'DOLU':'KATIL'}</button></div>`).join('')
  :`<div class="dim" style="padding:10px">${__scan.done?'Açık oda bulunamadı — kod ile katıl ya da kendin oda kur':'🔎 Açık odalar aranıyor…'}</div>`;
 el.querySelectorAll('[data-jr]').forEach(b=>b.onclick=()=>{sfx('click');const ni=$('#jmName');if(ni&&ni.value.trim()){try{localStorage.setItem('arena_name',ni.value.trim().slice(0,16));}catch(e){}}if(__scan){try{__scan.p.destroy();}catch(e){}__scan=null;}joinRoom(b.dataset.jr);});}
/* ---------- SOHBET 2.0: herkes/takım sekmesi, emojiler, geçmiş ---------- */
let chatScope='all';const CHATH=[];const EMO=['😂','👍','😡','🔥','💀','😎','GG','🤝'];
function chatUI(){const ci=document.getElementById('chatIn');if(!ci||ci._ok)return;ci._ok=1;const inp=$('#chatTxt');
 const sb=document.createElement('button');sb.id='chatScope';sb.type='button';sb.onclick=e=>{e.preventDefault();chatScope=chatScope==='all'&&TM()?'team':'all';chatScopeUI();inp.focus();};ci.insertBefore(sb,inp);
 const em=document.createElement('div');em.id='chatEmo';em.innerHTML=EMO.map(x=>`<button type="button">${x}</button>`).join('');ci.appendChild(em);
 em.querySelectorAll('button').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();inp.value=(inp.value+' '+b.textContent).trim().slice(0,60);inp.focus();}));
 inp.addEventListener('keydown',e=>{if(e.key==='Tab'){e.preventDefault();chatScope=chatScope==='all'&&TM()?'team':'all';chatScopeUI();}});
 inp.addEventListener('focus',()=>document.body.classList.add('chatfocus'));inp.addEventListener('blur',()=>document.body.classList.remove('chatfocus'));chatScopeUI();}
function chatScopeUI(){const sb=document.getElementById('chatScope');if(!sb)return;if(!TM())chatScope='all';sb.textContent=chatScope==='team'?'🛡 TAKIM':'🌐 HERKES';sb.className=chatScope;const i=$('#chatTxt');if(i)i.placeholder=chatScope==='team'?'Takımına yaz (Tab: herkes)':'Herkese yaz'+(TM()?' (Tab: takım)':'')+' · Enter';}

/* ---------- TAKIM IO: 2 ya da 4 takım, süreli, en çok kill alan takım kazanır ---------- */
var cfgTI=0,cfgTN=2;try{cfgTN=+localStorage.getItem('arena_tn')||2;}catch(e){}
function tiSpawn(t){const n=G.tn||2,m=360;let cx,cy;if(n===2){cx=t===0?WORLD*.28:WORLD*.72;cy=WORLD/2;}else{cx=(t%2?.7:.3)*WORLD;cy=(t<2?.3:.7)*WORLD;}
 for(let i=0;i<20;i++){const x=clamp(cx+rnd(-m,m),80,WORLD-80),y=clamp(cy+rnd(-m,m),80,WORLD-80);if(!houseAt(x,y)&&!(G.ores||[]).some(o=>o.hp>0&&Math.hypot(o.x-x,o.y-y)<o.r+40))return{x,y};}return{x:cx,y:cy};}
function assignTeamsTI(){if(!G||!G.ti)return;const n=G.tn||2,cnt=new Array(n).fill(0);
 const pref=p=>{if(p.id===myId)return net?(net.myTeam??-1):-1;const pl=net&&net.players&&net.players[p.id];return pl&&pl.team!==undefined?pl.team:-1;};
 for(const p of G.players)p.team=-1;
 for(const p of G.players.filter(q=>!q.bot)){const k=pref(p);if(k>=0&&k<n){p.team=k;cnt[k]++;}}
 for(const p of G.players)if(p.team<0){let t=0;for(let i=1;i<n;i++)if(cnt[i]<cnt[t])t=i;p.team=t;cnt[t]++;}
 for(const p of G.players){const s=tiSpawn(p.team);p.x=s.x;p.y=s.y;}G.tk=new Array(n).fill(0);}
function tiWinner(){const tk=G.tk||[];let w=0;for(let i=1;i<tk.length;i++)if(tk[i]>tk[w])w=i;return w;}
function tiRowsHTML(){const tk=G.tk||[],w=tiWinner(),mp=me();return `<div style="margin:8px auto;max-width:300px">${tk.map((k,i)=>`<div class="br" style="display:flex;justify-content:space-between;color:${TEAMS[i].c}${i===w?';font-weight:800':''}"><span>${TEAMS[i].n}${i===w?' 👑':''}${mp&&mp.team===i?' (sen)':''}</span><span>💀 ${k} kill</span></div>`).join('')}</div>`;}
function tiHud(){if(!G||!G.ti||!G.tk)return;const n=G.tk.length,w=Math.min(380,W*.6),x0=W/2-w/2,y=(W<760?112:122),mp=me();ctx.save();
 const tot=Math.max(1,G.tk.reduce((a,b)=>a+b,0));let x=x0;for(let i=0;i<n;i++){const ww=w*(G.tk[i]/tot||1/n);ctx.fillStyle=TEAMS[i].c;ctx.fillRect(x,y,Math.max(2,ww),10);x+=ww;}
 ctx.strokeStyle=INK;ctx.lineWidth=3;ctx.strokeRect(x0,y,w,10);
 ctx.font='15px Bangers, Impact, sans-serif';ctx.textBaseline='top';ctx.lineWidth=3;
 for(let i=0;i<n;i++){const tx=x0+(i+.5)*w/n,t=(mp&&mp.team===i?'▶ ':'')+TEAMS[i].n+' '+G.tk[i];ctx.textAlign='center';ctx.strokeText(t,tx,y+13);ctx.fillStyle=TEAMS[i].c;ctx.fillText(t,tx,y+13);}ctx.restore();}
/* ---------- daha akıllı bot savaşı: menzil koruma, yan adım, mermi kaçışı, atılma, öngörülü nişan ---------- */
function botFight(b,td,bd,brg,rx,ry,dt){b.tgtId=td.id;const melee=brg<220,want=melee?Math.max(40,brg*.5):brg*.68,a=Math.atan2(td.y-b.y,td.x-b.x),df=G.diff??1;
 if((b._sfT=(b._sfT||0)-dt)<0){b._sfT=rnd(.6,1.5);b._sf=Math.random()<.5?1:-1;}
 const rc=clamp((bd-want)/Math.max(60,want),-1,1);let mx=Math.cos(a)*rc*1.2,my=Math.sin(a)*rc*1.2;
 const sf=(melee?.35:.85)*[.5,1,1.2][df];mx+=Math.cos(a+Math.PI/2*b._sf)*sf;my+=Math.sin(a+Math.PI/2*b._sf)*sf;
 if(df>0)for(const bl of G.bolts){if(bl.from===b.id||(TM()&&bl.team===b.team))continue;const dx=b.x-bl.x,dy=b.y-bl.y,d=Math.hypot(dx,dy);if(d>180||d<1)continue;const vs=Math.hypot(bl.vx,bl.vy)||1;if((dx*bl.vx+dy*bl.vy)/(d*vs)<.86)continue;
  const px=-bl.vy/vs,py=bl.vx/vs,side=(px*dx+py*dy)>=0?1:-1;mx+=px*side*1.8;my+=py*side*1.8;
  if(d<120&&(b.dashCd||0)<=0&&Math.random()<(df===2?.6:.3)){b.dashT=.18;b.dashCd=1.4;b.dashX=px*side;b.dashY=py*side;}break;}
 if((b.dashCd||0)<=0&&Math.random()<dt*1.5*(df+.3)){
  if(melee&&bd<280&&bd>90){b.dashT=.18;b.dashCd=1.6;b.dashX=Math.cos(a);b.dashY=Math.sin(a);}
  else if(td.hp<td.maxHp*.25&&b.hp>b.maxHp*.5&&bd>brg*.9&&bd<brg*1.6){b.dashT=.18;b.dashCd=1.6;b.dashX=Math.cos(a);b.dashY=Math.sin(a);}}
 const il=1/(Math.hypot(mx,my)||1);b.inp.x=mx*il+rx;b.inp.y=my*il+ry;
 const bs=(HEROES[b.hero]||{}).boltSpd||520,t=Math.min(.7,bd/bs)*(df===0?.3:1);b.aim={x:td.x+(td.vx||0)*t,y:td.y+(td.vy||0)*t};b.inp.atk=bd<brg*.95;}

/* ---------- giriş ---------- */
const keys={};let joy={on:false,id:-1,dx:0,dy:0}, atkHold=false, jumpBuf=false, abBuf=false, abSeq=0, dsSeq=0;
function abPress(){if(!G||G.over||G.spectating)return;abBuf=true;abSeq++;}
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.key===' '){e.preventDefault();atkHold=true;jumpBuf=true;}if(e.key==='Shift'&&!e.repeat){dashBuf=true;dsSeq++;}if((e.key==='q'||e.key==='x')&&!e.repeat&&G&&!G.spectating){if(G.pubg){const p=me();if(p&&p.alive&&!p.plane){p.ads=!p.ads;floats.push({x:p.x,y:p.y-40,t:p.ads?'🔭 NİŞAN ALINIYOR':'',c:'#7dd3ff',l:.7});}}else if(e.key==='q')abPress();}if(e.key.toLowerCase()==='z'&&!e.repeat&&G&&!G.over){const mp=me();if(mp)pingHere(mouseUsed?mouse.x/ZM+cam.x:undefined,mouseUsed?mouse.y/ZM+cam.y:undefined);}if(e.key.toLowerCase()==='c'&&!e.repeat&&G&&!G.over)toggleQC();if(e.key.toLowerCase()==='f'&&!e.repeat)vehPress();if(e.key==='Escape'&&!e.repeat&&G&&!G.over){if(__attEl&&__attEl.style.display!=='none'){__attEl.style.display='none';return;}const q=document.getElementById('qc');if(q&&!q.hidden)q.hidden=true;else togglePause();}
 if((e.key==='1'||e.key==='2'||e.key==='3')&&G&&!G.over){const p=me();if(p&&p.inv&&p.inv.length){const s=+e.key-1;if(p.inv[s]){p.wslot=s;p.weapon=p.inv[s];floats.push({x:p.x,y:p.y-40,t:'🔫 '+WEAPONS[p.weapon].n,c:'#ffd34d',l:.8});sfx('wswap');}}}
 if((e.key>='4'&&e.key<='7')&&G&&!G.over&&!G.paused){const p=me();if(p&&p.alive){const mk=['','bandage','medkit','drink','pain'][+e.key-3];useMed(p,mk);}}
 if(e.key.toLowerCase()==='b'&&!e.repeat&&G&&!G.over&&!G.paused){const p=me();if(p&&p.alive&&G.pubg)toggleAttMenu();}
 if(e.key.toLowerCase()==='g'&&!e.repeat&&G&&!G.over&&!G.paused){const p=me();if(p&&p.alive)useMed(p);}
 if(e.key.toLowerCase()==='r'&&!e.repeat&&G&&!G.over&&!G.paused){const p=me();if(p&&p.alive)startReload(p);}
 if(e.key.toLowerCase()==='h'&&!G.pubg&&G&&!G.over){const p=me();if(p&&p.alive&&p.hp<p.maxHp*.95&&!(p.healT>0)){p.healT=2.6;floats.push({x:p.x,y:p.y-40,t:'💚 İYİLEŞİYOR...',c:'#7CFC9A',l:1});sfx('lvl');}}
 if(e.key.toLowerCase()==='e'&&!e.repeat&&G&&!G.over&&!G.spectating){const p=me();if(p&&p.alive&&!p.plane){if(G.pubg&&G.chests){let bc=null,bd=1e9;for(const c of G.chests)if(!c.opened){const d=dist(p,c);if(d<bd){bd=d;bc=c;}}if(bc&&bd<bc.r+70){openChestNow(bc,p.id);return;}}toggleDoor();}}
 if(e.key.toLowerCase()==='m'&&!e.repeat&&G&&!G.over&&!G.paused){G.bigMap=!G.bigMap;sfx('click');}
 if((e.key==='q'||e.key==='e')&&G&&G.spectating)cycleSpec(e.key==='q'?-1:1);
 if(e.key.toLowerCase()==='t'&&!e.repeat&&G&&!G.over&&!G.paused){const i=$('#chatTxt');if(i&&document.activeElement!==i){e.preventDefault();i.focus();}}});
$('#chatTxt').addEventListener('blur',()=>document.body.classList.remove('chatopen'));
$('#chatTxt').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();chatSend();$('#chatTxt').blur();}if(e.key==='Escape')$('#chatTxt').blur();e.stopPropagation();});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;if(e.key===' ')atkHold=false;});
const mouse={x:innerWidth/2,y:innerHeight/2};let mouseUsed=false;
cv.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'&&G&&!G.over&&mmTap(e))return;if(G&&G.br){const mp=me();if(mp&&mp.plane){mp.marker={x:clamp(e.clientX/ZM+cam.x,40,WORLD-40),y:clamp(e.clientY/ZM+cam.y,40,WORLD-40)};sfx('click');return;}
  if(G.houses){const wx=e.clientX/ZM+cam.x,wy=e.clientY/ZM+cam.y;let bd=1e9,bh=null;if(G.houses)for(const hs of G.houses){const d=doorRect(hs),dd=Math.hypot(wx-(d.x+d.w/2),wy-(d.y+d.h/2));if(dd<bd){bd=dd;bh=hs;}}if(bh&&bd<140&&Math.hypot(mp.x-bh.x-bh.w/2,mp.y-bh.y-bh.h/2)<bh.w*.75){toggleDoor();return;}}}if(e.pointerType==='mouse'){mouseUsed=true;atkHold=true;return;}if(e.clientX<innerWidth*.5&&e.clientY>innerHeight*.25){joyStart(e);}});
{const jj=$('#joy');if(jj)jj.addEventListener('pointerdown',e=>{e.preventDefault();joyStart(e);});}
addEventListener('pointermove',e=>{mouse.x=e.clientX;mouse.y=e.clientY;if(e.pointerType==='mouse')mouseUsed=true;if(joy.on&&e.pointerId===joy.id)joyX(e);});
addEventListener('pointerup',e=>{if(e.pointerId===joy.id){joy.on=false;joy.dx=joy.dy=0;drawJoy();joyEnd();}});
addEventListener('pointercancel',e=>{if(e.pointerId===joy.id){joy.on=false;joy.dx=joy.dy=0;drawJoy();joyEnd();}});
function joyX(e){const j=$('#joy').getBoundingClientRect(),cx=j.left+j.width/2,cy=j.top+j.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const m=Math.hypot(dx,dy),mx=j.width/2-14;if(m>mx){dx=dx/m*mx;dy=dy/m*mx;}joy.dx=dx/mx;joy.dy=dy/mx;drawJoy();}
function drawJoy(){const k=$('#joyKnob');if(k)k.style.transform=`translate(${joy.dx*34}px,${joy.dy*34}px)`;}
$('#atkBtn').addEventListener('pointerdown',e=>{e.preventDefault();atkHold=true;jumpBuf=true;});
addEventListener('pointerup',()=>atkHold=false);
$('#dashBtn').addEventListener('pointerdown',e=>{e.preventDefault();dashBuf=true;dsSeq++;});
{const pb2=$('#pmBtn');if(pb2)pb2.addEventListener('click',e=>{e.preventDefault();togglePause();});}
{const ab=$('#abBtn');if(ab)ab.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();abPress();});}
cv.addEventListener('contextmenu',e=>{e.preventDefault();abPress();});
cv.addEventListener('mousedown',e=>{if(e.button===1&&G&&!G.over){e.preventDefault();pingHere(e.clientX/ZM+cam.x,e.clientY/ZM+cam.y);}});
{const pb=$('#pingBtn');if(pb)pb.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();pingHere();});const vb=$('#vehBtn');if(vb)vb.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();vehPress();});const qb=$('#qcBtn');if(qb)qb.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();toggleQC();});}
$('#jumpBtn').addEventListener('pointerdown',e=>{e.preventDefault();jumpBuf=true;});
$('#healBtn').addEventListener('pointerdown',e=>{e.preventDefault();const p=me();if(p&&p.alive&&p.hp<p.maxHp*.95&&!(p.healT>0)){p.healT=2.6;floats.push({x:p.x,y:p.y-40,t:'💚 İYİLEŞİYOR...',c:'#7CFC9A',l:1});sfx('lvl');}});
addEventListener('touchstart',()=>{if('ontouchstart' in window){$('#joy').style.display='block';$('#atkBtn').hidden=false;$('#atkBtn').style.display='block';$('#dashBtn').style.display='block';document.body.classList.add('touch');$('#dashBtn').hidden=false;$('#jumpBtn').style.display='block';$('#jumpBtn').hidden=false;}},{once:true});
function readInput(p){const k=keys;let x=(k['d']||k['arrowright']?1:0)-(k['a']||k['arrowleft']?1:0),y=(k['s']||k['arrowdown']?1:0)-(k['w']||k['arrowup']?1:0);
 if(joy.on){x+=joy.dx;y+=joy.dy;}const m=Math.hypot(x,y);if(m>1){x/=m;y/=m;}p.inp.x=x;p.inp.y=y;p.inp.atk=atkHold;
 if(mouseUsed)p.aim={x:mouse.x/ZM+cam.x,y:mouse.y/ZM+cam.y};
 else{const aa=G&&!G.over?autoAim(p):null;if(aa&&(atkHold||abBuf))p.aim=aa;else if(x||y)p.aim={x:p.x+x*240,y:p.y+y*240};}}
/* ---------- savaş & maden ---------- */
function damage(t,d,from){if(!t.alive||t.prot>0)return;if((t.bulwark||0)>0)d*=.5;if(t.veh&&(!net||net.isHost)){d=vehAbsorb(t,d,from);if(d<=0)return;}if((t.guard||0)>0){d*=.15;if(t===me()||(from&&from.id===myId))play3E(SEV3.guardHit);if(Math.random()<.5)rings.push({x:t.x,y:t.y,t:.3,c:'#9adcff'});}if(from&&from.upg&&(from.upg.crit||0)>0&&Math.random()<from.upg.crit*.12){d*=1.8;if(t===me())floats.push({x:t.x,y:t.y-62,t:'💥 CRİTİK!',c:'#ffd34d',l:.9});}if(G.pubg&&t.gear){const gr=t.gear,red=Math.min(.55,(PG_GEAR.v[gr.v||0]?PG_GEAR.v[gr.v].red:0)+(PG_GEAR.h[gr.h||0]?PG_GEAR.h[gr.h].red:0));if(red>0)d*=1-red;}
t.healT=0;let shd=0;if(t.sh>0){shd=Math.min(t.sh,d);t.sh-=shd;d-=shd;}if(from&&from.alive)from.dmgDealt=(from.dmgDealt||0)+d+shd;t.hp-=d;t.hurt=.18;(t.dlog=t.dlog||[]).push([from?from.name:'?',from?from.hero:'',from?(from.weapon||''):'',Math.round(d+Math.min(0,t.hp)+shd),performance.now()]);if(t.dlog.length>14)t.dlog.shift();if(t===me()||(from&&from.id===myId))floats.push({x:t.x+rnd(-10,10),y:t.y-pr(t)-14,t:'-'+Math.round(d),c:d>30?'#ff5b6e':'#ffb3b3',l:.6,big:d>30?1:0});t.lastDmg={x:from?from.x:t.x,y:from?from.y:t.y,at:performance.now(),n:from?from.name:null};if(t===me()){G.shake=.3;if(t.hp>0)sfx('hurt');}else if(from&&from.id===myId)sfx('hitm');const _mi=t===me()||(from&&from.id===myId);if(_mi)burst(t.x,t.y,t.col,6);if(_mi&&from&&isFinite(from.x)&&isFinite(from.y)){const ha=Math.atan2(t.y-from.y,t.x-from.x);for(let i=0;i<5;i++){const sp=rnd(160,320),aa=ha+rnd(-.5,.5);parts.push({x:t.x,y:t.y,vx:Math.cos(aa)*sp,vy:Math.sin(aa)*sp,l:.22,c:'#fff3b0',r:rnd(1.5,2.6)});}__fx.push({k:'star',x:t.x-Math.cos(ha)*pr(t)*.6,y:t.y-Math.sin(ha)*pr(t)*.6,r:d>30?26:16,c:'#fff',a:ha,w:0,d:.18,t:0});}if(_mi&&t.alive)G.hitStop=Math.max(G.hitStop||0,.035);if(_mi&&from&&from.alive)for(let i=0;i<5;i++)parts.push({x:t.x,y:t.y,vx:rnd(-140,140),vy:rnd(-140,140),l:.22,c:'#ffffff',r:rnd(1.5,3)});if(t===me())floats.push({x:t.x,y:t.y-48,t:'⚔ '+(from?from.name:'HASAR'),c:'#ff9f9f',l:.9});if(t.hp<=0&&canDown(t)){goDown(t,from);return;}if(t.hp<=0){t.down=false;t.hp=0;t.alive=false;t.kx=from&&from.cs?from.cs.k||'':'';t.deaths=(t.deaths||0)+1;t.streak=0;if(_mi){G.hitStop=Math.max(G.hitStop||0,.14);G.shake=Math.max(G.shake||0,.5);G.flash=Math.max(G.flash||0,.28);}if(inView(t.x,t.y,80)){rings.push({x:t.x,y:t.y,t:0,c:'#ff5b6e'});burst(t.x,t.y,'#ff5b6e',18);}if(_mi)floats.push({x:t.x,y:t.y-30,t:POWS[ri(0,POWS.length-1)],pow:1,c:'#FF3B4E',bg:'#FFD34D',rot:rnd(-.3,.2),l:1.2});if(from&&from.alive){from.kills++;if(G.ti&&G.tk&&from.team>=0&&from.team<G.tk.length&&from.team!==t.team)G.tk[from.team]++;{const kx=G.br?32+(t.lvl||1)*10:12+(t.lvl||1)*4;from.xp+=kx;from.earned=(from.earned||0)+kx;if(from.id===myId)floats.push({x:from.x,y:from.y-70,t:'+'+kx+' XP',c:'#7CFC9A',l:1});}from.streak=(from.streak||0)+1;from.score+=50+(from.streak>=3?from.streak*15:0);qAdd(from,'kill',1);{const mq=me();if(mq&&(t===mq||Math.hypot(t.x-mq.x,t.y-mq.y)<750))sfx('die',{v:t===mq?1:.45});}if(from===me()){sfx('kill');play3E(SEV3.killDing);onMyKill(from);if(from.streak===3||from.streak===6)voice('war_target_destroyed');}G.killFeed=G.killFeed||[];G.killFeed.unshift({k:from.name,v:t.name,c:from.col||'#ffd34d',t:performance.now()});if(G.killFeed.length>5)G.killFeed.pop();floats.push({x:t.x,y:t.y-30,t:'☠ '+from.name,c:'#ff5b6e',l:1.4});if(from.streak>0&&from.streak%3===0){floats.push({x:from.x,y:from.y-52,t:'🔥 SERİ ×'+from.streak,c:'#ff9f1c',l:1.6});chatPush(from.name,'SERİ ×'+from.streak+'! 🔥');}else if(from.streak>=2)floats.push({x:from.x,y:from.y-46,t:'⚡x'+from.streak,c:'#9adcff',l:.9});}else floats.push({x:t.x,y:t.y-30,t:'☠',c:'#ff5b6e',l:1});}}
function applyLoot(p,it){if(!p||!p.alive||!it)return;
 if(it.k==='w'){const wk=it.w,wd=WEAPONS[wk];if(!wd)return;
  p.inv=p.inv||[];const cls=wd.cls||'pri',maxS=G.pubg?3:2;
  let slot=p.inv.findIndex(x=>x&&(WEAPONS[x].cls||'pri')===cls);
  if(slot<0)slot=p.inv.findIndex(x=>!x);if(slot<0&&p.inv.length<maxS)slot=p.inv.length;
  if(slot<0){let low=0;for(let i=1;i<p.inv.length;i++)if((WEAPONS[p.inv[i]].t||1)<(WEAPONS[p.inv[low]].t||1))low=i;slot=low;}
  p.inv[slot]=wk;p.ammo=p.ammo||{};const cur=p.ammo[wk];p.ammo[wk]={m:effMag(p,wk),res:(cur?cur.res:0)+effMag(p,wk)*4};
  const eqTier=(WEAPONS[p.weapon]||{}).t||0;if((wd.t||1)>eqTier||!p.weapon){p.wslot=slot;p.weapon=wk;}
  floats.push({x:p.x,y:p.y-58,t:wd.em+' '+wd.n+'!',c:WTIERC[wTier(wd)]||'#ffd34d',l:1.7});if(p.id===myId)sfx('pickup');}
 else if(it.k==='h'||it.k==='v'){const g=p.gear||(p.gear={h:0,v:0}),key=it.k,lv=PG_GEAR[key][it.v];
  if(it.v>(g[key]||0)){g[key]=it.v;floats.push({x:p.x,y:p.y-58,t:lv.em+' '+lv.n+' kuşanıldı!',c:lv.c,l:1.6});if(p.id===myId)sfx('shield');}
  else floats.push({x:p.x,y:p.y-58,t:lv.em+' '+lv.n+' (daha iyi zaten var)',c:'#9aa',l:1});}
 else if(it.k==='att'){const a=PG_ATT[it.a];p.att=p.att||{};p.att[it.a]=(p.att[it.a]||0)+1;
  if(p.bot){const wk=p.weapon||(p.inv||[]).find(Boolean);if(wk&&WEAPONS[wk].cls!=='mel'){p.watt=p.watt||{};p.watt[wk]=p.watt[wk]||{};if(!p.watt[wk][it.a]){p.watt[wk][it.a]=1;p.att[it.a]--;floats.push({x:p.x,y:p.y-58,t:a.em+' '+a.n+' takıldı!',c:'#7dd3ff',l:1.5});if(p.id===myId)sfx('swap');return;}}}
  floats.push({x:p.x,y:p.y-58,t:a.em+' '+a.n+' çantada! (B ile tak)',c:'#7dd3ff',l:1.5});if(p.id===myId)sfx('swap');}
 else if(it.k==='med'){p.meds=p.meds||{};p.meds[it.m]=(p.meds[it.m]||0)+1;const m=PG_MED[it.m];floats.push({x:p.x,y:p.y-58,t:m.em+' '+m.n+' +1',c:'#7CFC9A',l:1.4});if(p.id===myId)sfx('pickup');}
 else if(it.k==='ammo'){p.ammo=p.ammo||{};let n=0;for(const s of(p.inv||[])){if(!s)continue;const wd=WEAPONS[s];if(wd&&wd.mag){const a=p.ammo[s]||(p.ammo[s]={m:effMag(p,s),res:0});a.res+=effMag(p,s)*2;n++;}}
  if(p.weapon&&WEAPONS[p.weapon]&&WEAPONS[p.weapon].mag){const a=p.ammo[p.weapon]||(p.ammo[p.weapon]={m:0,res:0});a.res+=effMag(p,p.weapon)*2;n++;}
  floats.push({x:p.x,y:p.y-58,t:'📦 CEPHANE +'+n+' silah',c:'#ffd34d',l:1.4});if(p.id===myId)sfx('pickup');}}
function eqAtt(p){return (p&&p.watt&&p.watt[p.weapon])||{};}
function effMag(p,wk){const w=WEAPONS[wk];if(!w||!w.mag)return 0;return Math.round(w.mag*(1+.5*(((p.watt||{})[wk]||{}).mag||0)));}
function effW(p){const w=WEAPONS[p.weapon]||{},a=eqAtt(p);if(!Object.keys(a).length)return w;const o={...w};
 if(a.grip)o.cd=(o.cd||1)*Math.pow(.92,a.grip);if(a.scope){o.dmg=(o.dmg||1)*Math.pow(1.06,a.scope);o.life=(o.life||1)*Math.pow(1.18,a.scope);}return o;}
function useMed(p,key){if(!G||!G.pubg||!p.alive||p.useT>0)return;const M=p.meds||{};const hurt=p.hp<p.maxHp*.97;
 const go=mk=>{if((M[mk]||0)<=0)return false;M[mk]--;
  if(mk==='medkit'){p.hp=Math.min(p.maxHp,p.hp+p.maxHp*.6);floats.push({x:p.x,y:p.y-58,t:'💉 +%60 CAN!',c:'#7CFC9A',l:1.5});burst(p.x,p.y,'#7CFC9A',16);}
  else if(mk==='bandage'){p.hot={amt:40,t:8,t0:8};floats.push({x:p.x,y:p.y-58,t:'🩹 BANDAJ SARILIYOR',c:'#9fe8b0',l:1.5});}
  else if(mk==='pain'){p.hp=Math.min(p.maxHp,p.hp+p.maxHp*.15);p.spdT=12;floats.push({x:p.x,y:p.y-58,t:'💊 AĞRI KESİCİ + HIZ',c:'#ffd34d',l:1.5});burst(p.x,p.y,'#ffd34d',12);}
  else{p.spdT=20;floats.push({x:p.x,y:p.y-58,t:'🥤 ENERJİ İÇECEĞİ +%30 HIZ',c:'#7dd3ff',l:1.5});burst(p.x,p.y,'#7dd3ff',12);}
  if(p.id===myId)sfx('heal');return true;};
 if(key){if(go(key))return;floats.push({x:p.x,y:p.y-46,t:'📦 '+(PG_MED[key]?PG_MED[key].n:'Sarf')+' YOK',c:'#ff5b6e',l:1.1});return;}
 if((M.medkit||0)>0&&hurt&&go('medkit'))return;
 if((M.bandage||0)>0&&hurt&&go('bandage'))return;
 if((M.pain||0)>0&&(p.spdT||0)<=0&&go('pain'))return;
 if((M.drink||0)>0&&(p.spdT||0)<=0&&go('drink'))return;
 floats.push({x:p.x,y:p.y-46,t:'📦 SARF YOK — SANDIK AÇ',c:'#ff5b6e',l:1.2});}
function startReload(p){const w=WEAPONS[p.weapon];if(!w||!w.mag||p.relT>0)return;p.ammo=p.ammo||{};const em=effMag(p,p.weapon),a=p.ammo[p.weapon]||(p.ammo[p.weapon]={m:em,res:em*4});
 if(a.res<=0){if(p.id===myId)floats.push({x:p.x,y:p.y-46,t:'CEPHANE YOK!',c:'#ff5b6e',l:1});return;}
 p.relT=w.mag>40?1.9:w.mag>10?1.5:2.3;p.relW=p.weapon;if(p.id===myId)sfx('swap');}
function attack(p){if(p.cd>0||p.relT>0||!isFinite(p.x)||!isFinite(p.y))return;p.prot=0;const h=HEROES[p.hero]||HEROES.aci,u=p.upg,aspd=1+(u.aspd||0)*0.15,w=effW(p),em=effMag(p,p.weapon);
 if(w.mag&&!p.remote){p.ammo=p.ammo||{};const a=p.ammo[p.weapon]||(p.ammo[p.weapon]={m:em,res:em*4});
  if(a.m<=0){const wk=p.weapon;setTimeout(()=>{if(p.alive&&p.weapon===wk&&((p.ammo||{})[wk]||{m:1}).m<=0)startReload(p);},500);return;}a.m--;if(a.m<=0){const wk=p.weapon;setTimeout(()=>{if(p.alive&&p.weapon===wk&&((p.ammo||{})[wk]||{m:1}).m<=0)startReload(p);},500);}}
 const aim=(p.aim&&isFinite(p.aim.x)&&isFinite(p.aim.y))?p.aim:{x:p.x+Math.cos(p.face||0),y:p.y+Math.sin(p.face||0)};
 p.face=Math.atan2(aim.y-p.y,aim.x-p.x);if(p.bot){const er=[.34,.1,.025][G.diff??1];p.face+=rnd(-er,er);}const ad=dist(p,aim);p.cd=h.cd/aspd*(w.cd||1);
 const dmg0=(12+h.dmg*6)*(1+(u.dmg||0)*0.18)*(w.dmg||1)*((p.overT||0)>0?1.35:1)*(G.br&&!p.weapon?.5:1)*(p.bot?[.72,1,1.15][G.diff??1]:1),bs=(h.boltSpd||520)*(w.spd||1);
 const dmg=h.heavy?dmg0*1.9:dmg0,br2=(h.heavy?(h.boltR||7)+8:(h.boltR||7))+(w.r||0),bsp=h.heavy?bs*.5:bs,bl=(h.boltLife||.9)*(1+(u.rng||0)*.12)*(w.spd&&w.spd<1?1.5:1)*(w.life||1);
 if(h.blink&&ad>50&&ad<340){p.x=clamp(aim.x-Math.cos(p.face)*36,30,WORLD-30);p.y=clamp(aim.y-Math.sin(p.face)*36,30,WORLD-30);burst(p.x,p.y,'#ffd34d',12);}
 const mkB=a=>{G.bolts.push({x:p.x,y:p.y,vx:Math.cos(a)*bsp,vy:Math.sin(a)*bsp,dmg:dmg*1.05,from:p.id,team:p.team,t:0,life:bl,r:br2,pierce:(h.pierce?2:0)+(w.pierce||0),chain:!!(h.chain||w.chain),hit:{},c:w.c||h.c,slow:w.slow||h.slow,slowDur:w.slowDur||h.slowDur||1.2,knock:!!(h.knock||w.knock),splash:!!h.splash});};
 const n=w.multi||(h.dual?2:(h.multi||1));for(let i=0;i<n;i++)mkB(p.face+(n>1?(i-(n>1?(n-1)/2:0))*(w.spread||.16):0));
 if(h.slam){p.x=clamp(p.x+Math.cos(p.face)*16,30,WORLD-30);p.y=clamp(p.y+Math.sin(p.face)*16,30,WORLD-30);}
 if(p.id===myId)burst(p.x+Math.cos(p.face)*22,p.y+Math.sin(p.face)*22,h.c,8);if(p.id===myId)parts.push({x:p.x+Math.cos(p.face)*26,y:p.y+Math.sin(p.face)*26,vx:0,vy:0,l:.12,c:'#fff',r:7});
 if(p.id===myId)muzzle(p);shotSfx(p,p.id!==myId);}
function hitOre(o,dmg,p){o.hp-=dmg;burst(o.x+rnd(-o.r,o.r)*.5,o.y+rnd(-o.r,o.r)*.5,o.type==='gold'?'#FFD34D':o.type==='lava'?'#ff7a3d':'#8a6a4a',4);
 if(p&&p.quests){qAdd(p,'mine',1);if(o.type==='gold')qAdd(p,'gold',1);if(o.type==='core')qAdd(p,'boss',1);}
 if(o.hp<=0){const big=o.type==='core',gold=o.type==='gold',mult={gold:2.2,ruby:3.2,void:2.4}[o.type]||1,bx=o.type==='ruby'?ri(40,70):o.type==='void'?ri(30,55):big?100:ri(12,22),xp=Math.round(bx*mult),sh=big?30:ri(1,4);
  const nOrb=big?18:gold?9:(o.type==='ruby'||o.type==='void')?12:6;
  for(let i=0;i<nOrb;i++)G.orbs.push({x:o.x+rnd(-o.r,o.r),y:o.y+rnd(-o.r,o.r),v:xp/nOrb});
  o.respawn=big?30:gold?16:o.type==='ruby'?24:o.type==='void'?20:ri(8,15);floats.push({x:o.x,y:o.y-20,t:big?'💎 BOSS MADEN!':gold?'🪙 ALTIN!':'maden',c:big?'#FFB627':gold?'#FFD34D':'#c9a06a',l:1.4});if(p&&p.id===myId)sfx('mine');burst(o.x,o.y,gold?'#FFD34D':'#FFB627',big?34:gold?16:10);}}
function planePos(){if(G.plPos)return G.plPos;const pl=G.plane;if(!pl)return null;const k=clamp(pl.t/pl.dur,0,1);
 return{x:lerp(pl.x0,pl.x1,k),y:lerp(pl.y0,pl.y1,k)+Math.sin(pl.t*1.8)*9,a:Math.atan2(pl.y1-pl.y0,pl.x1-pl.x0)};}
const ZONE_SPD=[{settle:20,warn:24,shr:.78,min:200,lk:.38},{settle:15,warn:18,shr:.72,min:180,lk:.5},{settle:9,warn:12,shr:.6,min:150,lk:.72}];
function doorRect(hs){const T=10,DW=96,cx=hs.x+hs.w/2,cy=hs.y+hs.h/2;
 return hs.door===0?{x:cx-DW/2,y:hs.y,w:DW,h:T}:hs.door===1?{x:cx-DW/2,y:hs.y+hs.h-T,w:DW,h:T}:hs.door===2?{x:hs.x,y:cy-DW/2,w:T,h:DW}:{x:hs.x+hs.w-T,y:cy-DW/2,w:T,h:DW};}
function houseWalls(hs){const T=10,DW=96,out=[];
 const sides=[{x:hs.x,y:hs.y,w:hs.w,h:T,door:hs.door===0},{x:hs.x,y:hs.y+hs.h-T,w:hs.w,h:T,door:hs.door===1},{x:hs.x,y:hs.y,w:T,h:hs.h-T,door:hs.door===2},{x:hs.x+hs.w-T,y:hs.y,w:T,h:hs.h-T,door:hs.door===3}];
 for(const s of sides){if(s.door&&hs.doorOpen){if(s.h>s.w){const sg=Math.max(2,(s.h-DW)/2);out.push([s.x,s.y,s.w,sg],[s.x,s.y+s.h-sg,s.w,sg]);}else{const sg=Math.max(2,(s.w-DW)/2);out.push([s.x,s.y,sg,s.h],[s.x+s.w-sg,s.y,sg,s.h]);}}else out.push([s.x,s.y,s.w,s.h]);}
 return out;}
function houseAt(x,y){if(!G||!G.houses)return null;for(const hs of G.houses)if(x>hs.x+4&&x<hs.x+hs.w-4&&y>hs.y+4&&y<hs.y+hs.h-4)return hs;return null;}
function hiddenInside(x,y){const h=houseAt(x,y);if(!h)return false;const mp=me();return !(mp&&houseAt(mp.x,mp.y)===h);}
function toggleDoor(){if(!G||!G.houses)return;const p=me();if(!p||!p.alive)return;let best=null,bd=1e9;
 for(const hs of G.houses){const d=doorRect(hs),dd=Math.hypot(p.x-(d.x+d.w/2),p.y-(d.y+d.h/2));if(dd<bd){bd=dd;best=hs;}}
 if(best&&bd<110){best.doorOpen=!best.doorOpen;sfx(best.doorOpen?'doorO':'doorC');const d=doorRect(best);floats.push({x:d.x+d.w/2,y:d.y-14,t:best.doorOpen?'🚪 KAPI AÇIK':'🚪 KAPI KAPALI',c:'#ffd34d',l:1.1});}}
function botDoor(b){if(!G.houses||!b.alive)return;let bd=1e9,bs=null,bdR=null;
 for(const hs of G.houses){if(hs.doorOpen)continue;const d=doorRect(hs),dd=Math.hypot(b.x-(d.x+d.w/2),b.y-(d.y+d.h/2));if(dd<bd){bd=dd;bs=hs;bdR=d;}}
 if(!bs||bd>130)return;
 const inside=(x,y)=>x>bs.x+6&&x<bs.x+bs.w-6&&y>bs.y+6&&y<bs.y+bs.h-6;
 let nc=null,nd=1e9;for(const c of G.chests||[])if(!c.opened){const dd=dist(b,c);if(dd<nd){nd=dd;nc=c;}}
 const want=(b.aim&&inside(b.aim.x,b.aim.y))||(b._wp&&inside(b._wp.x,b._wp.y))||(nc&&inside(nc.x,nc.y));
 if(!want)return;
 bs.doorOpen=true;sfx('doorO');floats.push({x:bdR.x+bdR.w/2,y:bdR.y-14,t:'🚪',c:'#ffd34d',l:.8});}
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
  if(p.dive<=0){p.dive=0;p.cd=0;p.ifr=1.4;rings.push({x:p.x,y:p.y,t:0,c:'#9adcff'});burst(p.x,p.y,'#cbb89a',16);floats.push({x:p.x,y:p.y-36,t:'🪂 İNİŞ!',c:'#9adcff',l:1.3});if(p.id===myId){sfx(G.br?'land':'respawn');if(G.br)setTimeout(()=>{if(Math.random()<.5)say('fight');else voice('war_go_go_go');},250);}
   if(G.br)G.falling.push({x:clamp(p.x+rnd(-170,170),60,WORLD-60),y:clamp(p.y+rnd(-170,170),60,WORLD-60),t:0,weapon:pickWeapon(Math.random,1,3),big:false});}
  return;}
 recalc(p);const spd=(150*h.spd)*(1+(p.upg.spd||0)*0.10)*(p.ifr>0?.55:1)*((p.rageT||0)>0?1.3:1)*((p.stunT||0)>0?0:1)*(p.down?.28:1)*(G.pubg?((1+.06*(eqAtt(p).stock||0))*((p.spdT||0)>0?1.3:1)):1)*(p.ads?.72:1);
 p.dashT=Math.max(0,(p.dashT||0)-dt);p.dashCd=Math.max(0,(p.dashCd||0)-dt);
 abTick(p,dt);if(abBuf&&p.id===myId){abBuf=false;useAbility(p);}
 if((dashBuf&&p.id===myId)||p._dashReq){if(p.id===myId)dashBuf=false;p._dashReq=false;if(p.veh&&p.drv){vehBoost(p);}else if(p.dashCd<=0&&!p.down&&!p.veh){if(p.xp>=8||p.lvl<=3){p.xp-=p.lvl<=3?0:8;qAdd(p,'dash',1);p.dashT=.2;p.dashCd=Math.max(.3,.9*(1-(p.upg.dash||0)*.15));const a=(p.inp.x||p.inp.y)?Math.atan2(p.inp.y,p.inp.x):p.face;p.dashX=Math.cos(a);p.dashY=Math.sin(a);burst(p.x,p.y,'#FFD34D',10);if(p.id===myId)sfx('dash');floats.push({x:p.x,y:p.y-30,t:'💨',c:'#FFD34D',l:.5});}else floats.push({x:p.x,y:p.y-30,t:'XP yok!',c:'#ff5b6e',l:.8});}}
 const dashing=p.dashT>0&&isFinite(p.dashX)&&isFinite(p.dashY),tvx=p.inp.x*spd,tvy=p.inp.y*spd;
 p.vx=lerp(p.vx,dashing?p.dashX*(p.lunge?p.lunge.spd:640):tvx,dashing?.5:.2);p.vy=lerp(p.vy,dashing?p.dashY*(p.lunge?p.lunge.spd:640):tvy,dashing?.5:.2);
 p.x=clamp(p.x+p.vx*dt,30,WORLD-30);p.y=clamp(p.y+p.vy*dt,30,WORLD-30);
 housePush(p);
 if(Math.hypot(p.vx,p.vy)>20)p.face=Math.atan2(p.vy,p.vx);
 if(Math.hypot(p.vx,p.vy)>90&&Math.random()<dt*9)parts.push({x:p.x,y:p.y+pr(p)*.7,vx:-p.vx*.1+rnd(-14,14),vy:-p.vy*.1+rnd(-14,14),l:.4,c:p.id===myId?'rgba(255,211,77,.55)':'rgba(200,190,220,.4)',r:rnd(1.5,3)});
 p.cd=Math.max(0,p.cd-dt);p.ifr=Math.max(0,p.ifr-dt);p.hurt=Math.max(0,p.hurt-dt);p.prot=Math.max(0,p.prot-dt);p.bulwark=Math.max(0,(p.bulwark||0)-dt);p.overT=Math.max(0,(p.overT||0)-dt);p.spdT=Math.max(0,(p.spdT||0)-dt);p.useT=Math.max(0,(p.useT||0)-dt);
 if(p.relT>0){p.relT-=dt;if(p.relT<=0){p.relT=0;const wk=p.relW||p.weapon,w2=WEAPONS[wk],a2=p.ammo&&p.ammo[wk];if(w2&&a2){const em2=effMag(p,wk);a2.m=em2;a2.res=Math.max(0,a2.res-em2);floats.push({x:p.x,y:p.y-46,t:'🔄 ŞARJÖR DOLDU',c:'#7dd87d',l:1});if(p.id===myId)sfx('confirm');}}}
 if(G.pubg&&p.hot){p.hot.t-=dt;p.hp=Math.min(p.maxHp,p.hp+p.hot.amt/p.hot.t0*dt);if(Math.random()<dt*6)parts.push({x:p.x+rnd(-12,12),y:p.y+rnd(-12,12),vx:0,vy:-26,l:.4,c:'#7CFC9A',r:2});if(p.hot.t<=0){p.hot=null;floats.push({x:p.x,y:p.y-42,t:'💚 İYİLEŞTİ!',c:'#7CFC9A',l:1});}}
 if(p.healT>0&&!p.down){if(p.hp>=p.maxHp||Math.hypot(p.inp.x,p.inp.y)>.15)p.healT=0;else{p.healT-=dt;p.hp=Math.min(p.maxHp,p.hp+24*dt);if(Math.random()<dt*8)parts.push({x:p.x+rnd(-14,14),y:p.y+rnd(-14,14),vx:0,vy:-30,l:.4,c:'#7CFC9A',r:2});if(p.healT<=0){p.healT=0;p.hp=Math.min(p.maxHp,p.hp+8);floats.push({x:p.x,y:p.y-42,t:'💚 İYİLEŞTİ!',c:'#7CFC9A',l:1.1});}}}
 if(p.inp.atk&&!((p.stunT||0)>0)&&!p.down&&!(p.veh&&p.drv&&p.inJet))attack(p);
 if(p.down){}else if(p.upg.regen)p.hp=Math.min(p.maxHp,p.hp+p.upg.regen*8*dt);else if(p.hurt<=0)p.hp=Math.min(p.maxHp,p.hp+1.6*dt);
 p.magnet=90*(1+(p.upg.mag||0)*0.5);
 // xp yetmediğinde lvl atlama
 if(!G.pubg&&p.xp>=p.xpN&&!(net&&!net.isHost&&p.id===myId)){p.xp-=p.xpN;p.lvl++;p.xpN=xpNeed(p.lvl);p.score+=p.lvl*25;levelUp(p);}
 if(p.pendingLv&&p.id!==myId){p.autoT=(p.autoT||0)+dt;if(p.autoT>(p.remote&&!p.bot?25:0.9)){p.autoT=0;const o=p.bot?(UPGRADES.find(u=>u.id===['dmg','aspd','hp','dmg','spd','aspd','hp','abcd'][(p.lvl+ri(0,2))%8])||UPGRADES[0]):UPGRADES[ri(0,UPGRADES.length-1)];p.upg[o.id]=(p.upg[o.id]||0)+1;p.pendingLv--;if(p.pendingLv<=0){p.pendingLv=0;G.paused=false;}}}
 p.score=p.kills*80+p.lvl*100+Math.floor((p.mined||0)*.6)+Math.round(pr(p))*3;
 if(p.veh)vehSeat(p);
 if(!isFinite(p.x)||!isFinite(p.y)||!isFinite(p.vx)||!isFinite(p.vy)||!isFinite(p.face)||!isFinite(p.hp)){
  if(!isFinite(p.x))p.x=WORLD/2;if(!isFinite(p.y))p.y=WORLD/2;if(!isFinite(p.vx))p.vx=0;if(!isFinite(p.vy))p.vy=0;if(!isFinite(p.face))p.face=0;if(!isFinite(p.hp))p.hp=p.maxHp;}
}
function levelUp(p){p.pendingLv=(p.pendingLv||0)+1;rings.push({x:p.x,y:p.y,t:0,c:p.col||'#FFD34D'});burst(p.x,p.y,p.col||'#FFD34D',16);if(p.id===myId)G.flash=.45;
 if(p.id===myId){sfx('lvl');if(p.lvl%5===0)setTimeout(()=>voice('level_up'),500);}
 if(p.id===myId){if(p.lvl===3||p.lvl%10===0)heroPick(p);else openUpg();}
 else if(p.bot&&(p.lvl===3||p.lvl%10===0)){const mx=p.lvl===3?1:Math.min(5,p.lvl/10|0);p.hist=p.hist||[];let l=Object.keys(HEROES).filter(id=>HEROES[id].tier<=mx&&HEROES[id].tier>=Math.max(1,mx-1)&&!p.hist.includes(id));if(!l.length)l=Object.keys(HEROES).filter(id=>HEROES[id].tier<=mx&&HEROES[id].tier>0);const id=l[ri(0,l.length-1)],h=HEROES[id];p.hero=id;p.em=h.em;p.col=h.c;p.hist.push(id);recalc(p);p.pendingLv=Math.max(0,p.pendingLv-1);}}
function heroPick(p){const maxT=p.lvl===3?1:Math.min(5,p.lvl/10|0);p.hist=p.hist||[];
 let list=Object.entries(HEROES).filter(([id,h])=>h.tier<=maxT&&!p.hist.includes(id));
 if(list.length<3)list=Object.entries(HEROES).filter(([id,h])=>h.tier<=maxT);
 const htype=id=>{const h=HEROES[id],rg=(h.boltLife||.9)*(h.boltSpd||520);return rg<190?'🥊 Yakın':rg<380?'🎯 Orta':'💥 Menzilli';};
 ui.innerHTML=`<div class="panel" style="max-width:560px;pointer-events:auto"><h1>SEVİYE <em>${p.lvl}</em></h1><p>Kahramanını seç — her 10 levelde bir değiştirebilirsin <span class="dim">(oyun devam ediyor)</span></p>
 <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">${list.map(([id,h])=>`<div class="upg hero-pick ${p.hero===id?'on':''}" data-hh="${id}"><div class="em"><img class="hav" src="${heroAvatar(id)}" alt=""></div><b>${h.n}</b><small>${htype(id)}<br>${h.perk}${AB[id]?'<br><b style="color:#FFD34D">⚡ Q: '+AB[id].n+'</b>':''}</small></div>`).join('')}</div>
 <button class="big ghost" id="hpSkip" style="margin-top:10px">ŞİMDİLİK GEÇ</button></div>`;ui.style.pointerEvents='none';
 $('#hpSkip').onclick=()=>{p.pendingLv--;ui.innerHTML='';ui.style.pointerEvents='';if(p.pendingLv>0)openUpg();};
 $$('.hero-pick').forEach(el=>el.onclick=()=>{const h=HEROES[el.dataset.hh];if(!p.hist.includes(el.dataset.hh))p.hist.push(el.dataset.hh);p.hero=el.dataset.hh;p.em=h.em;p.col=h.c;recalc(p);p.hp=p.maxHp;sfx('lvl');if(net&&!net.isHost&&net.hostConn)try{net.hostConn.send({t:'pick',h:el.dataset.hh});}catch(e){}if(AB[p.hero]&&!window.__abTip){window.__abTip=1;setTimeout(()=>toast('⚡ SÜPER GÜÇ: '+AB[p.hero].n+' — Q tuşu / sağ tık / ⚡ butonu'),400);}
  const nm=$('#hName');if(nm)nm.textContent=p.name+' · '+h.n;p.pendingLv--;ui.innerHTML='';ui.style.pointerEvents='';if(p.pendingLv>0)openUpg();});}
function openUpg(){const p=me();if(!p||!p.pendingLv)return;showUpg(p);}
const BRNAME={a:'⚔️ Saldırı',d:'👟 Çeviklik',h:'❤️ Dayanıklılık',u:'✨ Ustalık'};
function showUpg(p){const bl={a:0,d:0,h:0,u:0};for(const k in p.upg){const o=UPGRADES.find(u=>u.id===k);if(o)bl[o.br]=(bl[o.br]||0)+p.upg[k];}
 ui.innerHTML=`<div class="panel" style="max-width:660px;pointer-events:auto"><h1>LEVEL <em>${p.lvl}</em></h1><p>Yetenek ağacı — <b style="color:#FFD34D">istediğin özelliği seç</b> · kalan hak: ${p.pendingLv} <span class="dim">(oyun devam ediyor)</span></p>
 <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;text-align:left">${Object.keys(BRNAME).map(b=>`<div><div style="color:#FFD34D;font-weight:800;margin-bottom:4px;font-size:12px">${BRNAME[b]}</div>${UPGRADES.filter(o=>o.br===b).map(o=>`<div class="upg" data-u="${o.id}" style="margin-bottom:6px"><div class="em">${o.em}</div><b>${o.n}</b><small>Sv${p.upg[o.id]||0} · ${o.d}</small></div>`).join('')}</div>`).join('')}</div>
 <button class="big ghost" id="upgSkip" style="margin-top:10px">GEÇ</button></div>`;ui.style.pointerEvents='none';
 $('#upgSkip').onclick=()=>{p.pendingLv=0;sfx('click');ui.innerHTML='';ui.style.pointerEvents='';};
 $$('.upg').forEach(el=>el.onclick=()=>{const o=UPGRADES.find(u=>u.id===el.dataset.u);p.upg[o.id]=(p.upg[o.id]||0)+1;p.pendingLv--;sfx('lvl');if(net&&!net.isHost&&net.hostConn)try{net.hostConn.send({t:'upg',u:o.id});}catch(e){}if(p.pendingLv>0)showUpg(p);else{ui.innerHTML='';ui.style.pointerEvents='';}});}
/* ---------- BR botu: silah toplar, mesafe korur, yana kayar, mermiden kaçar, öne nişan alır, iyileşir ---------- */
function brBot(b,dt,rx,ry,foes){const h=HEROES[b.hero]||HEROES.aci,w=WEAPONS[b.weapon]||{},bsp=(h.boltSpd||520)*(w.spd||1),brg=Math.max(120,(h.boltLife||.9)*bsp*.95),melee=brg<230;
 const sight=Math.min(760,Math.max(520,brg*1.6)),now=performance.now();
 const go=(ax,ay,s)=>{s=s||1;const l=Math.hypot(ax,ay)||1;b.inp.x=ax/l*s+rx;b.inp.y=ay/l*s+ry;};
 /* hedef: görebildiği en yakın / en zayıf rakip; mevcut hedefe sadakat */
 let tgt=null,ts=1e9;for(const q of foes){const d=dist(b,q);if(d>sight)continue;if(houseAt(q.x,q.y)&&houseAt(q.x,q.y)!==houseAt(b.x,b.y)&&d>140)continue;
  const sc=d+(q.hp/q.maxHp)*220-(q.id===b.tgtId?200:0)-(b.lastDmg&&b.lastDmg.n===q.name&&now-b.lastDmg.at<3000?260:0);if(sc<ts){ts=sc;tgt=q;}}
 b.tgtId=tgt?tgt.id:null;
 /* gelen mermiden kaç */
 let dodge=null;for(const bl of G.bolts){if(bl.from===b.id||(TM()&&bl.team===b.team))continue;const dx=b.x-bl.x,dy=b.y-bl.y,d=Math.hypot(dx,dy);if(d>190||d<1)continue;const vs=Math.hypot(bl.vx,bl.vy)||1,cos=(dx*bl.vx+dy*bl.vy)/(d*vs);if(cos>.9){dodge={x:-bl.vy/vs,y:bl.vx/vs};if(dx*dodge.x+dy*dodge.y<0){dodge.x*=-1;dodge.y*=-1;}break;}}
 const hpR=b.hp/b.maxHp,low=hpR<.35,armed=!!b.weapon;
 /* iyileş: yakında kimse yoksa dur ve iyileş */
 if(hpR<.65&&!tgt&&(!b.lastDmg||now-b.lastDmg.at>2500)&&!(b.healT>0)){b.healT=2.6;}
 if(b.healT>0&&!tgt){b.inp.x=0;b.inp.y=0;b.inp.atk=false;return;}
 /* yerdeki silah/ilaç/kalkanı topla */
 if(G.worbs&&G.worbs.length&&(!tgt||dist(b,tgt)>420)){let wo=null,wd=1e9;for(const o of G.worbs){if(o.t<.3)continue;const want=o.weapon?(!armed||(o.weapon!==b.weapon&&(b.inv||[]).length<2)):o.kind==='med'?hpR<.9:o.kind==='sh'?(b.sh||0)<60:true;if(!want)continue;const d=dist(b,o);if(d<wd){wd=d;wo=o;}}
  if(wo&&wd<(armed?420:650)){go(wo.x-b.x,wo.y-b.y);b.inp.atk=false;b.aim={x:wo.x,y:wo.y};return;}}
 /* PUBG: yerdeki loot itemlerini topla — silah yoksa veya canı azsa öncelik */
 if(G.pubg&&G.loot&&G.loot.length&&(!tgt||dist(b,tgt)>380)){let lo=null,ld=1e9;for(const o of G.loot){let want=false;
   if(o.k==='w')want=!b.weapon||(WEAPONS[o.w]&&WEAPONS[o.w].t>(WEAPONS[b.weapon]||{}).t);
   else if(o.k==='h'||o.k==='v')want=(o.v>(b.gear?b.gear[o.k]:0));
   else if(o.k==='med')want=hpR<.95||o.m==='bandage'||o.m==='medkit';
   else if(o.k==='att')want=!!b.weapon;
   else if(o.k==='ammo')want=!!b.weapon;
   if(!want)continue;const d=dist(b,o);if(d<ld){ld=d;lo=o;}}
  if(lo&&ld<(armed?380:700)){go(lo.x-b.x,lo.y-b.y);b.inp.atk=false;b.aim={x:lo.x,y:lo.y};return;}}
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
function botThink(b,dt){if(!b.alive)return;if((G.sq||1)>1&&!b.plane&&!(b.dive>0)&&botSquad(b,dt))return;if(b.plane){b.planeT=(b.planeT||0)+dt;if(b.planeT>(b.jumpAt||(b.jumpAt=(G.plane?G.plane.dur*(.22+Math.random()*.62):8+Math.random()*9)))){b.plane=false;b.dive=H*(.9+Math.random()*.15);floats.push({x:b.x,y:b.y-40,t:'🪂',c:'#9adcff',l:.8});}b.inp.x=0;b.inp.y=0;b.inp.atk=false;b.aim={x:b.x,y:b.y};return;}if(b.dive>0){const zx=G.zone?G.zone.x:WORLD/2,zy=G.zone?G.zone.y:WORLD/2;b.inp.x=(zx-b.x)/WORLD*1.4+rnd(-.3,.3);b.inp.y=(zy-b.y)/WORLD*1.4+rnd(-.3,.3);b.inp.atk=false;b.aim={x:zx,y:zy};return;}b.tgtId=null;
 // takılma algılama + kurtarma — duvar/ev/kayaya saplanırsa yana kaç
 b._mT=(b._mT||0)+dt;
 if(b._mT>1&&!b.veh){const mv=b._lx===undefined?999:Math.hypot(b.x-b._lx,b.y-b._ly);if(mv<45&&Math.hypot(b.inp.x||0,b.inp.y||0)>.35)b._st=(b._st||0)+1;else b._st=0;b._lx=b.x;b._ly=b.y;b._mT=0;
  if(b._st>=2){b._st=0;b._escT=.7;b._escA=Math.atan2(b.vy||0,b.vx||1)+(Math.random()<.5?1:-1)*(1.1+Math.random());}}
 if(!b.veh&&(b._escT||0)>0){b._escT-=dt;const ea=b._escA;b.inp={x:Math.cos(ea),y:Math.sin(ea),atk:false};b.aim={x:b.x+Math.cos(ea)*90,y:b.y+Math.sin(ea)*90};return;}
 botDoor(b);
 // bot da her 10 levelde kahraman değiştirir (oyuncuyla aynı kural)
 if((b.lvl===3||(b.lvl>=10&&b.lvl%10===0))&&(b.heroSeen||0)!==b.lvl){b.heroSeen=b.lvl;const maxT=b.lvl===3?1:Math.min(5,b.lvl/10|0),bt=Math.max(0,maxT-1);let list=Object.entries(HEROES).filter(([id,h])=>h.tier<=bt&&id!==b.hero&&!(b.hist||[]).includes(id));if(list.length<3)list=Object.entries(HEROES).filter(([id,h])=>h.tier<=maxT&&id!==b.hero&&!(b.hist||[]).includes(id));if(!list.length)list=Object.entries(HEROES).filter(([id,h])=>h.tier<=maxT&&id!==b.hero);if(list.length){const[id,h]=list[ri(0,list.length-1)];b.hist=b.hist||[];if(!b.hist.includes(id))b.hist.push(id);b.hero=id;b.em=h.em;b.col=h.c;recalc(b);b.hp=b.maxHp;floats.push({x:b.x,y:b.y-50,t:'⬆ '+h.n,c:h.c,l:1.4});}}
 const foes=G.players.filter(q=>q.alive&&q!==b&&(!TM()||q.team!==b.team));
 let near=null,nd=1e9,tgt=null,ts=1e9;
 for(const q of foes){if(!isFinite(q.x)||!isFinite(q.y))continue;const d=dist(b,q);
  if(d<nd){nd=d;near=q;}
  if(d<560&&!G.br){const foc=G.players.reduce((n,b2)=>n+(b2!==b&&b2.bot&&b2.alive&&b2.tgtId===q.id&&(!TM()||b2.team===b.team)?1:0),0);const sc=(q.hp/q.maxHp)*1000+d+(TM()?-foc*320:foc*450)+(q.lvl-b.lvl)*140;if(sc<ts){ts=sc;tgt=q;}}}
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
 const eng=td&&(bd<Math.max(230,brg*1.2+90)||(lowHp&&bd<400))&&(b.lvl+2>=td.lvl||Math.random()<.35);
 if(td&&eng){botFight(b,td,bd,brg,rx,ry,dt);
 } else { // maden/baz ara — nadir cevherlere öncelik
   if(G.ti){if(b._hunt===undefined)b._hunt=Math.random()<.65;if(b._hunt&&near&&nd<2600&&b.hp>b.maxHp*.5){const a=Math.atan2(near.y-b.y,near.x-b.x);b.inp.x=Math.cos(a)+rx+rnd(-.3,.3);b.inp.y=Math.sin(a)+ry+rnd(-.3,.3);b.inp.atk=false;b.aim={x:near.x,y:near.y};return;}let m=null,md=1e9;for(const q of G.players)if(q!==b&&q.alive&&q.team===b.team){const d=dist(b,q);if(d<md){md=d;m=q;}}if(m&&md>700&&Math.random()<.97){const a=Math.atan2(m.y-b.y,m.x-b.x);b.inp.x=Math.cos(a)+rx;b.inp.y=Math.sin(a)+ry;b.inp.atk=false;b.aim={x:m.x,y:m.y};return;}}
   if(G.teams){let bb=null,bbd=1e9;for(const bs of G.bases)if(bs.hp>0&&bs.team!==b.team){const d=dist(b,bs);if(d<bbd){bbd=d;bb=bs;}}
    if(bb&&bbd<720){const a=Math.atan2(bb.y-b.y,bb.x-b.x);b.inp.x=Math.cos(a)+rx;b.inp.y=Math.sin(a)+ry;b.inp.atk=bbd<Math.min(bb.r+140,brg*.8);b.aim={x:bb.x,y:bb.y};return;}}
   if((G.br||!b.weapon)&&G.chests){let ch=null,cdd=1e9;for(const c of G.chests)if(!c.opened){const d=dist(b,c);if(d<cdd){cdd=d;ch=c;}}if(ch&&cdd<850){const a=Math.atan2(ch.y-b.y,ch.x-b.x);b.inp.x=Math.cos(a)+rx;b.inp.y=Math.sin(a)+ry;if(G.pubg){b.inp.atk=false;if(cdd<ch.r+90)openChestNow(ch,b.id);}else b.inp.atk=cdd<ch.r+100;b.aim={x:ch.x,y:ch.y};return;}}
   let ore=null,os=1e9;for(const o of G.ores){if(o.hp<=0)continue;const d=dist(b,o)-(o.type==='core'?350:o.type==='ruby'?160:o.type==='void'?120:o.type==='gold'?70:0);if(d<os){os=d;ore=o;}}
   if(ore){const a=Math.atan2(ore.y-b.y,ore.x-b.x),od=dist(b,ore);b.inp.x=Math.cos(a)+rx;b.inp.y=Math.sin(a)+ry;b.inp.atk=od<Math.min(ore.r+95,brg*.8);b.aim={x:ore.x,y:ore.y};}
   else{b.inp.x=rnd(-1,1)+rx;b.inp.y=rnd(-1,1)+ry;b.inp.atk=false;b.aim={x:b.x+b.inp.x*100,y:b.y+b.inp.y*100};}
 }}
/* ---------- PUBG ekipman menüsü (B) ---------- */
let __attEl=null,attSel=null;
function attMenuEl(){if(__attEl)return __attEl;__attEl=document.createElement('div');__attEl.style.cssText='position:fixed;inset:0;z-index:70;display:none;align-items:center;justify-content:center;background:rgba(5,4,10,.74);';__attEl.innerHTML='<div id="attPanel" style="background:#17142a;border:3px solid #FFD34D;border-radius:14px;padding:18px 22px;min-width:360px;max-width:520px;color:#eee;"></div>';
 __attEl.addEventListener('click',e=>{if(e.target===__attEl)__attEl.style.display='none';});document.body.appendChild(__attEl);return __attEl;}
function toggleAttMenu(){const p=me();if(!p||!G||!G.pubg)return;const el=attMenuEl();if(el.style.display!=='none'){el.style.display='none';return;}renderAttMenu(p);el.style.display='flex';}
function renderAttMenu(p){const el=attMenuEl(),inv=(p.inv||[]).map((w,i)=>({w,i})).filter(o=>o.w&&WEAPONS[o.w].cls!=='mel');
 if(!inv.some(o=>o.w===attSel))attSel=inv.length?inv[0].w:null;
 const used={};for(const wk in(p.watt||{}))for(const k in p.watt[wk])used[k]=(used[k]||0)+p.watt[wk][k];
 const eq=attSel?(p.watt&&p.watt[attSel])||{}:{};const bs='padding:7px 10px;border-radius:8px;border:2px solid #3a3560;background:#241f42;color:#eee;font-weight:700;cursor:pointer;font-size:14px;';
 let h=`<div style="font-weight:900;font-size:19px;color:#FFD34D;margin-bottom:12px">🔧 EKİPMAN <span style="font-size:12px;color:#9aa;font-weight:400">— B / ESC kapat</span></div>`;
 h+=`<div style="display:flex;gap:8px;margin-bottom:14px;flex-wrap:wrap">`+(inv.length?inv.map(o=>`<button data-w="${o.w}" style="${bs}${attSel===o.w?'border-color:#FFD34D;color:#FFD34D':''}">${WEAPONS[o.w].em} ${WEAPONS[o.w].n}</button>`).join(''):'<span style="color:#9aa">Ekipman takılabilir silah yok (tabanca/melee hariç)</span>')+`</div>`;
 if(attSel){
  h+=`<div style="color:#7dd3ff;font-size:13px;font-weight:700;margin-bottom:6px">TAKILI — çıkarmak için tıkla</div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px">`;
  for(const ak in PG_ATT){const c=eq[ak]||0;h+=`<button data-un="${ak}" ${c?'':'disabled'} title="${PG_ATT[ak].d}" style="${bs}${c?'':'opacity:.35;cursor:default'}">${PG_ATT[ak].em} ${PG_ATT[ak].n}${c?' ×'+c:''}</button>`;}
  h+=`</div><div style="color:#7CFC9A;font-size:13px;font-weight:700;margin-bottom:6px">ENVANTER — takmak için tıkla</div><div style="display:flex;gap:8px;flex-wrap:wrap">`;
  for(const ak in PG_ATT){const av=(p.att&&p.att[ak]||0)-(used[ak]||0);h+=`<button data-in="${ak}" ${av>0?'':'disabled'} title="${PG_ATT[ak].d}" style="${bs}${av>0?'':'opacity:.35;cursor:default'}">${PG_ATT[ak].em} ${PG_ATT[ak].n} ×${av}</button>`;}
  h+=`</div><div style="margin-top:12px;font-size:12px;color:#9aa">${WEAPONS[attSel].em} ${WEAPONS[attSel].n} — 🔭 dürbün nişanda zoom verir, 🎯 ateşi hızlandırır, 📎 şarjörü büyütür, 🪵 koşmayı hızlandırır</div>`;}
 el.querySelector('#attPanel').innerHTML=h;
 el.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{attSel=b.dataset.w;sfx('click');renderAttMenu(p);});
 el.querySelectorAll('[data-in]').forEach(b=>b.onclick=()=>{const ak=b.dataset.in;if(!p.watt)p.watt={};p.watt[attSel]=p.watt[attSel]||{};p.watt[attSel][ak]=(p.watt[attSel][ak]||0)+1;p.att=p.att||{};p.att[ak]=(p.att[ak]||0)-1;floats.push({x:p.x,y:p.y-58,t:PG_ATT[ak].em+' '+PG_ATT[ak].n+' takıldı!',c:'#7dd3ff',l:1.2});sfx('swap');renderAttMenu(p);});
 el.querySelectorAll('[data-un]').forEach(b=>b.onclick=()=>{const ak=b.dataset.un;if(!p.watt[attSel]||!p.watt[attSel][ak])return;p.watt[attSel][ak]--;p.att=p.att||{};p.att[ak]=(p.att[ak]||0)+1;if(!p.watt[attSel][ak])delete p.watt[attSel][ak];floats.push({x:p.x,y:p.y-58,t:PG_ATT[ak].em+' '+PG_ATT[ak].n+' çıkarıldı',c:'#9aa',l:1.1});sfx('swap');renderAttMenu(p);});}
/* ---------- oyun akışı ---------- */
function cycleSpec(d){const mp=me(),al=G.players.filter(p=>p.alive).sort((a,b)=>(mate(mp,b)?1:0)-(mate(mp,a)?1:0));if(!al.length)return;let i=al.findIndex(p=>p.id===G.specId);i=((i<0?0:i)+d+al.length)%al.length;G.specId=al[i].id;sfx('click');}
function me(){return G.players.find(p=>p.id===myId);}
function newGame(mode,cfg){cfg=cfg||{};const seed=cfg.seed||(Math.random()*1e9|0);
 const np=cfg.np||(1+(cfg.bots??cfgBots??19)+(mode==='online'?4:0));WORLD=cfg.world||Math.round((cfg.br||cfg.pubg)?clamp(5200+np*46,6000,9800):clamp(3600+np*60,3600,5400));
 const gw=genWorld(seed,!!(cfg.br||cfg.pubg),!!cfg.pubg);
 G={mode,players:[],ores:gw.ores,chests:gw.chests,houses:gw.houses,worbs:[],orbs:[],bolts:[],swingsLocal:[],time:(cfg.br||cfg.teams)?99999:(cfg.time||cfgTime||180),bots:cfg.bots??cfgBots??19,seed,si:0,teams:!!cfg.teams,br:!!(cfg.br||cfg.pubg),pubg:!!cfg.pubg,zspd:cfg.zoneSpd??1,sq:(cfg.br||cfg.pubg)?(cfg.sq||1):1,ti:!!cfg.ti&&!cfg.br&&!cfg.pubg&&!cfg.teams,tn:cfg.tn||2,diff:cfg.diff??1,ab:cfg.ab??1,veh:cfg.veh??1,drop:cfg.drop??0,stormOn:cfg.storm===undefined?(cfg.br?0:1):cfg.storm,bases:null,paused:false,over:false,spectating:false,started:performance.now(),storm:{n:rnd(10,18),on:0,bt:0,bl:null},zone:null,flash:0,plane:gw.plane||null,roads:gw.roads||[],towns:gw.towns||[],decor:gw.decor||[],plPos:null,nodes:gw.nodes||[],zones:gw.zones||[],falling:[],dropT:35,killFeed:[],specIdx:0,loot:[]};
 parts.length=floats.length=swings.length=rings.length=ghosts.length=0;
 if(G.teams)G.bases=mkBases(seed);
 if(G.br){const zr=WORLD*.85,nr0=Math.max(120,zr*.6),mo0=Math.max(0,(zr-nr0)*.8),a0=Math.random()*TAU,od0=mo0*Math.sqrt(Math.random());
  G.zone={x:WORLD/2,y:WORLD/2,r:zr,nx:clamp(WORLD/2+Math.cos(a0)*od0,80,WORLD-80),ny:clamp(WORLD/2+Math.sin(a0)*od0,80,WORLD-80),nr:nr0,warn:ZONE_SPD[cfg.zoneSpd??1].warn,mv:0,ph:0,t:0};}
 const sp=spawnPt(G.si++),meP=mkPlayer(myId,(window.__arenaName||'Oyuncu'),'aci',sp.x,sp.y,false);initQuests(meP);
 G.players.push(meP);
 if(mode==='solo'){const need=Math.min(cfg.bots??19,(cfg.br||cfg.pubg)?99:40);
  for(let i=0;i<need;i++){const sp2=spawnPt(G.si++),b=mkPlayer('bot'+i,'Bot '+(i+1),'aci',sp2.x,sp2.y,true);initQuests(b);G.players.push(b);}}
 if(G.teams&&mode==='solo')assignTeams();assignSquads();if(G.ti)assignTeamsTI();
 if(G.br){G.players.forEach((p,i)=>{p.plane=true;p.seat=i;p.dive=0;});}
 else for(const p of G.players)p.dive=H*.9+Math.random()*90;
 window.__G=G;G.vehicles=[];for(const q of G.players)q.cs=q.id===myId?myCos():(q.bot?botCos():(q.cs||{}));if(G.veh!==0&&(!net||host))spawnVehicles();
 $('#hName').textContent=meP.name+' · '+HEROES[meP.hero].n;$('#hud').hidden=false;$('#atkBtn').hidden=false;$('#atkBtn').style.display='block';$('#lvlBox').hidden=false;$('#board').hidden=false;$('#chatIn').hidden=false;$('#chatLog').innerHTML='';
 ui.innerHTML='';ui.style.pointerEvents='';document.title='MARVEL.IO — oynanıyor';document.body.classList.add('ingame');try{chatUI();chatScopeUI();}catch(e){}}
function endGame(reason){if(!G||G.over)return;if(G.kc)G.kc=null;{const pm=document.getElementById('pm');if(pm)pm.hidden=true;const sp=document.getElementById('spec');if(sp)sp.hidden=true;G.pauseM=false;}{const q=document.getElementById('qc');if(q)q.hidden=true;}G.spectating=false;ui.style.pointerEvents='';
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
 const win=reason==='skip'||reason==='death'?false:G.ti?!!(meP&&meP.team===tiWinner()):G.br?((G.sq||1)>1?!!(meP&&G.players.find(p=>p.alive&&p.team===meP.team)):G.players.find(p=>p.alive)===meP):G.teams?winTeam>=0&&meP&&meP.team===winTeam:(rank===1&&ps.length>1);
 if(G.ti)teamRows=tiRowsHTML();
 // yerleşim bazlı puan: IO max 100, BR kişi sayısına göre max 1000, takım max 200 — kazanan tam, diğerleri %10
 const npG=G.players.length,maxPts=G.br?clamp(npG*10,50,1000):(G.teams||G.ti)?200:100;
 const pts=meP?Math.round(maxPts*(win?1:.1)):0;
 let rec='';try{const b=JSON.parse(localStorage.getItem('mt_arena')||'{}');const nb=pts>(b.best||0),nl=meP&&meP.lvl>(b.bestLvl||0),nk=meP&&(meP.kills||0)>(b.bestKills||0);
  if(nb||nl||nk)rec=' 🏆 YENİ REKOR!';b.best=Math.max(b.best||0,pts);b.bestLvl=Math.max(b.bestLvl||0,meP?meP.lvl:0);b.bestKills=Math.max(b.bestKills||0,meP?meP.kills:0);b.last=pts;b.at=Date.now();localStorage.setItem('mt_arena',JSON.stringify(b));}catch(e){}
 let szr=null;try{const place=win?1:(G.myPlace||99);szr=seasonMatchEnd({pts,kills:meP?meP.kills||0:0,dmg:meP?Math.round(meP.dmgDealt||0):0,win:!!win,top10:!!G.br&&place<=10,revives:meP?meP.revN||0:0,chests:meP?meP.chestN||0:0,vdist:meP?meP.vdist||0:0,ab:meP?meP.abN||0:0,lvl:meP?meP.lvl:0});}catch(e){console.warn(e);}
 sendSitePoints(pts+(szr&&szr.bonus||0));
 sfx(win?'win':'die');try{endSay(win,meP);}catch(e){}setTimeout(()=>{try{if(rec)voice('new_highscore');}catch(e){}},2400);
 ui.innerHTML=`<div class="panel"><h1>${win?'🏆 ŞAMPİYON!':'Oyun bitti'}</h1>${rec?`<p style="color:#FFD34D;font-weight:800">${rec}</p>`:''}
 <p>${esc(meP?meP.name:'')} · <b style="color:#FFD34D">${pts} puan</b> siteye gönderildi${win?' — efsanesin!':' '}</p>
 <p class="dim">Skor: Lv${meP?meP.lvl:0} · 💀${meP?meP.kills:0} · ⚔${Math.round(meP?meP.dmgDealt||0:0)} hasar · ⏱${Math.floor((performance.now()-(G.started||performance.now()))/1000)}sn hayatta · ⛏️${meP?Math.floor(meP.mined||0):0}XP</p>
 
 ${teamRows}
 <div class="mvp"><span>👑 MVP: <b>${esc(mvp.name||'-')}</b> (${mvp.kills||0} kill)</span><span>💰 En zengin: <b>${esc(rich.name||'-')}</b></span></div>
 <div style="max-height:170px;overflow:auto;text-align:left;font-size:12px;margin:8px 0">${ps.slice(0,8).map((q,i)=>`<div class="br ${q===meP?'me':''}" style="display:flex;justify-content:space-between"><span>${i+1}. ${esc(q.name)}</span><span>Lv${q.lvl} · 💀${q.kills} · ${q.score}</span></div>`).join('')}</div>
 <button class="big" id="agAgain">TEKRAR OYNA</button><button class="big ghost" id="agMenu">ANA MENÜ</button><button class="big ghost" id="agSite">← ANA SİTE</button></div>`;
 $('#agAgain').onclick=()=>location.reload();$('#agMenu').onclick=()=>{if(net)leaveNet();location.reload();};const ags=$('#agSite');if(ags)ags.onclick=()=>{if(net)leaveNet();location.href='../#oyunlar';};if(net){const ag=$('#agAgain');ag.textContent=net.isHost?'↩ LOBİYE DÖN':'↩ LOBİYİ BEKLE';ag.onclick=()=>backToLobby(true);}
 if(win&&meP){const cc=['#FF3B4E','#FFD34D','#4da3ff','#39d98a','#ff6bd6','#fff'];for(let i=0;i<140;i++)parts.push({x:meP.x+rnd(-260,260),y:meP.y+rnd(-260,260),vx:rnd(-90,90),vy:rnd(-200,-40),l:rnd(1.2,2.4),c:cc[i%6],r:rnd(2.5,5.5)});}
 if(win&&window.burst)try{window.burst(true);}catch(e){}}
/* ---------- ana döngü ---------- */
let last=0;
function loop(t){requestAnimationFrame(loop);const rdt=Math.max(0,Math.min(.05,(t-last)/1000||0));last=t;fpsWatch(rdt);try{kcRec(rdt);}catch(e){}let dt=rdt;
 if(!G){menuBg(t);return;}
 if(G.hitStop>0){G.hitStop-=rdt;dt=rdt*.12;}
 if(!G.paused&&!G.pauseM&&!G.over){G.time-=dt;if(G.time<=0){G.time=0;endGame();}
  if(G.plane){G.plane.t+=dt;if(G.plane.t>=G.plane.dur){G.plane.t=G.plane.dur;for(const p of G.players)if(p.plane){p.plane=false;p.dive=H*.95;p.marker=null;}}if(!G.players.some(p=>p.plane))G.plane=null;}
  if(G.br){G.dropT=(G.dropT??35)-dt;if(G.dropT<=0){G.dropT=(38+rnd(0,22))*(G.drop?.5:1);const z9=G.zone,da=Math.random()*TAU,dr=(z9?z9.r*.6:WORLD*.3)*Math.sqrt(Math.random());const BEST=G.pubg?['sniper','lmg','ar','shotgun']:['mjolnir','storm','reactor','vibra'];G.falling.push({x:clamp((z9?z9.x:WORLD/2)+Math.cos(da)*dr,120,WORLD-120),y:clamp((z9?z9.y:WORLD/2)+Math.sin(da)*dr,120,WORLD-120),t:-8,weapon:BEST[ri(0,BEST.length-1)],big:true});toast('📦 İKMAL KUTUSU DÜŞÜYOR! Haritada kırmızı dumanı bul');sfx('zone');}
   for(let i=(G.falling||[]).length-1;i>=0;i--){const f=G.falling[i];f.t+=dt;if(f.t<0)continue;if(f.t>=2.4){G.chests.push({x:f.x,y:f.y,r:f.big?30:24,hp:f.big?170:110,maxHp:f.big?170:110,weapon:f.weapon,opened:false,dynamic:true,big:f.big});G.falling.splice(i,1);floats.push({x:f.x,y:f.y-54,t:'📦 KUTU İNDİ!',c:'#ffd34d',l:1.5});burst(f.x,f.y,'#ffd34d',20);if(f.big){bigBoom(f.x,f.y,80,'#ffd34d');G.shake=Math.max(G.shake||0,.25);rings.push({x:f.x,y:f.y,t:0,c:'#FFD34D'});const mp8=me();if(mp8){const dd=Math.hypot(mp8.x-f.x,mp8.y-f.y);if(dd<2200)sfx('boom2',{v:Math.max(.2,1-dd/2200)*.6});if(dd<2200)sfx('drop',{v:Math.max(.25,1-dd/2200),pan:(f.x-mp8.x)/1200});}}else sfx('mine');}}}
  const jb=$('#jumpBtn');if(jb)jb.style.display=(G.br&&me()&&me().plane)?'block':'none';
  const hb=$('#healBtn');if(hb){const mp6=me();hb.style.display=(G.br&&!G.pubg&&mp6&&mp6.alive&&mp6.hp<mp6.maxHp*.95)?'block':'none';}
  const rk=1-Math.exp(-14*dt),rkh=1-Math.exp(-8*dt);
  for(const p of G.players){
   if(p.id===myId)readInput(p);
   if(net&&net.isHost&&p.id!==myId&&net.in&&net.in[p.id]){const i=net.in[p.id];p.inp.x=i.x;p.inp.y=i.y;p.inp.atk=!!i.atk;if(i.ax)p.aim={x:i.ax,y:i.ay};if(i.j&&p.plane){p.plane=false;p.dive=H*.95;}if(i.ds!==undefined&&i.ds!==p._ds){if(p._ds!==undefined)p._dashReq=true;p._ds=i.ds;}if(i.q!==undefined&&i.q!==p._q){if(p._q!==undefined)useAbility(p);p._q=i.q;}if(i.f!==undefined&&i.f!==p._f){if(p._f!==undefined)toggleVeh(p);p._f=i.f;}}
   if(p.bot)botThink(p,dt);if(host||!net||p.id===myId||p.bot)updatePlayer(p,dt);
   if(p.remote&&p.tx!==undefined){p.x=lerp(p.x,p.tx,rk);p.y=lerp(p.y,p.ty,rk);p.hp=lerp(p.hp,p.thp??p.hp,rkh);}}
  for(const p of G.players){if(!p.alive){if(G.br&&!p._dropDone){p._dropDone=true;const dx=clamp(p.x,60,WORLD-60),dy=clamp(p.y,60,WORLD-60);
   if(G.pubg){for(const it of pubgLoot(false)){G.loot.push({x:dx+rnd(-40,40),y:dy+rnd(-40,40),t:rnd(0,1),...it});}if(p.weapon)G.loot.push({x:dx,y:dy-20,t:0,k:'w',w:p.weapon});}
   else G.falling.push({x:dx,y:dy,t:1.2,weapon:p.weapon||(pickWeapon(Math.random,1,3)),big:false});floats.push({x:p.x,y:p.y-44,t:'📦 LOOT DÜŞTÜ!',c:'#ffd34d',l:1.4});}
   if(!p._ghost){p._ghost=true;shatter(p);if(p.kx)killFx(p.kx,p.x,p.y);ghosts.push({x:p.x,y:p.y,em:p.em||'💀',hero:p.hero,l:.9,t:0});}}else{p._ghost=false;p._dropDone=false;}}
  if(!net||net.isHost){abWorld(dt);downTick(dt);}
 vehTick(dt);if(net&&!net.isHost)vehLerp(dt);sndTick();
 // çarpışma: üst üste binme
  for(let i=0;i<G.players.length;i++){const a=G.players[i];if(!a.alive||a.veh)continue;
   for(let j=i+1;j<G.players.length;j++){const b=G.players[j];if(!b.alive||b.veh)continue;
    const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),rr=pr(a)+pr(b);if(d<rr&&d>.01&&(a.plane||b.plane))continue;if(d<rr&&d>.01){const push=(rr-d)/2,nx=dx/d,ny=dy/d;
     a.x=clamp(a.x-nx*push,30,WORLD-30);a.y=clamp(a.y-ny*push,30,WORLD-30);b.x=clamp(b.x+nx*push,30,WORLD-30);b.y=clamp(b.y+ny*push,30,WORLD-30);}}}
  // cevherlerin içine girme — oyuncu dışarı itilir
  for(const o of G.ores){if(o.hp<=0)continue;for(const p of G.players){if(!p.alive||p.veh)continue;const dx=p.x-o.x,dy=p.y-o.y,d=Math.hypot(dx,dy),mn=o.r+pr(p)*.8;if(d<mn&&d>.01){const push=mn-d,nx=dx/d,ny=dy/d;p.x=clamp(p.x+nx*push,30,WORLD-30);p.y=clamp(p.y+ny*push,30,WORLD-30);}}}
  if(net&&!net.isHost&&net.hostConn){sendT+=dt;if(sendT>.066){sendT=0;const m=me();if(m){net.hostConn.send({t:'in',x:+m.inp.x.toFixed(2),y:+m.inp.y.toFixed(2),atk:m.inp.atk?1:0,ax:m.aim?Math.round(m.aim.x):0,ay:m.aim?Math.round(m.aim.y):0,j:m.jflag?1:0,q:abSeq,ds:dsSeq,f:fSeq});m.jflag=0;}}}
  if(host)netTick(dt);
  {const mp=me();
   // ölenler kısa süre sonra yeniden doğar — maç süre sonuna dek sürer, 1. olan kazanır
   for(const p of G.players){if(p.alive)continue;
    p.respawn=(p.respawn??6)-dt;
    const bsOk=!G.br&&!G.teams;
    if(p.respawn<=0&&G.time>12&&bsOk){let nx,ny;const ox=p.x,oy=p.y;
     if(G.teams){const bs=G.bases[p.team],a=Math.random()*TAU,rr=rnd(230,430);nx=clamp(bs.x+Math.cos(a)*rr,30,WORLD-30);ny=clamp(bs.y+Math.sin(a)*rr,30,WORLD-30);}
     else{const sp=G.ti?tiSpawn(p.team):spawnPt(G.si++);nx=sp.x;ny=sp.y;}
     p.x=nx;p.y=ny;p.alive=true;p.hp=p.maxHp;p.vx=p.vy=0;p.ifr=0;p.hurt=0;p.prot=6;p.dashT=0;p.respawn=0;p.lastDmg=null;p.inp={x:0,y:0,atk:false};
     // ölümde biriken her şey yere saçılır — sıfırdan başlanır
     const drop=Math.floor((p.earned||0)*.6);
     if(drop>0){const n=Math.min(24,6+(drop/50|0));for(let i=0;i<n;i++)G.orbs.push({x:ox+rnd(-50,50),y:oy+rnd(-50,50),v:Math.max(1,drop/n|0)});floats.push({x:ox,y:oy-46,t:'💥 HERŞEY DÜŞTÜ!',c:'#ff9f9f',l:1.6});}
     p.lvl=1;p.xp=0;p.xpN=60;p.upg={};p.earned=0;p.hist=[];p.kills=0;p.mined=0;p.score=0;p.streak=0;p.hero='aci';p.em=HEROES.aci.em;p.col=HEROES.aci.c;p.weapon='';p.inv=[];p.wslot=0;p.ammo={};p.relT=0;p.gear={h:0,v:0};p.att={};p.watt={};p.meds={};p.hot=null;p.spdT=0;p.useT=0;p.sh=0;p.healT=0;p.overT=0;p.dmgDealt=0;p.marker=null;recalc(p);p.hp=p.maxHp;p.pendingLv=0;p.bulwark=10;p.dive=H*.85;
     burst(p.x,p.y,p.col,14);rings.push({x:p.x,y:p.y,t:0,c:'#7CFC9A'});floats.push({x:p.x,y:p.y-30,t:'♻ Yeniden doğdun',c:'#7CFC9A',l:1.2});
     if(p.id===myId){G.kc=null;G.spectating=false;ui.innerHTML='';ui.style.pointerEvents='';sfx('respawn');}}}
   if(mp&&!mp.alive&&!G.spectating){G.spectating=true;G.myPlace=new Set(G.players.filter(p=>p.alive).map(p=>(G.sq||1)>1?'t'+p.team:p.id)).size+1;
    const src=mp.lastDmg&&mp.lastDmg.n?mp.lastDmg.n:(mp.lastDmg?'Harita tehlikesi':'Bilinmiyor');
    const willR=!G.br&&!G.teams&&G.time>12&&(!G.teams||(G.bases&&G.bases[mp.team]&&G.bases[mp.team].hp>0));
    ui.innerHTML=`<div class="panel"><h1>ELENDİN</h1>${recapHTML(mp)}<p class="dim">${G.br?'BR\'de ölüm kalıcı — izliyorsun (Q/E oyuncu değiştir)':G.teams?'Takımın elenmedi — izliyorsun, son takım kazanır':'İzliyorsun — süre dolunca 1. olan kazanır'}</p><div class="drow" style="pointer-events:auto">${KC.buf.length>8?'<button class="big ghost" id="kcBtn">🎥 ÖLÜM ANI</button>':''}<button class="big ghost" id="dWatch">👁 İZLE</button>${canSkip()&&(G.br||G.teams)?'<button class="big" id="dSkip">⏭ MAÇI BİTİR</button>':''}</div></div>`;G.deathHTML=ui.innerHTML;kcBind();bindDeath();if(G.br||G.teams)setTimeout(()=>{if(G&&!G.over&&G.spectating&&!G.kc)kcPlay();},1100);}
   // BATTLE ROYALE: güvenli bölge daralır + son kalan kazanır
   if(G.br&&G.zone&&!G.plane){const z=G.zone,ZC=ZONE_SPD[G.zspd||1];z.t+=dt;
    if(z.warn>0){z.warn-=dt;if(z.warn<=0){z.warn=0;z.mv=1;chatPush('⚠️ BÖLGE','Bölge daralıyor!');sfx('zone');}}
    else if(z.mv){const k=1-Math.exp(-dt*ZC.lk);z.x=lerp(z.x,z.nx,k);z.y=lerp(z.y,z.ny,k);z.r=lerp(z.r,z.nr,k);if(Math.hypot(z.x-z.nx,z.y-z.ny)<3&&Math.abs(z.r-z.nr)<3){z.x=z.nx;z.y=z.ny;z.r=z.nr;z.mv=0;z.t=0;}}
    else if(z.t>ZC.settle){z.ph++;const nr=Math.max(ZC.min*WORLD/4200,z.r*ZC.shr),mo=Math.max(0,(z.r-nr)*.8),a=Math.random()*TAU,od=mo*Math.sqrt(Math.random());
     z.nx=clamp(z.x+Math.cos(a)*od,80,WORLD-80);z.ny=clamp(z.y+Math.sin(a)*od,80,WORLD-80);z.nr=nr;z.warn=ZC.warn;chatPush('⚠️ BÖLGE','Bölge '+Math.ceil(z.warn)+'sn içinde daralacak!');}
    for(const p of G.players)if(p.alive&&!(p.dive>0)&&!p.plane){const d=Math.hypot(p.x-z.x,p.y-z.y);if(d>z.r&&p.prot<=0){p.hp-=((p.bulwark>0?.5:1)*(3+z.ph*2))*dt;p.hurt=Math.max(p.hurt,.1);p.lastDmg={x:z.x,y:z.y,at:performance.now(),n:'☠ DIŞ BÖLGE'};if(p.hp<=0){p.hp=0;p.alive=false;p.deaths=(p.deaths||0)+1;p.streak=0;p.respawn=9999;floats.push({x:p.x,y:p.y-30,t:'☠ DIŞARI!',c:'#ff5b3d',l:1.4});sfx('die');}}}
    const al=new Set(G.players.filter(p=>p.alive).map(p=>(G.sq||1)>1?'t'+p.team:p.id)).size;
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
    if(k==='w'){if(!best.inv)best.inv=[];const maxS=G.pubg?3:2,cls=WEAPONS[w.weapon]&&WEAPONS[w.weapon].cls||'pri';let sl=best.inv.findIndex(x=>x&&(WEAPONS[x].cls||'pri')===cls);if(sl<0)sl=best.inv.findIndex(x=>!x);if(sl<0&&best.inv.length<maxS)sl=best.inv.length;if(sl<0)sl=best.wslot||0;best.inv[sl]=w.weapon;best.wslot=sl;best.weapon=w.weapon;
     {const wk2=WEAPONS[w.weapon];if(wk2&&wk2.mag){best.ammo=best.ammo||{};best.ammo[w.weapon]={m:effMag(best,w.weapon),res:effMag(best,w.weapon)*4};}}
     floats.push({x:best.x,y:best.y-58,t:'🔫 '+WEAPONS[w.weapon].em+' '+WEAPONS[w.weapon].n+'!',c:WTIERC[wTier(WEAPONS[w.weapon])]||'#ffd34d',l:1.7});}
    else if(k==='med'){best.healT=2.6;floats.push({x:best.x,y:best.y-58,t:'💊 İYİLEŞME PAKETİ!',c:'#7CFC9A',l:1.5});}
    else if(k==='sh'){best.sh=Math.min(best.maxSh||100,(best.sh||0)+50);floats.push({x:best.x,y:best.y-58,t:'🛡 KALKAN +50!',c:'#9adcff',l:1.5});}
    else if(k==='en'){best.overT=15;floats.push({x:best.x,y:best.y-58,t:'⚡ OVERCHARGE +%35!',c:'#ff9f1c',l:1.5});}
    burst(best.x,best.y,k==='w'?'#ffd34d':k==='med'?'#7CFC9A':k==='sh'?'#9adcff':'#ff9f1c',20);if(best.id===myId)sfx(k==='w'?'pickup':k==='med'?'heal':k==='sh'?'shield':'over');G.worbs.splice(i,1);continue;}}
  if(G.pubg&&G.loot)for(let i=G.loot.length-1;i>=0;i--){const l=G.loot[i];l.t=(l.t||0)+dt;l.y+=Math.sin(l.t*3)*8*dt;
   let bp=null,bd=1e9;for(const p of G.players)if(p.alive&&!(p.dive>0)&&!(p.useT>0)){const d=dist(l,p);if(d<bd){bd=d;bp=p;}}
   if(bp&&bd<150){l.x+=(bp.x-l.x)*dt*6;l.y+=(bp.y-l.y)*dt*6;}
   if(bp&&bd<34){applyLoot(bp,l);G.loot.splice(i,1);burst(bp.x,bp.y-10,lootCol(l),10);}}
  for(let i=G.bolts.length-1;i>=0;i--){const b=G.bolts[i];b.t+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;(b.trail=b.trail||[]).push(b.x,b.y);if(b.trail.length>14)b.trail.splice(0,2);let dead=b.t>(b.life||.9)||b.x<0||b.x>WORLD||b.y<0||b.y>WORLD;
   if(net&&!net.isHost){if(!dead)for(const q of G.players){if(q.id!==b.from&&q.alive&&!q.plane&&!(q.dive>0)&&(!TM()||q.team!==b.team)&&dist(b,q)<(b.r||7)+pr(q)*.9){dead=true;burst(b.x,b.y,b.c||'#fff',5);if(b.from===myId){sfx('hitm');__fx.push({k:'star',x:b.x,y:b.y,r:16,c:'#fff',a:Math.atan2(b.vy,b.vx),w:0,d:.18,t:0});}break;}}if(dead)G.bolts.splice(i,1);continue;}
   if(!dead)for(const q of G.players){if(q.id!==b.from&&q.alive&&!q.plane&&!(q.dive>0)&&!b.hit[q.id]&&(!TM()||q.team!==b.team)&&dist(b,q)<(b.r||7)+pr(q)*.9){b.hit[q.id]=1;damage(q,b.dmg,G.players.find(p=>p.id===b.from));const bf=G.players.find(p=>p.id===b.from);if(bf){if(b.slow)q.ifr=Math.max(q.ifr,b.slowDur||1.2);if(b.knock){q.vx+=b.vx*.3;q.vy+=b.vy*.3;}q.vx+=b.vx*.05;q.vy+=b.vy*.05;const bls=(HEROES[bf.hero]||{}).lifesteal||0,uls=(bf.upg.lifesteal||0)*.08;if(bls+uls)bf.hp=Math.min(bf.maxHp,bf.hp+b.dmg*(bls+uls));}
    if(b.splash){for(const q2 of G.players){if(q2.id===b.from||!q2.alive||b.hit[q2.id]||(TM()&&q2.team===b.team))continue;if(dist(q,q2)<95){b.hit[q2.id]=1;damage(q2,b.dmg*.5,G.players.find(p=>p.id===b.from));}}}
    if(b.chain){let bn=null,bdd=1e9;for(const q2 of G.players){if(q2.id===b.from||!q2.alive||b.hit[q2.id]||q2===q)continue;if(TM()&&q2.team===b.team)continue;const d=dist(q,q2);if(d<bdd){bdd=d;bn=q2;}}if(bn&&bdd<130){b.hit[bn.id]=1;damage(bn,b.dmg*.6,G.players.find(p=>p.id===b.from));burst(bn.x,bn.y,'#ffe14d',8);}}
    if(b.pierce>0)b.pierce--;else{dead=true;}break;}}
   if(!dead&&G.bases)for(const bs of G.bases){if(bs.hp>0&&dist(b,bs)<bs.r+(b.r||7)){hitBase(bs,b.dmg,G.players.find(p=>p.id===b.from));dead=true;break;}}
   if(!dead)for(const o of G.ores){if(o.hp>0&&dist(b,o)<o.r+(b.r||7)){hitOre(o,b.dmg,G.players.find(p=>p.id===b.from));dead=true;break;}}
   if(!dead&&!G.pubg&&G.chests)for(const c of G.chests){if(c.opened)continue;if(dist(b,c)<c.r+(b.r||7)){c.hp-=b.dmg;if(b.from===myId&&c.hp>0)sfx('chestHit');burst(c.x+rnd(-12,12),c.y+rnd(-12,12),'#c98d4b',4);if(c.hp<=0)openChestNow(c,b.from);dead=true;break;}}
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
 try{camZoom(dt);}catch(e){}const meP=me();let camT=meP&&meP.alive?meP:null;
 if(G.spectating){const st2=specTarget();if(st2)camT=st2;}
 if(!camT&&meP){camT=G.players.find(p=>p.alive&&(!TM()||p.team===meP.team))||G.players.find(p=>p.alive);}
 if(camT){cam.x=lerp(cam.x,clamp(camT.x-VW/2,0,WORLD-VW),.1);cam.y=lerp(cam.y,clamp(camT.y-VH/2,0,WORLD-VH),.1);}else{cam.x=lerp(cam.x,WORLD/2-VW/2,.05);cam.y=lerp(cam.y,WORLD/2-VH/2,.05);}
 draw();hud();}
function burst(x,y,c,n){if(G&&!inView(x,y,60))return;if(parts.length>220)return;const mq=G&&me();if(mq&&mq.alive&&Math.hypot(x-mq.x,y-mq.y)>260)return;if(LOWFX)n=Math.ceil(n/2);for(let i=0;i<n;i++){const a=Math.random()*TAU,s=rnd(40,220);parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:rnd(.3,.7),c,r:rnd(2,5)});}}
function chatPush(n,txt){CHATH.push({n,txt,t:Date.now()});if(CHATH.length>30)CHATH.shift();const cl=$('#chatLog');const tm=String(n).startsWith('🛡'),mine=String(n).replace('🛡 ','')===myName();cl.insertAdjacentHTML('afterbegin',`<div class="cm ${tm?'tm':''} ${mine?'mine':''}"><b>${esc(n)}</b> ${esc(txt)}</div>`);while(cl.children.length>12)cl.lastChild.remove();}
function chatLocal(txt,tm){if(!G)return;tm=!!tm&&TM();const p=me();if(!p)return;chatPush((tm?'🛡 ':'')+p.name,txt);floats.push({x:p.x,y:p.y-48,t:String(txt).slice(0,42),c:'#fff',l:2.4});
 if(net){if(net.isHost){for(const [cid,c] of Object.entries(net.conns)){if(tm){const cp=G.players.find(q=>q.id===cid);if(!cp||cp.team!==p.team)continue;}try{c.send({t:'chat',n:p.name,txt,tm:tm?1:0});}catch(e){}}}else if(net.hostConn){try{net.hostConn.send({t:'chat',txt,tm:tm?1:0});}catch(e){}}}sfx('chat');}
function chatRemote(n,txt){if(!G)return;chatPush(n,txt);const p=G.players.find(q=>q.name===n&&q.alive);if(p)floats.push({x:p.x,y:p.y-48,t:String(txt).slice(0,42),c:'#cfe8ff',l:2.4});}
function chatSend(){if(chatScope==='team'&&TM()){const t=$('#chatTxt').value.trim();if(!t||!G)return;$('#chatTxt').value='';chatLocal(t,true);return;}const t=$('#chatTxt').value.trim();if(!t||!G)return;$('#chatTxt').value='';chatLocal(t);}
/* ---------- çizim ---------- */
function draw(){try{stepTick();annTick();}catch(e){}if(G&&G.kc){drawKC();return;}ctx.fillStyle='#0d0b16';ctx.fillRect(0,0,W,H);ctx.save();ctx.scale(ZM,ZM);ctx.translate(-cam.x,-cam.y);
 if(G.shake>0)ctx.translate(rnd(-1,1)*G.shake*14,rnd(-1,1)*G.shake*14);
 drawGround();drawStreets();drawDecals();drawDecorLow();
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
 if(G.houses)for(const hs of G.houses){if(!inView(hs.x+hs.w/2,hs.y+hs.h/2,Math.max(hs.w,hs.h)))continue;const T=10,DW=96;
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
 if(G.pubg&&G.loot)for(const l of G.loot){if(hiddenInside(l.x,l.y))continue;const bob=Math.sin(l.t*4)*3,pu=1+.12*Math.sin(l.t*7),cc=lootCol(l);
  ctx.save();ctx.shadowColor=cc;ctx.shadowBlur=14;ctx.beginPath();ctx.arc(l.x,l.y+bob,13*pu,0,TAU);ctx.fillStyle=cc+'1e';ctx.fill();
  ctx.beginPath();ctx.arc(l.x,l.y+bob,9*pu,0,TAU);ctx.fillStyle='#10131c';ctx.fill();ctx.lineWidth=1.8;ctx.strokeStyle=cc;ctx.stroke();
  ctx.font='bold 11px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(lootIcon(l),l.x,l.y+bob+1);ctx.restore();ctx.textBaseline='alphabetic';}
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
 drawVehLow();
 // oyuncular
 const meP2=me();
 for(const p of G.players){if(!p.alive)continue;if(!inView(p.x,p.y-(p.dive||0),160))continue;
  if(p!==meP2&&hiddenInside(p.x,p.y))continue;
  if(p.plane){ctx.fillStyle=p.col;ctx.beginPath();ctx.arc(p.x,p.y,5.5,0,TAU);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.stroke();continue;}
  if(p.inJet)continue;
  const h=HEROES[p.hero]||HEROES.aci,dme=meP2?dist(p,meP2):999,prr=pr(p);
  ctx.beginPath();ctx.ellipse(p.x,p.y+prr*.9,prr*.75,prr*.3,0,0,TAU);ctx.fillStyle='rgba(0,0,0,.35)';ctx.fill();
  ctx.save();if(p.dive>0)ctx.translate(0,-p.dive);
  if(p.dashT>0){ctx.strokeStyle='rgba(255,211,77,.55)';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(p.x-(p.dashX||0)*prr*2,p.y-(p.dashY||0)*prr*2);ctx.lineTo(p.x,p.y);ctx.stroke();}
  const mv=clamp(Math.hypot(p.vx||0,p.vy||0)/320,0,1),va=mv>.08?Math.atan2(p.vy||0,p.vx||1):p.face||0;
  if((G.teams||G.ti)&&p.team>=0&&TEAMS[p.team]){ctx.beginPath();ctx.arc(p.x,p.y,prr+7,0,TAU);ctx.lineWidth=5;ctx.strokeStyle=INK;ctx.stroke();ctx.lineWidth=3;ctx.strokeStyle=TEAMS[p.team].c;ctx.stroke();}
  drawHero(p,prr,mv,va);cosDraw(p,prr,dme);
  if(p.dive>30){const open=p.dive<=H*.45,sway=Math.sin(performance.now()/420+p.x*.02)*5;
   if(open){ctx.save();ctx.translate(p.x,p.y-prr-4);ctx.rotate(sway*.02);
    for(const sx of[-17,-8.5,0,8.5,17]){ctx.strokeStyle='rgba(235,240,255,.7)';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(sx,-26);ctx.lineTo(0,2);ctx.stroke();}
    const cg=ctx.createLinearGradient(0,-42,0,-24);cg.addColorStop(0,'#ff5b6e');cg.addColorStop(.55,'#ffd34d');cg.addColorStop(1,'#ff8a5c');
    ctx.beginPath();ctx.moveTo(-23,-25);ctx.quadraticCurveTo(-23,-42,0,-42);ctx.quadraticCurveTo(23,-42,23,-25);ctx.quadraticCurveTo(11.5,-31,0,-25);ctx.quadraticCurveTo(-11.5,-31,-23,-25);ctx.closePath();
    ctx.fillStyle=cg;ctx.fill();ctx.lineWidth=1.6;ctx.strokeStyle='rgba(255,255,255,.85)';ctx.stroke();ctx.restore();}
   else{ctx.strokeStyle='rgba(170,215,255,.55)';ctx.lineWidth=2;for(let i=0;i<3;i++){const lx=p.x+((i*37+p.x*.13)%50-25),ly=p.y-prr-rnd(8,46);ctx.beginPath();ctx.moveTo(lx,ly);ctx.lineTo(lx,ly+15);ctx.stroke();}}}
  if(dme<300||p===meP2){ctx.font='bold '+Math.max(8,Math.round(prr*.55))+'px sans-serif';const ny=p.y-(prr+8),nw=ctx.measureText(p.name).width+10;
   ctx.fillStyle='rgba(8,7,14,.72)';ctx.beginPath();ctx.roundRect?ctx.roundRect(p.x-nw/2,ny-11,nw,15,7):ctx.rect(p.x-nw/2,ny-11,nw,15);ctx.fill();
   ctx.fillStyle=(G.teams||G.ti)&&p.team>=0&&TEAMS[p.team]?TEAMS[p.team].c:'#fff';ctx.textAlign='center';ctx.fillText(p.name,p.x,ny);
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
 drawRoofs();drawTrees();drawDropWarn();drawDropSmoke();drawVehHigh();drawZoneWall();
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
 for(const b of G.bolts){if(!inView(b.x,b.y,40))continue;const _my=b.from===myId;if(!LOWFX||_my)glow(b.x,b.y,(b.r||7)*3.4,b.c||'#FFD34D',.6);ctx.save();if(_my&&!LOWFX){ctx.shadowColor=b.c||'#FFD34D';ctx.shadowBlur=14;}
  if(!_my){ctx.globalAlpha=.5;ctx.strokeStyle=b.c||'#FFD34D';ctx.lineWidth=(b.r||7)*1.3;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(b.x-(b.vx||0)*.06,b.y-(b.vy||0)*.06);ctx.lineTo(b.x,b.y);ctx.stroke();ctx.globalAlpha=1;}
  if(_my&&b.trail&&b.trail.length>3){ctx.globalAlpha=.4;ctx.strokeStyle=b.c||'#FFD34D';ctx.lineWidth=(b.r||7)*1.15;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(b.trail[0],b.trail[1]);for(let i=2;i<b.trail.length;i+=2)ctx.lineTo(b.trail[i],b.trail[i+1]);ctx.lineTo(b.x,b.y);ctx.stroke();ctx.globalAlpha=1;}
  const br=(b.r||7)*(1+.25*Math.sin(performance.now()/90+b.x));ctx.beginPath();ctx.arc(b.x,b.y,br+2,0,TAU);ctx.fillStyle=b.c||'#FFD34D';ctx.fill();ctx.beginPath();ctx.arc(b.x,b.y,br*.42,0,TAU);ctx.fillStyle='rgba(255,255,255,.85)';ctx.fill();ctx.shadowBlur=0;ctx.lineWidth=2;ctx.strokeStyle='#07060b';ctx.stroke();ctx.restore();}
 // seviye/yükselme halkaları
 drawSmokeDeb();drawMuzzle();drawFx();drawSquadWorld();drawPings();drawAimAssist();
 for(const r of rings){const k=r.t/.6;ctx.globalAlpha=(1-k)*.8;ctx.strokeStyle=r.c;ctx.lineWidth=5*(1-k)+1;ctx.beginPath();ctx.arc(r.x,r.y,20+k*170,0,TAU);ctx.stroke();ctx.globalAlpha=1;}
 // parçacık
 ctx.globalCompositeOperation='lighter';for(const q of parts){if(!inView(q.x,q.y,20))continue;ctx.globalAlpha=Math.max(0,q.l*1.6);ctx.fillStyle=q.c;ctx.beginPath();ctx.arc(q.x,q.y,q.r,0,TAU);ctx.fill();}ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
 // hasar yazıları
 ctx.textAlign='center';for(const f of floats){if(!inView(f.x,f.y,150))continue;ctx.globalAlpha=Math.min(1,f.l*2);if(f.pow){burstWord(f);ctx.globalAlpha=1;continue;}const fs=f.big?26:(f.t.length>8?16:18);ctx.font=fs+'px Bangers, Impact, sans-serif';ctx.lineJoin='round';ctx.lineWidth=5;ctx.strokeStyle=INK;ctx.strokeText(f.t,f.x,f.y);ctx.fillStyle=f.c;ctx.fillText(f.t,f.x,f.y);}ctx.globalAlpha=1;
 ctx.restore();
 // vinyet + can azlığı uyarısı
 const vg=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.4,W/2,H/2,Math.max(W,H)*.78);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.45)');ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
 try{specHud();tiHud();}catch(e){}drawRain();drawAmbient();drawAbHud();drawRadar();drawSquadHud();vehHud();hapticTick();orientTick();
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
  if(mp.alive)for(const p of G.players){if(!p.alive||p===mp)continue;if(TM()&&p.team===mp.team)continue;if(Math.hypot(p.x-mp.x,p.y-mp.y)>720)continue;if(hiddenInside(p.x,p.y))continue;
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
 if(G.pubg&&G.loot)for(const l of G.loot){if(hiddenInside(l.x,l.y))continue;ctx.fillStyle=lootCol(l);ctx.beginPath();ctx.arc(mx+3+l.x*sc,my+3+l.y*sc,2.2,0,TAU);ctx.fill();}
 if(G.zones)for(const z of G.zones){ctx.strokeStyle=z.c;ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(mx+3+z.x*sc,my+3+z.y*sc,z.r*sc,0,TAU);ctx.stroke();}
 if(G.nodes)for(const n of G.nodes)if(n.hp>0&&!hiddenInside(n.x,n.y)){ctx.fillStyle='#7dd3ff';ctx.fillRect(mx+3+n.x*sc-1.5,my+3+n.y*sc-1.5,3,3);}
 if(G.falling)for(const f of G.falling){ctx.font='9px sans-serif';ctx.textAlign='center';ctx.fillText('📦',mx+3+f.x*sc,my+3+f.y*sc+3);ctx.textAlign='left';}
 for(const p of G.players){if(!p.alive)continue;if(p!==mp&&hiddenInside(p.x,p.y))continue;if(p!==mp&&!mate(mp,p))continue;ctx.fillStyle=p.col;const r=p===mp?3.4:2.1;ctx.beginPath();ctx.arc(mx+3+p.x*sc,my+3+p.y*sc,r,0,TAU);ctx.fill();if(p===mp){ctx.strokeStyle='#fff';ctx.lineWidth=1.2;ctx.stroke();}}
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
  const bmp=me();for(const p of G.players){if(!p.alive||!bmp||p===bmp)continue;if(!mate(bmp,p))continue;if(p!==bmp&&hiddenInside(p.x,p.y))continue;ctx.fillStyle=p.col;ctx.beginPath();ctx.arc(X(p.x),Y(p.y),p===bmp?5:3.2,0,TAU);ctx.fill();if(G.teams&&p.team>=0&&TEAMS[p.team]){ctx.strokeStyle=TEAMS[p.team].c;ctx.lineWidth=1.5;ctx.stroke();}}
  if(bmp){ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(X(bmp.x),Y(bmp.y),7,0,TAU);ctx.stroke();}
  ctx.fillStyle='rgba(8,7,15,.9)';ctx.beginPath();ctx.roundRect?ctx.roundRect(bx,by-30,bs2,26,8):ctx.rect(bx,by-30,bs2,26);ctx.fill();ctx.font='bold 13px IBM Plex Mono,monospace';ctx.textAlign='center';ctx.fillStyle='#FFD34D';ctx.fillText('🗺 HARİTA — M ile kapat',bx+bs2/2,by-12);}}
function hud(){const p=me();if(!p)return;const lbl=p.name+(G.teams&&p.team>=0&&TEAMS[p.team]?' ['+TEAMS[p.team].n+']':'')+' · '+(HEROES[p.hero]||HEROES.aci).n;if(hud._hn!==lbl){hud._hn=lbl;$('#hName').textContent=lbl;}const __hr=clamp(p.hp/p.maxHp,0,1),__hh=$('#hHp');__hh.style.width=(__hr*100)+'%';__hh.className=__hr<.3?'low':__hr<.6?'mid':'';const __ht=$('#hHpT');if(__ht)__ht.textContent=Math.ceil(p.hp)+' / '+p.maxHp;
 const hsh=$('#hSh');if(hsh)hsh.style.width=(p.sh||0)/(p.maxSh||100)*100+'%';const __st=$('#hShT');if(__st)__st.textContent=(p.sh||0)>0?Math.ceil(p.sh)+' KALKAN':'';
 const __av=$('#hAv');if(__av&&__av.dataset.h!==p.hero){__av.dataset.h=p.hero;__av.style.backgroundImage='url('+heroAvatar(p.hero)+')';}$('#hXp').style.width=(p.xp/p.xpN*100)+'%';
 $('#lvlN').textContent=G.pubg?'':('LV '+p.lvl);$('#lvlXp').style.width=G.pubg?'0%':(p.xp/p.xpN*100)+'%';
 if(!hud._bt||performance.now()-hud._bt>400){hud._bt=performance.now();const top=[...G.players].filter(q=>q.alive).sort((a,b)=>G.br?(b.kills-a.kills||b.score-a.score):(b.score-a.score||b.kills-a.kills)).slice(0,5);
  $('#board').innerHTML='<b>'+(G.br?'KALANLAR':'SIRALAMA')+'</b>'+top.map((q,i)=>`<div class="br ${q===p?'me':''}"><span>${i+1}. ${esc(q.name)}</span><span>${G.br?'💀'+q.kills:q.score}</span></div>`).join('');
  const q=$('#quests');if(q){q.innerHTML=questsHTML(p);q.style.display=p.quests?'flex':'none';}}
 $('#hTime').textContent=(G.br||G.teams)?'SON KALAN':Math.floor(G.time/60)+':'+String(Math.floor(G.time%60)).padStart(2,'0');
 const ha=$('#hAlive');if(ha)ha.textContent=G.br?((G.sq||1)>1?'Takım: '+new Set(G.players.filter(q=>q.alive).map(q=>q.team)).size+' · '+G.players.filter(q=>q.alive).length+' kişi':'Kalan: '+G.players.filter(q=>q.alive).length):G.teams?'Kalan takım: '+new Set(G.players.filter(q=>q.alive&&q.team>=0).map(q=>q.team)).size:G.ti?'Takım savaşı · '+(G.tn||2)+' takım':'Kalan süre';
 const kf=$('#kf');if(kf&&G.killFeed&&G.killFeed.length){const now=performance.now();kf.innerHTML=G.killFeed.filter(k=>now-k.t<6000).map(k=>`<div class="kfi"><span style="color:${k.c}">${esc(k.k)}</span> ⚔ ${esc(k.v)}</div>`).join('');}
 $('#hScore').textContent=p.score;$('#hLvl').textContent=G.pubg?'':('Lv'+p.lvl);$('#hKills').textContent=p.kills;const wtxt=(p.inv&&p.inv.length?p.inv.map((w,i)=>(i===p.wslot?'[':'')+WEAPONS[w].em+(i===p.wslot?']':'')).join(' '):(p.weapon?WEAPONS[p.weapon].em+' '+WEAPONS[p.weapon].n:''))+((p.weapon&&WEAPONS[p.weapon]&&WEAPONS[p.weapon].mag&&p.ammo&&p.ammo[p.weapon])?' · '+p.ammo[p.weapon].m+'/'+effMag(p,p.weapon)+'|y'+p.ammo[p.weapon].res:'')+(G.pubg&&p.gear&&(p.gear.h||p.gear.v)?' · '+(p.gear.h?PG_GEAR.h[p.gear.h].em:'')+(p.gear.v?PG_GEAR.v[p.gear.v].em:''):'')+(G.pubg&&p.meds&&Object.values(p.meds).some(x=>x>0)?' · 🎒'+Object.values(p.meds).reduce((a,b)=>a+b,0):'')+(G.pubg&&p.watt&&p.watt[p.weapon]?Object.keys(p.watt[p.weapon]).map(k=>PG_ATT[k]?PG_ATT[k].em:'').join(' '):'');
 $('#hInfo').textContent=(G.pubg?'':('Lv '+p.lvl+' · '+p.xp+'/'+p.xpN))+(wtxt?' · '+wtxt:'')+(p.healT>0?' · 💚'+Math.ceil(p.healT*10)/10+'sn':'')+(p.overT>0?' · ⚡OVER':'')+(p.relT>0?' · 🔄':'')+(p.spdT>0?' · 🥤':'');}
/* ---------- menü & modlar ---------- */
let cfgDiff=(()=>{try{const v=localStorage.getItem('arena_diff');return v===null?1:+v}catch(e){return 1}})(),cfgAb=1,cfgVeh=1,cfgDrop=0;
let menuMode='main',cfgTime=180,cfgBots=19,cfgTeams=0,cfgBR=0,cfgPUBG=0,joinTeam=-1,cfgSq=(()=>{try{return +localStorage.getItem('arena_sq')||1}catch(e){return 1}})();
let cfgZoneSpd=1,cfgStorm=-1;
try{const _z=localStorage.getItem('arena_zsp');if(_z!==null)cfgZoneSpd=+_z;const _f=localStorage.getItem('arena_fst');if(_f!==null)cfgStorm=+_f;}catch(e){}
function buildMenu(){ui.style.pointerEvents='';
 ui.innerHTML=`<div class="panel"><h1>MARVEL<em>.IO</em></h1><p>Madenleri kır, level atla, rakiplerini avla. Her 10 levelde bir kahraman değiştirirsin.</p>
 ${menuMode==='main'?`<div class="modes"><div class="setgrp"><div class="setrow"><span>MOD</span><button class="setb ${!cfgTeams&&!cfgBR&&!cfgTI?'on':''}" data-m="0">IO ARENA</button><button class="setb ${cfgTI?'on':''}" data-m="3">TAKIM IO</button><button class="setb ${cfgTeams?'on':''}" data-m="1">ÜS SAVAŞI</button><button class="setb ${cfgBR&&!cfgPUBG?'on':''}" data-m="2">BATTLE ROYALE</button><button class="setb ${cfgPUBG?'on':''}" data-m="4">PUBG</button></div>
 ${cfgBR||cfgTeams?'':`<div class="setrow"><span>SÜRE</span>${[60,180,300,480,600].map(t=>`<button class="setb ${cfgTime===t?'on':''}" data-t="${t}">${t/60} DK</button>`).join('')}<input id="cfgMin" class="code" type="number" min="1" max="15" placeholder="dk" style="width:52px;padding:6px 8px"></div>`}
 <div class="setrow"><span>BOT</span>${(cfgBR?[0,9,24,49,99]:cfgTI?[9,19,29,39]:[0,5,10,19,40]).map(n=>`<button class="setb ${cfgBots===n?'on':''}" data-b="${n}">${n}</button>`).join('')}${cfgBR?'<span style="letter-spacing:.05em">→ '+(cfgBots+1)+' KİŞİ</span>':''}</div>
 ${cfgTI?`<div class="setrow"><span>TAKIMLAR</span>${[2,4].map(n=>`<button class="setb ${cfgTN===n?'on':''}" data-tn="${n}">${n} TAKIM</button>`).join('')}</div>`:''}
 ${cfgBR?`<div class="setrow"><span>KADRO</span>${[[1,'SOLO'],[2,'İKİLİ'],[4,'DÖRTLÜ']].map(([n,l])=>`<button class="setb ${cfgSq===n?'on':''}" data-sq="${n}">${l}</button>`).join('')}</div>`:''}
 ${cfgBR?`<div class="setrow"><span>ALAN DARALMA</span>${['YAVAŞ','NORMAL','HIZLI'].map((l,i)=>`<button class="setb ${cfgZoneSpd===i?'on':''}" data-z="${i}">${l} · ${ZONE_SPD[i].settle+ZONE_SPD[i].warn} SN</button>`).join('')}</div>`:''}
 <div class="setrow"><span>FIRTINA</span>${[[-1,'OTO'],[1,'AÇIK'],[0,'KAPALI']].map(([v,l])=>`<button class="setb ${cfgStorm===v?'on':''}" data-f="${v}">${l}</button>`).join('')}</div><div class="setrow"><span>ZORLUK</span>${DIFF.map((l,i)=>`<button class="setb ${cfgDiff===i?'on':''}" data-df="${i}">${l}</button>`).join('')}</div><div class="setrow"><span>GÜÇLER</span>${[[1,'AÇIK'],[0,'KAPALI']].map(([v,l])=>`<button class="setb ${cfgAb===v?'on':''}" data-ab="${v}">${l}</button>`).join('')}</div>${cfgBR?`<div class="setrow"><span>ARAÇ</span>${[[1,'AÇIK'],[0,'KAPALI']].map(([v,l])=>`<button class="setb ${cfgVeh===v?'on':''}" data-vh="${v}">${l}</button>`).join('')}</div><div class="setrow"><span>İKMAL</span>${[[0,'NORMAL'],[1,'SIK']].map(([v,l])=>`<button class="setb ${cfgDrop===v?'on':''}" data-dr="${v}">${l}</button>`).join('')}</div>`:''}<div class="setrow"><span>GRAFİK</span>${[['auto','OTO'],['high','YÜKSEK'],['low','DÜŞÜK']].map(([v,l])=>`<button class="setb ${GFX===v?'on':''}" data-gfx="${v}">${l}</button>`).join('')}</div></div>
 <button class="big" id="mSolo">🎮 TEK BAŞINA OYNA</button><button class="big ghost" id="mOnline">🌐 ONLINE LOBİ KUR (2-10 KİŞİ)</button><button class="big ghost" id="mJoin">🔑 ODAYA KATIL</button><button class="big ghost" id="mSite" style="border-color:rgba(255,59,78,.5)">← ANA SİTEYE DÖN</button></div>
 <p class="dim">WASD · SOL TIK veya SPACE = ateş · SHIFT atılma · Q güç · F araç · Z işaret · C sohbet · E kapı/sandık · R şarjör · G sarf · 1-3 silah · T sohbet</p>`:
 menuMode==='online'?`<div class="row"><input class="code" id="rmCode" maxlength="5" placeholder="KOD"></div><div class="modes"><button class="big" id="mCreate">ODA KUR</button><button class="big ghost" id="mBack">GERİ</button></div><p class="dim">2-4 oyuncu · oda kodunu paylaş</p>`:
 `<h2 class="rmh">🌐 AÇIK LOBİLER <button class="setb" id="mScan">🔄 YENİLE</button></h2><div id="rooms" class="rooms"></div><p class="dim" style="margin:6px 0 2px">Özel odaya katılmak için kodu yaz:</p><div class="row"><input class="code" id="jmCode" maxlength="5" placeholder="KOD" value="${esc(window.__joinCode||'')}"></div><div class="row" style="margin-top:8px"><input class="code" id="jmName" maxlength="16" placeholder="ADIN" value="${esc(myName()==='Oyuncu'?'':myName())}" style="width:200px;letter-spacing:.05em;text-transform:none"></div><div class="setrow" style="justify-content:center;margin:8px 0"><span>TAKIM</span><button class="setb ${joinTeam===-1?'on':''}" data-jt="-1">OTO</button>${TEAMS.map((t,i)=>`<button class="setb ${joinTeam===i?'on':''}" data-jt="${i}">${t.n}</button>`).join('')}</div><div class="modes"><button class="big" id="mGo">KATIL</button><button class="big ghost" id="mBack">GERİ</button></div>`}
 </div>`;
 $$('.setb').forEach(el=>el.onclick=()=>{sfx('click');if(el.dataset.t)cfgTime=+el.dataset.t;if(el.dataset.b!==undefined)cfgBots=+el.dataset.b;if(el.dataset.gfx!==undefined){setGfx(el.dataset.gfx);}if(el.dataset.tn!==undefined){cfgTN=+el.dataset.tn;try{localStorage.setItem('arena_tn',cfgTN);}catch(e){}}if(el.dataset.df!==undefined){cfgDiff=+el.dataset.df;try{localStorage.setItem('arena_diff',cfgDiff);}catch(e){}}if(el.dataset.ab!==undefined)cfgAb=+el.dataset.ab;if(el.dataset.vh!==undefined)cfgVeh=+el.dataset.vh;if(el.dataset.dr!==undefined)cfgDrop=+el.dataset.dr;if(el.dataset.sq!==undefined){cfgSq=+el.dataset.sq;try{localStorage.setItem('arena_sq',cfgSq);}catch(e){}}if(el.dataset.z!==undefined){cfgZoneSpd=+el.dataset.z;try{localStorage.setItem('arena_zsp',cfgZoneSpd);}catch(e){}}if(el.dataset.f!==undefined){cfgStorm=+el.dataset.f;try{localStorage.setItem('arena_fst',cfgStorm);}catch(e){}}if(el.dataset.jt!==undefined){joinTeam=+el.dataset.jt;el.parentElement.querySelectorAll('.setb').forEach(x=>x.classList.remove('on'));el.classList.add('on');return;}if(el.dataset.m!==undefined){const m=+el.dataset.m;cfgTeams=m===1?1:0;cfgBR=(m===2||m===4)?1:0;cfgPUBG=m===4?1:0;cfgTI=m===3?1:0;if(cfgBR&&cfgBots===19)cfgBots=49;if(!cfgBR&&cfgBots>40)cfgBots=19;if(cfgTI&&cfgBots<9)cfgBots=19;}buildMenu();});
 const ci=$('#cfgMin');if(ci){ci.oninput=()=>{const v=Math.round(+ci.value);if(v>=1&&v<=15){cfgTime=v*60;$$('.setb[data-t]').forEach(x=>x.classList.remove('on'));}};ci.onchange=()=>{const v=Math.round(+ci.value);if(v>=1&&v<=15){cfgTime=v*60;toast(v+' dk seçildi');}};}
 const b=id=>{const e=document.getElementById(id);e&&(e.onclick=()=>{sfx('click');
  if(id==='mSolo'){newGame('solo',{time:cfgTime,bots:cfgBots,teams:cfgTeams,br:cfgBR,ti:cfgTI,tn:cfgTN,sq:cfgSq,diff:cfgDiff,ab:cfgAb,veh:cfgVeh,drop:cfgDrop,zoneSpd:cfgZoneSpd,storm:cfgStorm===-1?undefined:cfgStorm===1?1:0,pubg:cfgPUBG});startLoop();}
  else if(id==='mCreate'||id==='mOnline')createRoom();
  else if(id==='mGo')joinRoom();
  else if(id==='mSeason')openSeason();
  else{menuMode=id==='mJoin'?'join':'main';buildMenu();}});};
 ['mSolo','mOnline','mJoin','mCreate','mGo','mBack','mSeason'].forEach(b);
 {const ms=$('#mSite');if(ms)ms.onclick=()=>{sfx('click');if(net)leaveNet();location.href='../#oyunlar';};}
 if(menuMode==='join'){scanRooms();const sb=$('#mScan');if(sb)sb.onclick=()=>{sfx('click');scanRooms(true);};}else if(__scan){try{__scan.p.destroy();}catch(e){}__scan=null;}
}
function menuBg(t){const g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,'#141031');g.addColorStop(.5,'#0d0b1e');g.addColorStop(1,'#170d1c');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 {const rg=ctx.createRadialGradient(W*.15,H*.1,0,W*.15,H*.1,W*.55);rg.addColorStop(0,'rgba(124,58,237,.20)');rg.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=rg;ctx.fillRect(0,0,W,H);}
 {const rg2=ctx.createRadialGradient(W*.88,H*.95,0,W*.88,H*.95,W*.5);rg2.addColorStop(0,'rgba(255,59,78,.16)');rg2.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=rg2;ctx.fillRect(0,0,W,H);}
 for(let i=0;i<40;i++){const a=t/3000+i;ctx.fillStyle=`hsla(${(i*67)%360},70%,60%,.10)`;ctx.beginPath();ctx.arc((i%10)*W/10+Math.sin(a*2)*30,H*.3+Math.sin(a)*60+((i/10)|0)*H/5,4,0,TAU);ctx.fill();}}
/* ---------- online (PeerJS): lobi, bot ekleme, 2-10 kişilik odalar ---------- */
const CODE='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function mkCode(){let s='';for(let i=0;i<5;i++)s+=CODE[Math.random()*CODE.length|0];return s;}
let cfgCap=8;try{const c=+localStorage.getItem('arena_cap');if(c>=2&&c<=10)cfgCap=c;}catch(e){}
const myName=()=>{try{return (localStorage.getItem('arena_name')||window.__arenaName||'Oyuncu').slice(0,16);}catch(e){return window.__arenaName||'Oyuncu';}};
const botMax=()=>cfgBR?Math.max(0,100-humans()):Math.max(0,41-humans());
const humans=()=>net?1+Object.keys(net.players||{}).length:1;
const modeName=()=>cfgPUBG?'PUBG ROYALE':cfgBR?'BATTLE ROYALE':cfgTeams?'ÜS SAVAŞI':cfgTI?'TAKIM IO ('+cfgTN+' TAKIM)':'IO ARENA';
function lobbyState(){return{code:net.code,cap:cfgCap,mode:cfgPUBG?4:cfgBR?2:cfgTeams?1:cfgTI?3:0,tn:cfgTN,sq:cfgSq,diff:cfgDiff,ab:cfgAb,veh:cfgVeh,drop:cfgDrop,chat:(net.lchat||[]),time:cfgTime,bots:Math.min(cfgBots,botMax()),zone:cfgZoneSpd,
 players:[{id:net.peer.id,n:myName(),host:1,t:net.myTeam,r:1,s:net.mySqt??-1,c:cosStr(myCos())},...Object.entries(net.players).map(([id,p])=>({id,n:p.name||'Oyuncu',t:p.team,r:p.ready?1:0,s:p.sqt??-1,c:p.cs||''}))]};}
function lobbySync(){if(!net||!net.isHost)return;const st=lobbyState();renderLobby(st);for(const c of Object.values(net.conns))try{c.send({t:'lobby',st});}catch(e){}}
function shareURL(code){return location.origin+location.pathname+'?oda='+code;}
function renderLobby(st){if(G&&!G.over)return;const H=net&&net.isHost,me=net&&net.peer?net.peer.id:'';const hu=st.players.length;net.last=st;
 const li=document.getElementById('lcIn'),lv=li?li.value:'',lf=li&&document.activeElement===li;
 const tot=hu+st.bots,row=(lab,html)=>`<div class="setrow"><span>${lab}</span>${html}</div>`,btn=(on,attr,txt)=>`<button class="setb ${on?'on':''}" ${attr} ${H?'':'disabled'}>${txt}</button>`;
 const sqOn=(st.mode===2||st.mode===4)&&st.sq>1,nT=Math.max(2,Math.min(6,Math.ceil(st.cap/Math.max(1,st.sq)))),meP=st.players.find(p=>p.id===me)||{},rdy=st.players.filter(p=>p.r).length;
 const ttl=c=>{const x=cosParse(c);return x.n&&COS.title[x.n]?`<small class="lpt">${COS.title[x.n].em} ${esc(COS.title[x.n].n)}</small>`:'';};
 ui.innerHTML=`<div class="panel lobby"><h1>ONLİNE <em>LOBİ</em></h1><p class="dim" style="margin:0 0 4px">${modeName()}${sqOn?' · '+(st.sq===2?'İKİLİ':'DÖRTLÜ')+' KADRO':''} · arkadaşlarını davet et</p>
 <div class="lcode"><b>${esc(st.code)}</b><button class="setb" id="lShare">📨 DAVET ET</button><a class="setb" id="lWa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(inviteText(st.code))}">🟢 WHATSAPP</a><button class="setb" id="lCopy">📋 KOD</button><button class="setb" id="lLink">🔗 LİNK</button></div>
 <div class="lplayers"><div class="lph"><span>OYUNCULAR</span><b>${hu} / ${st.cap} · ✔ ${rdy} hazır</b></div>
  ${st.players.map(p=>`<div class="lp ${p.id===me?'me':''}"><span class="lpn">${p.host?'👑 ':''}${esc(p.n)}${p.id===me?' (sen)':''}${ttl(p.c)}</span>${sqOn?`<i class="lsq">${p.s>=0?'TAKIM '+(p.s+1):'OTO'}</i>`:''}${(st.mode===1||st.mode===3)&&p.t>=0&&TEAMS[p.t]?`<i style="color:${TEAMS[p.t].c}">${TEAMS[p.t].n}</i>`:''}<i class="lrd ${p.r?'ok':''}">${p.host?'KURUCU':p.r?'✔ HAZIR':'bekliyor'}</i>${H&&!p.host?`<button class="lkick" data-k="${esc(p.id)}" title="Odadan at">✕</button>`:''}</div>`).join('')}
  ${Array.from({length:Math.max(0,st.cap-hu)},()=>'<div class="lp empty">boş yer — DAVET ET ile arkadaşını çağır</div>').join('')}
  <div class="lp bots">🤖 ${st.bots} bot  ·  toplam ${tot} kişi</div></div>
 ${sqOn?`<div class="setgrp">${row('TAKIMIN',`<button class="setb ${(meP.s??-1)<0?'on':''}" data-lst="-1">OTO (kurucuyla)</button>`+Array.from({length:nT},(_,i)=>{const n=st.players.filter(p=>p.s===i).length;return `<button class="setb ${meP.s===i?'on':''}" data-lst="${i}" ${n>=st.sq&&meP.s!==i?'disabled':''}>TAKIM ${i+1} (${n}/${st.sq})</button>`;}).join(''))}</div>`:''}
 <div class="setgrp">
  ${row('MOD',btn(st.mode===0,'data-lm="0"','IO ARENA')+btn(st.mode===3,'data-lm="3"','TAKIM IO')+btn(st.mode===1,'data-lm="1"','ÜS SAVAŞI')+btn(st.mode===2,'data-lm="2"','BATTLE ROYALE')+btn(st.mode===4,'data-lm="4"','PUBG'))}
  ${st.mode===3?row('TAKIMLAR',[2,4].map(n=>btn(st.tn===n,`data-ltn="${n}"`,n+' TAKIM')).join('')):''}
  ${row('ODA',[2,4,6,8,10].map(n=>btn(st.cap===n,`data-lc="${n}"`,n+' KİŞİ')).join(''))}
  ${H?row('GÖRÜNÜRLÜK',btn(!net.priv,'data-lpv="0"','🌐 HERKESE AÇIK')+btn(!!net.priv,'data-lpv="1"','🔒 ÖZEL (KODLA)')):''}
  ${row('BOT',(H?`<button class="setb" data-lb="-10">−10</button><button class="setb" data-lb="-1">−1</button>`:'')+`<b class="lbn">${st.bots}</b>`+(H?`<button class="setb" data-lb="1">+1</button><button class="setb" data-lb="10">+10</button><button class="setb" data-lb="max">MAX</button>`:''))}
  ${row('ZORLUK',DIFF.map((l,i)=>btn(st.diff===i,`data-ldf="${i}"`,l)).join(''))}
  ${row('GÜÇLER',[[1,'AÇIK'],[0,'KAPALI']].map(([v,l])=>btn(st.ab===v,`data-lab="${v}"`,l)).join(''))}
  ${st.mode===0||st.mode===3?row('SÜRE',[60,180,300,480,600].map(t=>btn(st.time===t,`data-lt="${t}"`,t/60+' DK')).join('')):''}
  ${(st.mode===2||st.mode===4)?row('KADRO',[[1,'SOLO'],[2,'İKİLİ'],[4,'DÖRTLÜ']].map(([n,l])=>btn(st.sq===n,`data-lsq="${n}"`,l)).join('')):''}
  ${(st.mode===2||st.mode===4)?row('ALAN DARALMA',['YAVAŞ','NORMAL','HIZLI'].map((l,i)=>btn(st.zone===i,`data-lz="${i}"`,l+' · '+(ZONE_SPD[i].settle+ZONE_SPD[i].warn)+' SN')).join('')):''}
  ${row('ARAÇ',[[1,'AÇIK'],[0,'KAPALI']].map(([v,l])=>btn(st.veh===v,`data-lvh="${v}"`,l)).join(''))}
  ${(st.mode===2||st.mode===4)?row('İKMAL',[[0,'NORMAL'],[1,'SIK']].map(([v,l])=>btn(st.drop===v,`data-ldr="${v}"`,l)).join('')):''}
  ${(st.mode===1||st.mode===3)&&!H?row('TAKIMIN',`<button class="setb ${joinTeam===-1?'on':''}" data-jt2="-1">OTO</button>`+TEAMS.slice(0,st.mode===3?st.tn:4).map((t,i)=>`<button class="setb ${joinTeam===i?'on':''}" data-jt2="${i}">${t.n}</button>`).join('')):''}
  ${(st.mode===1||st.mode===3)&&H?row('TAKIMIN',`<button class="setb ${net.myTeam===-1?'on':''}" data-tt="-1">OTO</button>`+TEAMS.slice(0,st.mode===3?st.tn:4).map((t,i)=>`<button class="setb ${net.myTeam===i?'on':''}" data-tt="${i}">${t.n}</button>`).join('')):''}
 </div>
 <div class="lchat"><div class="lcl">${(st.chat||[]).map(m=>`<div><b>${esc(m.n)}:</b> ${esc(m.t)}</div>`).join('')||'<div class="dim">Lobi sohbeti — maç öncesi konuşun</div>'}</div><input id="lcIn" maxlength="60" placeholder="Lobiye yaz, Enter ile gönder"></div>
 <div class="modes">${H?`<button class="big" id="mStart">▶ MAÇI BAŞLAT (${tot} KİŞİ · ${rdy}/${hu} hazır)</button>`:`<button class="big ${meP.r?'ghost':''}" id="lReady">${meP.r?'✔ HAZIRSIN (iptal)':'✔ HAZIRIM'}</button><p class="dim" style="margin:6px 0">Oda kurucusu maçı başlatınca oyun açılır</p>`}<button class="big ghost" id="mLeave">${H?'ODAYI KAPAT':'ODADAN ÇIK'}</button></div></div>`;
 const cp=t=>{try{navigator.clipboard.writeText(t);toast('Kopyalandı!');}catch(e){toast(t);}};
 $('#lCopy').onclick=()=>{sfx('click');cp(st.code);};$('#lLink').onclick=()=>{sfx('click');cp(shareURL(st.code));};
 $('#lShare').onclick=()=>{sfx('click');const t=inviteText(st.code);if(navigator.share)navigator.share({title:'Marvel io',text:t,url:shareURL(st.code)}).catch(()=>{});else cp(t);};
 $('#mLeave').onclick=()=>{sfx('click');leaveNet();};
 const ni=$('#lcIn');if(ni){ni.value=lv;if(lf)ni.focus();ni.onkeydown=e=>{e.stopPropagation();if(e.key!=='Enter')return;const t=ni.value.trim();if(!t)return;ni.value='';
  if(H){lobbyChatAdd(myName(),t);lobbySync();}else try{net.hostConn.send({t:'lchat',txt:t});}catch(x){}sfx('chat');};}
 $$('[data-lst]').forEach(b=>b.onclick=()=>{const k=+b.dataset.lst;sfx('click');if(H){net.mySqt=k;lobbySync();}else try{net.hostConn.send({t:'sqt',k});}catch(e){}});
 if(!H){const rb=$('#lReady');if(rb)rb.onclick=()=>{sfx('click');try{net.hostConn.send({t:'ready',r:meP.r?0:1});}catch(e){}};
  $$('[data-jt2]').forEach(b=>b.onclick=()=>{joinTeam=+b.dataset.jt2;sfx('click');try{net.hostConn.send({t:'team',team:joinTeam});}catch(e){}});return;}
 $('#mStart').onclick=startOnline;
 $$('.lkick').forEach(b=>b.onclick=()=>{const id=b.dataset.k,c=net.conns[id];sfx('click');try{c&&c.send({t:'kick'});}catch(e){}setTimeout(()=>{try{c&&c.close();}catch(e){}},200);delete net.players[id];delete net.conns[id];lobbySync();});
 $$('.setb').forEach(el=>{const d=el.dataset;if(d.lm!==undefined)el.onclick=()=>{const m=+d.lm;cfgTeams=m===1?1:0;cfgBR=(m===2||m===4)?1:0;cfgPUBG=m===4?1:0;cfgTI=m===3?1:0;if(cfgBR&&cfgBots<=19)cfgBots=Math.max(cfgBots,30);cfgBots=Math.min(cfgBots,botMax());sfx('click');lobbySync();};
  if(d.lc!==undefined)el.onclick=()=>{const n=+d.lc;if(n<humans()){toast('Odada '+humans()+' kişi var');return;}cfgCap=n;try{localStorage.setItem('arena_cap',n);}catch(e){}sfx('click');lobbySync();};
  if(d.lb!==undefined)el.onclick=()=>{cfgBots=d.lb==='max'?botMax():clamp(cfgBots+(+d.lb),0,botMax());sfx('click');lobbySync();};
  if(d.lt!==undefined)el.onclick=()=>{cfgTime=+d.lt;sfx('click');lobbySync();};
  if(d.lz!==undefined)el.onclick=()=>{cfgZoneSpd=+d.lz;sfx('click');lobbySync();};
  if(d.lsq!==undefined)el.onclick=()=>{cfgSq=+d.lsq;try{localStorage.setItem('arena_sq',cfgSq);}catch(e){}sfx('click');lobbySync();};
  if(d.lpv!==undefined)el.onclick=()=>{net.priv=d.lpv==='1';if(net.priv)beaconStop();else beaconStart(1);sfx('click');lobbySync();};
  if(d.ltn!==undefined)el.onclick=()=>{cfgTN=+d.ltn;sfx('click');lobbySync();};
  if(d.ldf!==undefined)el.onclick=()=>{cfgDiff=+d.ldf;sfx('click');lobbySync();};
  if(d.lab!==undefined)el.onclick=()=>{cfgAb=+d.lab;sfx('click');lobbySync();};
  if(d.lvh!==undefined)el.onclick=()=>{cfgVeh=+d.lvh;sfx('click');lobbySync();};
  if(d.ldr!==undefined)el.onclick=()=>{cfgDrop=+d.ldr;sfx('click');lobbySync();};
  if(d.tt!==undefined)el.onclick=()=>{net.myTeam=+d.tt;sfx('click');lobbySync();};});}
function leaveNet(msg){beaconStop();try{if(net&&net.isHost)for(const c of Object.values(net.conns))try{c.send({t:'closed'});}catch(e){}}catch(e){}
 try{net&&net.peer&&net.peer.destroy();}catch(e){}net=null;host=false;myId='me';menuMode='main';buildMenu();if(msg)toast(msg);}
function createRoom(){try{const code=mkCode();net={peer:new Peer('mtarena-'+code),code,isHost:true,players:{},conns:{},myTeam:-1};
 ui.innerHTML=`<div class="panel"><h1>ODA KURULUYOR…</h1><p class="dim">Bir saniye</p></div>`;
 net.peer.on('error',e=>{if(e&&e.type==='unavailable-id'){try{net.peer.destroy();}catch(x){}net=null;createRoom();return;}toast('Bağlantı sorunu: '+(e&&e.type||'?'));});
 net.peer.on('open',()=>{lobbySync();beaconStart(1);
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
  c.on('open',()=>{c.send({t:'hi',name:myName(),team:joinTeam,cs:cosStr(myCos())});c.on('data',d=>onData(c.peer,d));});
  c.on('close',()=>{if(net&&!net.isHost){if(G&&!G.over){chatPush('📴','Oda kurucusuyla bağlantı koptu');toast('Bağlantı koptu');}else leaveNet('Oda kapandı');}});});}catch(e){toast('Bağlantı hatası');}}
function onData(pid,d){if(!net||!d||typeof d!=='object')return;
 /* HİLE KORUMASI: oyunu kuran (host) gelen her mesajı denetler */
 if(net.isHost&&pid){const now=performance.now(),rl=net.rl||(net.rl={}),r=rl[pid]||(rl[pid]={n:0,t:now,chat:0,ping:0});if(now-r.t>1000){r.t=now;r.n=0;}if(++r.n>45)return;
  if(d.t==='in'){let x=+d.x,y=+d.y;x=isFinite(x)?clamp(x,-1,1):0;y=isFinite(y)?clamp(y,-1,1):0;const m=Math.hypot(x,y);if(m>1){x/=m;y/=m;}d.x=x;d.y=y;d.atk=d.atk?1:0;d.j=d.j?1:0;d.q=(+d.q)|0;d.ds=(+d.ds)|0;d.f=(+d.f)|0;
   const p=G&&G.players.find(q=>q.id===pid);if(p){let ax=+d.ax,ay=+d.ay;if(!isFinite(ax)||!isFinite(ay)){d.ax=0;d.ay=0;}else{const dd=Math.hypot(ax-p.x,ay-p.y);if(dd>1400){ax=p.x+(ax-p.x)/dd*1400;ay=p.y+(ay-p.y)/dd*1400;}d.ax=ax;d.ay=ay;}}}
  if(d.t==='chat'){if(now-r.chat<700)return;r.chat=now;d.txt=String(d.txt||'').replace(/[\u0000-\u001f<>]/g,'').slice(0,60);if(!d.txt.trim())return;}
  if(d.t==='ping'){if(now-r.ping<400)return;r.ping=now;}
  if(d.t==='lchat'){if(now-r.chat<700)return;r.chat=now;}
  if(d.t==='hi'||d.t==='team'){d.name=String(d.name||'Oyuncu').replace(/[\u0000-\u001f<>]/g,'').slice(0,16)||'Oyuncu';}}
 if((d.t==='pick'||d.t==='upg')&&net.isHost&&G){const p=G.players.find(q=>q.id===pid);if(!p)return;
  if(d.t==='pick'){const h=HEROES[d.h],mx=p.lvl>=10?Math.min(5,p.lvl/10|0):p.lvl>=3?1:0;if(h&&h.tier<=mx){p.hero=d.h;p.em=h.em;p.col=h.c;(p.hist=p.hist||[]).push(d.h);recalc(p);p.hp=p.maxHp;p.pendingLv=Math.max(0,(p.pendingLv||0)-1);}}
  else{const o=UPGRADES.find(u=>u.id===d.u);if(o&&(p.pendingLv||0)>0){p.upg[o.id]=(p.upg[o.id]||0)+1;p.pendingLv--;recalc(p);}}return;}
 if(d.t==='hi'&&net.isHost){net.players[pid]={name:String(d.name||'Oyuncu').slice(0,16),team:d.team,cs:String(d.cs||'').slice(0,60)};cfgBots=Math.min(cfgBots,botMax());lobbySync();chatPush('🎮',net.players[pid].name+' lobiye girdi');sfx('chat');}
 if(d.t==='team'&&net.isHost&&net.players[pid]){net.players[pid].team=d.team;lobbySync();}
 if(d.t==='lobby'&&!net.isHost){renderLobby(d.st);}
 if(d.t==='full'){leaveNet(d.why||'Oda dolu');return;}
 if(d.t==='kick'){leaveNet('Oda kurucusu seni çıkardı');return;}
 if(d.t==='closed'){leaveNet('Oda kurucusu odayı kapattı');return;}
 if(d.t==='in'){net.in=net.in||{};net.in[pid]=d;}
 if(net.isHost&&net.players[pid]&&(!G||G.over)){if(d.t==='ready'){net.players[pid].ready=!!d.r;lobbySync();}if(d.t==='sqt'){net.players[pid].sqt=clamp((+d.k)|0,-1,8);lobbySync();}if(d.t==='lchat'){lobbyChatAdd(net.players[pid].name||'Oyuncu',d.txt||'');lobbySync();}}
 if(d.t==='chat'){if(net.isHost){const nm=(net.players[pid]&&net.players[pid].name)||'Oyuncu';const sp=G&&G.players.find(q=>q.id===pid),tm=!!d.tm&&TM()&&!!sp;for(const [cid,c] of Object.entries(net.conns))if(cid!==pid){if(tm){const cp=G.players.find(q=>q.id===cid);if(!cp||cp.team!==sp.team)continue;}try{c.send({t:'chat',n:nm,txt:d.txt,tm:tm?1:0});}catch(e){}}if(!tm||(me()&&me().team===sp.team))chatRemote((tm?'🛡 ':'')+nm,d.txt);}else chatRemote((d.tm?'🛡 ':'')+(d.n||'?'),d.txt);}
 if(d.t==='ping'&&G){if(net.isHost){const sp=G.players.find(q=>q.id===pid);if(sp&&PINGK[d.k]){const x=clamp(+d.x||0,0,WORLD),y=clamp(+d.y||0,0,WORLD);addPing(sp.name,sp.team,pid,x,y,d.k);relayPing(pid,sp.name,sp.team,{x,y,k:d.k});}}else if(PINGK[d.k])addPing(String(d.n||'?').slice(0,16),d.team,d.id,+d.x||0,+d.y||0,d.k);}
 if(d.t==='snap'&&!net.isHost)applySnap(d);
 if(d.t==='start'&&!net.isHost){host=false;myId=net.peer.id;net.cfg=d.cfg||{};newGame('online',{time:net.cfg.time,bots:0,seed:net.cfg.seed,teams:net.cfg.teams,br:net.cfg.br,ti:net.cfg.ti,tn:net.cfg.tn,sq:net.cfg.sq,diff:net.cfg.diff,ab:net.cfg.ab,veh:net.cfg.veh,drop:net.cfg.drop,zoneSpd:net.cfg.zoneSpd,storm:net.cfg.storm,pubg:net.cfg.pubg,world:net.cfg.world});G.net=net;{const m0=me();if(m0)m0.name=myName();}ui.innerHTML='';$('#hud').hidden=false;$('#atkBtn').hidden=false;$('#atkBtn').style.display='block';if(!started)startLoop();}
 if(d.t==='end')endGame();
 if(d.t==='tolobby'&&!net.isHost)backToLobby(false);}
function startOnline(){if(!net)return;host=true;myId=net.peer.id;cfgBots=Math.min(cfgBots,botMax());
 net.cfg={time:cfgTime,bots:cfgBots,seed:ri(0,1e9),teams:cfgTeams,br:cfgBR,ti:cfgTI,tn:cfgTN,sq:cfgSq,diff:cfgDiff,ab:cfgAb,veh:cfgVeh,drop:cfgDrop,zoneSpd:cfgZoneSpd,storm:cfgStorm===-1?undefined:cfgStorm===1?1:0,pubg:cfgPUBG};
 newGame('online',{time:net.cfg.time,bots:0,np:humans()+cfgBots,seed:net.cfg.seed,teams:net.cfg.teams,br:net.cfg.br,ti:net.cfg.ti,tn:net.cfg.tn,sq:net.cfg.sq,diff:net.cfg.diff,ab:net.cfg.ab,veh:net.cfg.veh,drop:net.cfg.drop,zoneSpd:net.cfg.zoneSpd,storm:net.cfg.storm,pubg:net.cfg.pubg});G.net=net;net.cfg.world=WORLD;
 const meP0=G.players.find(p=>p.id===myId);if(meP0){meP0.name=myName();if(net.myTeam>=0&&net.myTeam<4)meP0.team=net.myTeam;}
 for(const [pid,pl] of Object.entries(net.players||{})){const sp3=spawnPt(G.si++),p=mkPlayer(pid,pl.name||'Oyuncu','aci',sp3.x,sp3.y,false);p.remote=true;p.cs=cosParse(pl.cs);if(pl.team>=0&&pl.team<4)p.team=pl.team;initQuests(p);G.players.push(p);}
 for(let i=0;i<cfgBots;i++){const sp4=spawnPt(G.si++),b=mkPlayer('bot'+i,'Bot '+(i+1),'aci',sp4.x,sp4.y,true);b.cs=botCos();initQuests(b);G.players.push(b);}
 if(G.teams)assignTeams();assignSquadsNet();if(G.ti)assignTeamsTI();
 G.players.forEach((p,i)=>{p.seat=i;if(G.br){p.plane=true;p.dive=0;}});if((G.sq||1)>1)[...G.players].sort((a,b)=>a.team-b.team).forEach((p,i)=>p.seat=i);
 for(const c of Object.values(net.conns))try{c.send({t:'start',cfg:net.cfg});}catch(e){}
 ui.innerHTML='';$('#hud').hidden=false;$('#atkBtn').hidden=false;$('#atkBtn').style.display='block';last=performance.now();if(!started)startLoop();}
function netTick(dt){if(!net||!net.isHost||!G)return;snapT+=dt;if(snapT<0.1)return;snapT=0;G.snapN=(G.snapN||0)+1;const sendCs=G.snapN%20===1;const many=G.players.length>40;
 const ps=G.players.map(p=>({id:p.id,n:p.name,h:p.hero,x:Math.round(p.x),y:Math.round(p.y),hp:Math.round(p.hp),mhp:p.maxHp,l:p.lvl,xp:Math.round(p.xp),xn:p.xpN,k:p.kills,s:p.score,a:p.alive?1:0,t:p.team,f:Math.round((p.face||0)*20)/20,dv:Math.round(p.dive||0),wp:p.weapon||'',pn:p.plane?1:0,sh:Math.round(p.sh||0),gd:(p.guard||0)>0?1:0,st:(p.stunT||0)>0?+p.stunT.toFixed(1):0,dn:p.down?1:0,rv:p.down?+(p.revT||0).toFixed(1):0,vh:p.veh||0,dr:p.drv?1:0,...(sendCs?{cs:cosStr(p.cs)}:{}),...(!p.alive&&p.kx?{kx:p.kx}:{})}));
 const ors=G.ores.map(o=>Math.round(o.hp));const orbs=G.orbs.slice(0,60).map(o=>({x:Math.round(o.x),y:Math.round(o.y),v:o.v}));
 const bs=G.bases?G.bases.map(b=>Math.round(b.hp)):null;const bw=G.bases?G.bases.map(b=>(b.warn||0)>0?1:0):null;const dh=G.houses?G.houses.map(h=>h.doorOpen?1:0):null;const plp=planePos();
 const fl=(G.falling||[]).map(f=>({x:Math.round(f.x),y:Math.round(f.y),t:+f.t.toFixed(1),w:f.weapon,b:f.big?1:0}));
 const dc=G.chests.filter(c=>c.dynamic).map(c=>({x:Math.round(c.x),y:Math.round(c.y),r:c.r,w:c.weapon,hp:Math.round(c.hp),o:c.opened?1:0}));
 const so=[];G.chests.forEach((c,i)=>{if(!c.dynamic&&c.opened)so.push(i);});
 const wo=(G.worbs||[]).slice(0,90).map(w=>[Math.round(w.x),Math.round(w.y),w.weapon||'',w.kind||'']);
 const nd=G.nodes&&G.nodes.length?G.nodes.map(n=>Math.round(n.hp)):null;const z=G.zone?[Math.round(G.zone.x),Math.round(G.zone.y),Math.round(G.zone.r),Math.round(G.zone.nx),Math.round(G.zone.ny),Math.round(G.zone.nr),+(G.zone.warn||0).toFixed(1),G.zone.mv?1:0,G.zone.ph]:null;
 const fxs=G.fxOut||[];G.fxOut=[];
 const nowS=performance.now(),vhs=(G.vehicles||[]).filter(v=>!v.dead).map(v=>[v.id,v.k,Math.round(v.x),Math.round(v.y),+v.a.toFixed(2),Math.round(v.v),Math.round(v.hp),v.occ.join(',')]);
 for(const [cid,c] of Object.entries(net.conns)){const cp=G.players.find(q=>q.id===cid),md=cp?{dl:(cp.dlog||[]).filter(x=>nowS-x[4]<10000).map(x=>[x[0],x[1],x[2],x[3],Math.round(nowS-x[4])]),ld:cp.lastDmg?[Math.round(cp.lastDmg.x),Math.round(cp.lastDmg.y),Math.round(nowS-cp.lastDmg.at),cp.lastDmg.n||'']:null,st:[cp.chestN||0,cp.revN||0,cp.abN||0,Math.round(cp.vdist||0),Math.round(cp.dmgDealt||0)]}:null;const bl=G.bolts.filter(b=>b.from!==cid).slice(0,many?120:200).map(b=>[Math.round(b.x),Math.round(b.y),Math.round(b.vx),Math.round(b.vy),b.c||'#FFD34D',b.r||7,+(((b.life||.9)-b.t)).toFixed(2)]);
  try{c.send({t:'snap',ps,ors,orbs,bs,bw,dh,tm:Math.floor(G.time),pl:plp?[Math.round(plp.x),Math.round(plp.y),+plp.a.toFixed(2)]:null,fl,dc,nd,so,wo,bl,z,fx:fxs,me:md,vh:vhs,tk:G.ti?G.tk:undefined});}catch(e){}}}
function applySnap(d){if(!G)return;if(d.me){const mp=me();if(mp){const nw=performance.now();if(d.me.st){[mp.chestN,mp.revN,mp.abN,mp.vdist,mp.dmgDealt]=d.me.st;}mp.dlog=(d.me.dl||[]).map(x=>[x[0],x[1],x[2],x[3],nw-x[4]]);const L=d.me.ld;if(L){const at=nw-L[2];if(!mp.lastDmg||Math.abs(at-mp.lastDmg.at)>250)mp.lastDmg={x:L[0],y:L[1],at,n:L[3]};}}}const seen={};for(const s of d.ps){seen[s.id]=1;let p=G.players.find(q=>q.id===s.id);if(!p){p=mkPlayer(s.id,s.n||'Oyuncu',s.h||'aci',s.x,s.y,false);p.remote=true;G.players.push(p);}
 if(s.h&&s.h!==p.hero&&HEROES[s.h]){const h=HEROES[s.h];p.hero=s.h;p.em=h.em;p.col=h.c;}if(s.n)p.name=s.n;
 if(p.id===myId){p.veh=s.vh||null;p.drv=!!s.dr;p.down=!!s.dn;p.revT=s.rv||0;p.hp=s.hp;p.maxHp=s.mhp;if(s.l>p.lvl&&net&&!net.isHost&&!G.over){while(p.lvl<s.l){p.lvl++;levelUp(p);}}p.lvl=s.l;p.kills=s.k;p.score=s.s;p.alive=!!s.a;if(s.sh!==undefined)p.sh=s.sh;if(s.t!==undefined)p.team=s.t;if(s.xp!==undefined)p.xp=s.xp;if(s.xn)p.xpN=s.xn;if(s.wp!==undefined&&s.wp!==p.weapon)p.weapon=s.wp;if(s.pn!==undefined&&!s.pn&&p.plane){p.plane=false;}
  if(s.st){p.stunT=s.st;p.x=s.x;p.y=s.y;}if(Math.hypot((p.x||0)-s.x,(p.y||0)-s.y)>260){p.x=s.x;p.y=s.y;}continue;}
 p.tx=s.x;p.ty=s.y;p.thp=s.hp;p.maxHp=s.mhp;p.lvl=s.l;p.kills=s.k;p.score=s.s;p.alive=!!s.a;if(s.sh!==undefined)p.sh=s.sh;if(s.t!==undefined)p.team=s.t;if(s.f!==undefined)p.face=s.f;if(s.wp!==undefined)p.weapon=s.wp;if(s.dv!==undefined)p.dive=s.dv;if(s.pn!==undefined)p.plane=!!s.pn;p.gd=s.gd;p.stn=s.st;p.down=!!s.dn;p.revT=s.rv||0;p.veh=s.vh||null;p.drv=!!s.dr;if(s.cs!==undefined)p.cs=cosParse(s.cs);p.kx=s.kx||'';}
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
 if(d.vh){G.vehicles=G.vehicles||[];const seen={};for(const a of d.vh){seen[a[0]]=1;let v=G.vehicles.find(z=>z.id===a[0]);if(!v){v={id:a[0],k:a[1],occ:[]};G.vehicles.push(v);}const oh=v.hp;v.x=a[2];v.y=a[3];v.a=a[4];v.v=a[5];v.hp=a[6];v.occ=a[7]?String(a[7]).split(','):[];if(oh!==undefined&&a[6]<oh)v.hit=performance.now();}
  for(let i=G.vehicles.length-1;i>=0;i--)if(!seen[G.vehicles[i].id]){G.vehicles.splice(i,1);}}
 if(d.tk)G.tk=d.tk;if(d.fx&&d.fx.length)applyFx(d.fx);if(d.tm!==undefined)G.time=d.tm;}
function endFromNet(){}
function backToLobby(send){G=null;document.body.classList.remove('ingame');{const q=document.getElementById('qc');if(q)q.hidden=true;const sq=document.getElementById('sqd');if(sq)sq.hidden=true;}['#hud','#lvlBox','#board','#chatIn','#quests'].forEach(s=>{const e=$(s);if(e)e.hidden=true;});$('#atkBtn').style.display='none';document.title='MARVEL.IO — Lobi';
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
