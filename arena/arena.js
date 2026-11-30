/* marvel.io — Marvel Türkiye arena oyunu */
'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const ui=$('#ui'), cv=$('#cv'), ctx=cv.getContext('2d');
const WORLD=2600, TAU=Math.PI*2;
const rnd=(a,b)=>a+Math.random()*(b-a), ri=(a,b)=>(a+Math.random()*(b-a+1))|0, clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const esc=s=>String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const HUES=['#FF3B4E','#4da3ff','#39d98a','#ff6bd6','#FFB627','#7C6CFF'];
const HEROES={
 aci:{n:'Acemi',em:'🥊',c:'#b8b3c7',spd:.9,dmg:.7,range:70,arc:1.2,cd:.6,hp:0,tier:0,perk:'Zayıf ama cesur'},
 cap:{n:'Kaptan Amerika',em:'🛡️',c:'#4da3ff',spd:1.0,dmg:1.0,range:82,arc:1.5,cd:.55,knock:1,hp:10,tier:1,perk:'Geniş kalkan'},
 spd:{n:'Spider-Man',em:'🕷️',c:'#ff6bd6',spd:1.12,dmg:.85,range:85,arc:1.0,cd:.45,slow:.5,hp:10,tier:1,perk:'Ağ yavaşlatma'},
 wol:{n:'Wolverine',em:'🐺',c:'#39d98a',spd:1.15,dmg:.95,range:75,arc:1.1,cd:.34,lifesteal:.12,hp:20,tier:2,perk:'Can çalma'},
 im:{n:'Iron Man',em:'🦾',c:'#FF3B4E',spd:1.05,dmg:1.05,range:195,arc:.5,cd:.42,bolt:true,hp:10,tier:2,perk:'Lazer'},
 thor:{n:'Thor',em:'🔨',c:'#7C6CFF',spd:.95,dmg:1.3,range:95,arc:1.7,cd:.7,knock:1,hp:30,tier:2,perk:'Gök gürültüsü'},
 hulk:{n:'Hulk',em:'💚',c:'#2fbf4a',spd:.8,dmg:1.8,range:85,arc:1.4,cd:.8,hp:60,tier:3,perk:'Canavar güç'},
 doc:{n:'Doctor Strange',em:'🔮',c:'#ff9f1c',spd:1.0,dmg:1.1,range:215,arc:.45,cd:.5,bolt:true,hp:20,tier:3,perk:'Büyülü mermi'},
 storm:{n:'Storm',em:'⚡',c:'#ffe14d',spd:1.15,dmg:.9,range:185,arc:.6,cd:.4,bolt:true,hp:15,tier:2,perk:'Yıldırım'},
 ice:{n:'Iceman',em:'🧊',c:'#9adcff',spd:.9,dmg:.95,range:75,arc:1.2,cd:.55,slow:.8,hp:30,tier:1,perk:'Buz duvarı'},
 dead:{n:'Deadpool',em:'🗡️',c:'#ff5b6e',spd:1.1,dmg:1.0,range:78,arc:1.2,cd:.4,lifesteal:.1,hp:15,tier:2,perk:'Ölümsüz'},
 ant:{n:'Ant-Man',em:'🐜',c:'#ffd34d',spd:1.25,dmg:.7,range:60,arc:1.0,cd:.25,hp:5,tier:2,perk:'Işınlanma hızı'},
 pan:{n:'Black Panther',em:'🐆',c:'#5a4632',spd:1.1,dmg:1.15,range:80,arc:1.3,cd:.5,knock:1,hp:25,tier:2,perk:'Vibranium'},
 moon:{n:'Moon Knight',em:'🌑',c:'#c9b8ff',spd:1.05,dmg:1.2,range:190,arc:.5,cd:.45,bolt:true,lifesteal:.08,hp:20,tier:3,perk:'Ay gücü'},
 torch:{n:'Human Torch',em:'🔥',c:'#ff7a3d',spd:1.0,dmg:1.15,range:200,arc:.5,cd:.45,bolt:true,hp:15,tier:3,perk:'Alev mermisi'},
};
const UPGRADES=[
 {id:'dmg',em:'⚔️',n:'Hasar +%18',d:'Saldırı gücü artar'},
 {id:'spd',em:'👟',n:'Hız +%10',d:'Koşma hızı artar'},
 {id:'hp',em:'❤️',n:'Can +30',d:'Maksimum can artar ve iyileşir'},
 {id:'aspd',em:'⚡',n:'Saldırı hızı +%15',d:'Daha sık vurursun'},
 {id:'mag',em:'🧲',n:'Mıknatıs +%50',d:'Madenleri uzaktan çekersin'},
 {id:'regen',em:'💚',n:'Yenilenme +',d:'Saniyede can geri kazan'},
 {id:'lifesteal',em:'🩸',n:'Can Çalma +%8',d:'Vurdukça canın dolar'},
];
/* ---------- yardımcılar ---------- */
let W=0,H=0,DPR=1;
function resize(){DPR=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR;cv.style.width=W+'px';cv.style.height=H+'px';ctx.setTransform(DPR,0,0,DPR,0,0);}
addEventListener('resize',resize);resize();
function toast(t){const e=$('#toast');e.textContent=t;e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display='none',2200);}
function sfx(k){try{const AC=window.__ac||(window.__ac=new (window.AudioContext||window.webkitAudioContext)());if(AC.state==='suspended')AC.resume();const o=AC.createOscillator(),g=AC.createGain();o.connect(g);g.connect(AC.destination);const m={hit:[180,.07,'square',.12],mine:[320,.09,'triangle',.15],lvl:[520,.18,'sine',.2],die:[90,.5,'sawtooth',.2],win:[660,.4,'sine',.25]}[k]||[440,.1,'sine',.1];o.type=m[2];o.frequency.value=m[0];g.gain.setValueAtTime(m[3],AC.currentTime);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+m[1]);o.start();o.stop(AC.currentTime+m[1]);}catch(e){}}
/* ---------- oyun durumu ---------- */
let G=null, cam={x:0,y:0}, parts=[], floats=[], net=null, myId='me', host=false, snapT=0;
function recalc(p){const h=HEROES[p.hero]||HEROES.aci;p.maxHp=100+(h.hp||0)+(p.upg.hp||0)*30;if(p.hp>p.maxHp)p.hp=p.maxHp;}
function mkPlayer(id,name,hero,x,y,isBot){const h=HEROES[hero]||HEROES.aci;return{id,name,hero,x,y,vx:0,vy:0,hp:100+(h.hp||0),maxHp:100+(h.hp||0),lvl:1,xp:0,xpN:60,kills:0,score:0,alive:true,face:0,cd:0,mineT:0,bot:isBot||false,col:HUES[(id.length*7+id.charCodeAt(0))%HUES.length],em:h.em,upg:{},ifr:0,hurt:0,inp:{x:0,y:0,atk:false}};}
function genWorld(){const ores=[];for(let i=0;i<42;i++){let x,y,ok=0;while(ok++<30){x=rnd(120,WORLD-120);y=rnd(120,WORLD-120);if(Math.hypot(x-WORLD/2,y-WORLD/2)>380)break;}const t=i===0?'core':'rock';ores.push({x,y,r:t==='core'?72:ri(14,22),hp:t==='core'?900:ri(30,70),maxHp:t==='core'?900:70,type:t,taken:{}});}return ores;}
function xpNeed(l){return 40+l*35;}
/* ---------- giriş ---------- */
const keys={};let joy={on:false,id:-1,dx:0,dy:0}, atkHold=false;
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.key===' '){e.preventDefault();atkHold=true;}});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;if(e.key===' ')atkHold=false;});
cv.addEventListener('pointerdown',e=>{if(e.clientX<innerWidth*.45&&e.clientY>innerHeight*.5){joy.on=true;joy.id=e.pointerId;joyX(e);}});
addEventListener('pointermove',e=>{if(joy.on&&e.pointerId===joy.id)joyX(e);});
addEventListener('pointerup',e=>{if(e.pointerId===joy.id){joy.on=false;joy.dx=joy.dy=0;drawJoy();}});
function joyX(e){const j=$('#joy').getBoundingClientRect(),cx=j.left+j.width/2,cy=j.top+j.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const m=Math.hypot(dx,dy),mx=j.width/2-14;if(m>mx){dx=dx/m*mx;dy=dy/m*mx;}joy.dx=dx/mx;joy.dy=dy/mx;drawJoy();}
function drawJoy(){const k=$('#joyKnob');if(k)k.style.transform=`translate(${joy.dx*34}px,${joy.dy*34}px)`;}
$('#atkBtn').addEventListener('pointerdown',e=>{e.preventDefault();atkHold=true;});
addEventListener('pointerup',()=>atkHold=false);
addEventListener('touchstart',()=>{if('ontouchstart' in window){$('#joy').style.display='block';$('#atkBtn').style.display='block';$('#atkBtn').hidden=false;}},{once:true});
function readInput(p){const k=keys;let x=(k['d']||k['arrowright']?1:0)-(k['a']||k['arrowleft']?1:0),y=(k['s']||k['arrowdown']?1:0)-(k['w']||k['arrowup']?1:0);
 if(joy.on){x+=joy.dx;y+=joy.dy;}const m=Math.hypot(x,y);if(m>1){x/=m;y/=m;}p.inp.x=x;p.inp.y=y;p.inp.atk=atkHold;}
/* ---------- savaş & maden ---------- */
function damage(t,d,from){if(!t.alive)return;t.hp-=d;t.hurt=.18;burst(t.x,t.y,t.col,6);if(t.hp<=0){t.hp=0;t.alive=false;t.deaths=(t.deaths||0)+1;if(from&&from.alive){from.kills++;from.score+=50;sfx('die');floats.push({x:t.x,y:t.y-30,t:'☠',c:'#ff5b6e',l:1});}else floats.push({x:t.x,y:t.y-30,t:'☠',c:'#ff5b6e',l:1});}}
function attack(p,foes){if(p.cd>0)return;const h=HEROES[p.hero]||HEROES.aci,aspd=1+p.upg.aspd*0.15,range=h.range*(1+p.upg.mag*0.12),dmg=(12+h.dmg*6)*(1+p.upg.dmg*0.18);
 let best=null,bd=1e9;for(const q of foes){if(!q.alive||q===p)continue;const d=dist(p,q);if(d<bd){bd=d;best=q;}}
 let ore=null,od=1e9;for(const o of G.ores){if(o.hp<=0)continue;const d=dist(p,o)-o.r;if(d<od){od=d;ore=o;}}
 if(h.bolt&&best){p.face=Math.atan2(best.y-p.y,best.x-p.x);p.cd=h.cd/aspd;bolts.push({x:p.x,y:p.y,vx:Math.cos(p.face)*560,vy:Math.sin(p.face)*560,dmg:dmg*1.15,from:p.id,t:0});sfx('hit');return;}
 const reachEnemy=best&&bd<range+34, reachOre=ore&&od<range+ore.r*.4;
 if(!reachEnemy&&!reachOre)return;
 let tx,ty;
 if(reachEnemy){tx=best.x;ty=best.y}else{tx=ore.x;ty=ore.y}
 p.face=Math.atan2(ty-p.y,tx-p.x);p.cd=h.cd/aspd;
 // melee yay
 const arc=h.arc*(p.upg.dmg>0.5?1.15:1);
 for(const q of foes){if(!q.alive||q===p)continue;const d=dist(p,q);if(d<range+18){const a=Math.atan2(q.y-p.y,q.x-p.x);let df=Math.abs(a-p.face);if(df>Math.PI)df=TAU-df;if(df<arc/2+0.35){damage(q,dmg,p);if(h.knock){q.vx+=Math.cos(p.face)*180;q.vy+=Math.sin(p.face)*180;}if(h.slow)q.ifr=Math.max(q.ifr,1.2);if(h.lifesteal||p.upg.lifesteal)p.hp=Math.min(p.maxHp,p.hp+dmg*(h.lifesteal||0+p.upg.lifesteal||0));}}}
 for(const o of G.ores){if(o.hp<=0)continue;const d=dist(p,o);if(d<range+o.r){const a=Math.atan2(o.y-p.y,o.x-p.x);let df=Math.abs(a-p.face);if(df>Math.PI)df=TAU-df;if(df<arc/2+0.5){hitOre(o,dmg,p);break;}}}
 sfx('hit');
}
function hitOre(o,dmg,p){o.hp-=dmg;burst(o.x+rnd(-o.r,o.r)*.5,o.y+rnd(-o.r,o.r)*.5,'#8a6a4a',4);
 if(o.hp<=0){const big=o.type==='core';const xp=big?60:ri(8,18),sh=big?25:ri(1,4);
  for(let i=0;i<(big?14:5);i++)G.orbs.push({x:o.x+rnd(-o.r,o.r),y:o.y+rnd(-o.r,o.r),v:big?xp/14:xp/5});
  o.respawn=big?20:ri(8,15);floats.push({x:o.x,y:o.y-20,t:'+'+(big?'BÜYÜK MADEN!':'maden'),c:big?'#FFD34D':'#c9a06a',l:1.4});sfx('mine');burst(o.x,o.y,'#FFD34D',big?30:10);}}
function updatePlayer(p,dt){if(!p.alive)return;const h=HEROES[p.hero]||HEROES.aci;
 recalc(p);const spd=(150*h.spd)*(1+p.upg.spd*0.10)*(p.ifr>0?.55:1);p.vx=lerp(p.vx,p.inp.x*spd,0.2);p.vy=lerp(p.vy,p.inp.y*spd,0.2);
 p.x=clamp(p.x+p.vx*dt,30,WORLD-30);p.y=clamp(p.y+p.vy*dt,30,WORLD-30);
 if(Math.hypot(p.vx,p.vy)>20)p.face=Math.atan2(p.vy,p.vx);
 p.cd=Math.max(0,p.cd-dt);p.ifr=Math.max(0,p.ifr-dt);p.hurt=Math.max(0,p.hurt-dt);
 if(p.inp.atk)attack(p,G.players);
 if(p.upg.regen)p.hp=Math.min(p.maxHp,p.hp+p.upg.regen*8*dt);
 p.magnet=90*(1+p.upg.mag*0.5);
 // xp yetmediğinde lvl atlama
 if(p.xp>=p.xpN){p.xp-=p.xpN;p.lvl++;p.xpN=xpNeed(p.lvl);p.score+=p.lvl*25;levelUp(p);}
 if(p.pendingLv&&p.id!==myId){p.autoT=(p.autoT||0)+dt;if(p.autoT>0.9){p.autoT=0;const o=UPGRADES[ri(0,UPGRADES.length-1)];p.upg[o.id]=(p.upg[o.id]||0)+1;p.pendingLv--;if(p.pendingLv<=0){p.pendingLv=0;G.paused=false;}}}
 p.score=p.kills*50+p.lvl*100+Math.floor(p.mined||0);
}
function levelUp(p){p.pendingLv=(p.pendingLv||0)+1;
 if(p.id===myId){if(p.lvl%10===0){G.paused=true;heroPick(p);}else if(!G.paused)openUpg();}}
function heroPick(p){const maxT=Math.min(3,p.lvl/10|0);
 const list=Object.entries(HEROES).filter(([id,h])=>h.tier<=maxT);
 ui.innerHTML=`<div class="panel" style="max-width:540px"><h1>SEVİYE <em>${p.lvl}</em></h1><p>Kahramanını seç — her 10 levelde bir değiştirebilirsin</p>
 <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">${list.map(([id,h])=>`<div class="upg hero-pick ${p.hero===id?'on':''}" data-hh="${id}"><div class="em">${h.em}</div><b>${h.n}</b><small>${h.perk}</small></div>`).join('')}</div></div>`;
 $$('.hero-pick').forEach(el=>el.onclick=()=>{const h=HEROES[el.dataset.hh];p.hero=el.dataset.hh;p.em=h.em;p.col=h.c;recalc(p);p.hp=p.maxHp;sfx('lvl');
  const nm=$('#hName');if(nm)nm.textContent=p.name+' · '+h.n;p.pendingLv--;ui.innerHTML='';G.paused=false;if(p.pendingLv>0)openUpg();});}
function openUpg(){const p=me();if(!p||!p.pendingLv)return;G.paused=true;showUpg(p);}
function showUpg(p){const opts=[...UPGRADES].sort(()=>Math.random()-.5).slice(0,3);
 ui.innerHTML=`<div class="panel" style="max-width:440px"><h1>LEVEL <em>${p.lvl}</em></h1><p>Güç seç — ${p.pendingLv} hak</p><div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">${opts.map(o=>`<div class="upg" data-u="${o.id}"><div class="em">${o.em}</div><b>${o.n}</b><small>${o.d}</small></div>`).join('')}</div></div>`;
 $$('.upg').forEach(el=>el.onclick=()=>{const o=UPGRADES.find(u=>u.id===el.dataset.u);p.upg[o.id]=(p.upg[o.id]||0)+1;p.pendingLv--;sfx('lvl');if(p.pendingLv>0)showUpg(p);else{G.paused=false;ui.innerHTML='';}});}
/* ---------- bot AI ---------- */
function botThink(b,dt){if(!b.alive)return;const foes=G.players.filter(q=>q.alive&&q!==b);
 let tgt=null,bd=1e9;for(const q of foes){const d=dist(b,q);if(d<bd){bd=d;tgt=q;}}
 const lowHp=b.hp<b.maxHp*.3;
 if(tgt&&(bd<300||lowHp&&bd<420)){ // savaş
   const want=lowHp?Math.atan2(b.y-tgt.y,b.x-tgt.x):Math.atan2(tgt.y-b.y,tgt.x-b.x);
   b.inp.x=Math.cos(want);b.inp.y=Math.sin(want);b.inp.atk=bd<110;
   if(bd>240&&Math.random()<.3){b.inp.x+=rnd(-.5,.5);b.inp.y+=rnd(-.5,.5);}
 } else { // maden ara
   let ore=null,od=1e9;for(const o of G.ores){if(o.hp<=0)continue;const d=dist(b,o);if(d<od){od=d;ore=o;}}
   if(ore){const a=Math.atan2(ore.y-b.y,ore.x-b.x);b.inp.x=Math.cos(a);b.inp.y=Math.sin(a);b.inp.atk=od<ore.r+95;}
   else{b.inp.x=rnd(-1,1);b.inp.y=rnd(-1,1);b.inp.atk=false;}
 }}
/* ---------- oyun akışı ---------- */
function me(){return G.players.find(p=>p.id===myId);}
function newGame(mode,cfg){G={mode,players:[],ores:genWorld(),orbs:[],bolts:[],time:mode==='solo'?180:180,paused:false,over:false,started:performance.now()};
 const names=mode==='solo'?['SEN',...['Kaptan','Wolverine','Spider','Iron','Drax','Gamora','Loki','Hela'].slice(0,3)]:null;
 const meP=mkPlayer(myId,(window.__arenaName||'Oyuncu'),'aci',WORLD/2+rnd(-200,200),WORLD/2+rnd(-200,200),false);
 G.players.push(meP);
 if(mode==='solo'){const need=Math.max(0,20-G.players.length);
  const bots=Object.keys(HEROES).sort(()=>Math.random()-.5).slice(0,need);
  bots.forEach((h,i)=>{const a=i/bots.length*TAU+Math.random();G.players.push(mkPlayer('bot'+i,'Bot '+HEROES[h].n,h,WORLD/2+Math.cos(a)*rnd(300,700),WORLD/2+Math.sin(a)*rnd(300,700),true));});}
 window.__G=G;
 $('#hName').textContent=meP.name+' · '+HEROES[meP.hero].n;$('#hud').hidden=false;$('#atkBtn').style.display='block';
 ui.innerHTML='';document.title='MARVEL.IO — oynanıyor';}
function endGame(){if(!G||G.over)return;G.over=true;if(net&&net.isHost)for(const c of Object.values(net.conns||{}))try{c.send({t:'end'});}catch(e){}const ps=[...G.players].sort((a,b)=>b.score-a.score||b.kills-a.kills);
 const meP=me(),rank=ps.findIndex(p=>p.id===myId)+1,win=rank===1&&ps.length>1;
 const pts=Math.max(0,Math.round(meP?(meP.score*0.6+(win?200:0)):0));
 try{if(window.mtScoreSync)window.mtScoreSync('arena',pts);else{const b=JSON.parse(localStorage.getItem('mt_arena')||'{}');b.best=Math.max(b.best||0,pts);localStorage.setItem('mt_arena',JSON.stringify(b));}}catch(e){}
 try{const b=JSON.parse(localStorage.getItem('mt_arena')||'{}');b.best=Math.max(b.best||0,pts);b.last=pts;b.at=Date.now();localStorage.setItem('mt_arena',JSON.stringify(b));}catch(e){}
 sfx(win?'win':'die');
 ui.innerHTML=`<div class="panel"><h1>${win?'🏆 ŞAMPİYON!':'Oyun bitti'}</h1><p>${esc(meP?meP.name:'')} · <b style="color:#FFD34D">${pts} puan</b> siteye işlendi${win?' — efsanesin!':' '}</p>
 <p class="dim">Skor: Lv${meP?meP.lvl:0} · 💀${meP?meP.kills:0} · ${Math.floor((G.time||0))}sn kaldı</p>
 <button class="big" id="agAgain">TEKRAR OYNA</button><button class="big ghost" id="agMenu">ANA MENÜ</button></div>`;
 $('#agAgain').onclick=()=>location.reload();$('#agMenu').onclick=()=>location.reload();
 if(win&&window.burst)try{window.burst(true);}catch(e){}}
/* ---------- ana döngü ---------- */
let last=0;
function loop(t){requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000||0);last=t;
 if(!G){menuBg(t);return;}
 if(!G.paused&&!G.over){G.time-=dt;if(G.time<=0){G.time=0;endGame();}
  for(const p of G.players){
   if(net&&net.isHost&&p.id!==myId&&net.in&&net.in[p.id]){const i=net.in[p.id];p.inp.x=i.x;p.inp.y=i.y;p.inp.atk=!!i.atk;}
   if(p.bot)botThink(p,dt);if(host||!net||p.id===myId||p.bot)updatePlayer(p,dt);
   if(p.remote&&p.tx!==undefined){p.x=lerp(p.x,p.tx,.3);p.y=lerp(p.y,p.ty,.3);p.hp=lerp(p.hp,p.thp??p.hp,.3);}}
  if(net&&!net.isHost&&net.hostConn){sendT+=dt;if(sendT>.066){sendT=0;const m=me();if(m)net.hostConn.send({t:'in',x:+m.inp.x.toFixed(2),y:+m.inp.y.toFixed(2),atk:m.inp.atk?1:0});}}
  if(host)netTick(dt);
  // toplar
  for(const o of G.orbs){for(const p of G.players){if(p.alive&&p.magnet&&dist(o,p)<p.magnet){o.x+=(p.x-o.x)*dt*8;o.y+=(p.y-o.y)*dt*8;if(dist(o,p)<22){p.xp+=o.v;p.mined=(p.mined||0)+o.v;G.orbs.splice(G.orbs.indexOf(o),1);break;}}}}
  for(const b of G.bolts){b.t+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.t>.9)G.bolts.splice(G.bolts.indexOf(b),1);for(const q of G.players){if(q.id!==b.from&&q.alive&&dist(b,q)<20){damage(q,b.dmg,G.players.find(p=>p.id===b.from));G.bolts.splice(G.bolts.indexOf(b),1);break;}}for(const o of G.ores){if(o.hp>0&&dist(b,o)<o.r+8){hitOre(o,b.dmg,G.players.find(p=>p.id===b.from));G.bolts.splice(G.bolts.indexOf(b),1);break;}}}
  if(!net||net.isHost)for(const o of G.ores){if(o.hp<=0&&o.respawn!==undefined&&o.respawn<9000){o.respawn-=dt;if(o.respawn<=0){o.hp=o.maxHp;o.respawn=undefined;}}}
  // parçacık
  for(let i=parts.length-1;i>=0;i--){const q=parts[i];q.l-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vx*=.96;q.vy*=.96;if(q.l<=0)parts.splice(i,1);}
  for(let i=floats.length-1;i>=0;i--){const f=floats.length?floats[i]:null;if(f){f.l-=dt;f.y-=30*dt;if(f.l<=0)floats.splice(i,1);}}
 }
 const meP=me();if(meP&&meP.alive){cam.x=lerp(cam.x,clamp(meP.x-W/2,0,WORLD-W),.1);cam.y=lerp(cam.y,clamp(meP.y-H/2,0,WORLD-H),.1);}else{cam.x=lerp(cam.x,WORLD/2-W/2,.05);cam.y=lerp(cam.y,WORLD/2-H/2,.05);}
 draw();hud();}
function burst(x,y,c,n){for(let i=0;i<n;i++){const a=Math.random()*TAU,s=rnd(40,220);parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:rnd(.3,.7),c,r:rnd(2,5)});}}
/* ---------- çizim ---------- */
function draw(){ctx.fillStyle='#0d0b16';ctx.fillRect(0,0,W,H);ctx.save();ctx.translate(-cam.x,-cam.y);
 // zemin dokusu
 ctx.fillStyle='#171427';ctx.fillRect(0,0,WORLD,WORLD);
 ctx.strokeStyle='rgba(255,255,255,.03)';ctx.lineWidth=2;for(let x=0;x<WORLD;x+=160){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,WORLD);ctx.stroke();}for(let y=0;y<WORLD;y+=160){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(WORLD,y);ctx.stroke();}
 // madenler
 for(const o of G.ores){if(o.hp<=0)continue;const pr=o.hp/o.maxHp;ctx.beginPath();ctx.arc(o.x,o.y,o.r,0,TAU);ctx.fillStyle=o.type==='core'?'#3a2f52':'#2a2438';ctx.fill();ctx.lineWidth=4;ctx.strokeStyle=o.type==='core'?'#FFB627':'#4a4266';ctx.stroke();
  ctx.beginPath();ctx.arc(o.x,o.y,o.r*.55,0,TAU);ctx.fillStyle=o.type==='core'?'#FFB627':'#6a5a8a';ctx.globalAlpha=.8;ctx.fill();ctx.globalAlpha=1;
  if(pr<1){ctx.strokeStyle='#FF3B4E';ctx.lineWidth=5;ctx.beginPath();ctx.arc(o.x,o.y,o.r+8,-Math.PI/2,-Math.PI/2+TAU*pr);ctx.stroke();}
  if(o.type==='core'){ctx.fillStyle='#FFD34D';ctx.font='bold 20px sans-serif';ctx.textAlign='center';ctx.fillText('💎',o.x,o.y+7);}}
 // xp topları
 for(const o of G.orbs){ctx.beginPath();ctx.arc(o.x,o.y,5,0,TAU);ctx.fillStyle='#7CFC9A';ctx.fill();}
 // oyuncular
 for(const p of G.players){if(!p.alive)continue;const h=HEROES[p.hero]||HEROES.aci;
  ctx.beginPath();ctx.arc(p.x,p.y,16,0,TAU);ctx.fillStyle=p.hurt>0?'#fff':p.col;ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#07060b';ctx.stroke();
  ctx.fillStyle='#fff';ctx.font='18px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(p.em,p.x,p.y+1);
  ctx.fillStyle='#07060b';ctx.font='bold 10px monospace';ctx.fillText('Lv'+p.lvl,p.x,p.y-24);ctx.textBaseline='alphabetic';
  if(p===me()&&!net){ctx.strokeStyle='#FFD34D';ctx.lineWidth=3;ctx.beginPath();ctx.arc(p.x,p.y,20,0,TAU);ctx.stroke();}}
 // mermiler
 for(const b of G.bolts){ctx.beginPath();ctx.arc(b.x,b.y,7,0,TAU);ctx.fillStyle='#FFD34D';ctx.fill();ctx.strokeStyle='#FF3B4E';ctx.lineWidth=3;ctx.stroke();}
 // parçacık
 for(const q of parts){ctx.globalAlpha=Math.max(0,q.l*1.6);ctx.fillStyle=q.c;ctx.beginPath();ctx.arc(q.x,q.y,q.r,0,TAU);ctx.fill();}ctx.globalAlpha=1;
 // hasar yazıları
 ctx.font='bold 14px sans-serif';ctx.textAlign='center';for(const f of floats){ctx.globalAlpha=Math.min(1,f.l*2);ctx.fillStyle=f.c;ctx.fillText(f.t,f.x,f.y);}ctx.globalAlpha=1;
 ctx.restore();}
function hud(){const p=me();if(!p)return;$('#hHp').style.width=(p.hp/p.maxHp*100)+'%';$('#hXp').style.width=(p.xp/p.xpN*100)+'%';
 $('#hTime').textContent=Math.floor(G.time/60)+':'+String(Math.floor(G.time%60)).padStart(2,'0');
 $('#hScore').textContent=p.score;$('#hLvl').textContent='Lv'+p.lvl;$('#hKills').textContent=p.kills;$('#hInfo').textContent='Lv '+p.lvl+' · '+p.xp+'/'+p.xpN;}
/* ---------- menü & modlar ---------- */
let menuMode='main';
function buildMenu(){
 ui.innerHTML=`<div class="panel"><h1>MARVEL<em>.IO</em></h1><p>Madenleri kır, level atla, rakiplerini avla. Her 10 levelde bir kahraman değiştirirsin — Acemi'den Hulk'a kadar!</p>
 ${menuMode==='main'?`<div class="modes"><button class="big" id="mSolo">🎮 TEK BAŞINA OYNA</button><button class="big ghost" id="mOnline">🌐 ONLINE ODA KUR</button><button class="big ghost" id="mJoin">🔑 ODAYA KATIL</button></div>
 <p class="dim">WASD hareket · SPACE saldır · Mobilde sanal joystick</p>`:
 menuMode==='online'?`<div class="row"><input class="code" id="rmCode" maxlength="5" placeholder="KOD"></div><div class="modes"><button class="big" id="mCreate">ODA KUR</button><button class="big ghost" id="mBack">GERİ</button></div><p class="dim">2-4 oyuncu · oda kodunu paylaş</p>`:
 `<div class="row"><input class="code" id="jmCode" maxlength="5" placeholder="KOD"></div><div class="modes"><button class="big" id="mGo">KATIL</button><button class="big ghost" id="mBack">GERİ</button></div>`}
 </div>`;
 const b=id=>{const e=document.getElementById(id);e&&(e.onclick=()=>{sfx('hit');
  if(id==='mSolo'){newGame('solo',{});startLoop();}
  else if(id==='mCreate')createRoom();
  else if(id==='mGo')joinRoom();
  else{menuMode=id==='mOnline'?'online':'main';buildMenu();}});};
 ['mSolo','mOnline','mJoin','mCreate','mGo','mBack'].forEach(b);
}
function menuBg(t){ctx.fillStyle='#0d0b16';ctx.fillRect(0,0,W,H);
 for(let i=0;i<40;i++){const a=t/3000+i;ctx.fillStyle=`hsla(${(i*67)%360},70%,60%,.10)`;ctx.beginPath();ctx.arc((i%10)*W/10+Math.sin(a*2)*30,H*.3+Math.sin(a)*60+((i/10)|0)*H/5,4,0,TAU);ctx.fill();}}
/* ---------- online (PeerJS) ---------- */
const CODE='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function mkCode(){let s='';for(let i=0;i<5;i++)s+=CODE[Math.random()*CODE.length|0];return s;}
function createRoom(){try{const code=mkCode();net={peer:new Peer('mtarena-'+code),code,isHost:true,players:{},conns:{}};
 net.peer.on('open',()=>{ui.innerHTML=`<div class="panel"><h1>ODA KURULDU</h1><p>Kod: <b style="font-size:34px;color:#FFD34D;letter-spacing:.2em">${net.code}</b></p><p class="dim" id="lobbyN">1/4 oyuncu</p><div class="modes"><button class="big" id="mStart">BAŞLAT</button><button class="big ghost" id="mBack2">İPTAL</button></div></div>`;
  $('#mStart').onclick=startOnline;$('#mBack2').onclick=()=>{try{net.peer.destroy();}catch(e){}net=null;menuMode='main';buildMenu();};
  net.peer.on('connection',c=>{c.on('open',()=>{net.conns[c.peer]=c;c.on('data',d=>onData(c.peer,d));});});});}catch(e){toast('PeerJS yüklenemedi');}}
function joinRoom(){const code=($('#jmCode')||{}).value?.trim().toUpperCase();if(!code||code.length<4)return;try{
 net={peer:new Peer(),code,isHost:false,players:{},conns:{}};
 net.peer.on('open',()=>{const c=net.peer.connect('mtarena-'+code);net.hostConn=c;c.on('open',()=>{c.send({t:'hi',name:window.__arenaName||'Oyuncu',hero:Object.keys(HEROES)[ri(0,7)]});c.on('data',d=>onData(c.peer,d));});});
 net.peer.on('connection',()=>{});ui.innerHTML=`<div class="panel"><h1>BAĞLANIYOR…</h1><p class="dim">Oda kodu: ${code}</p></div>`;}catch(e){toast('Bağlantı hatası');}}
function onData(pid,d){if(!net)return;
 if(d.t==='hi'){net.players[pid]=d;const n=document.getElementById('lobbyN');if(n)n.textContent=(Object.keys(net.players).length+1)+'/4 oyuncu';if(net.isHost){for(const c of Object.values(net.conns))try{c.send({t:'lobby',n:Object.keys(net.players).length+1});}catch(e){}}}
 if(d.t==='in'){net.in=net.in||{};net.in[pid]=d;}
 if(d.t==='snap'&&!net.isHost)applySnap(d);
 if(d.t==='start'&&!net.isHost){net.isHost=false;host=false;myId=net.peer.id;newGame('online',{});G.net=net;ui.innerHTML='';$('#hud').hidden=false;$('#atkBtn').style.display='block';if(!started)startLoop();}
 if(d.t==='end')endGame();}
function startOnline(){if(!net)return;host=true;myId=net.peer.id;newGame('online',{});G.net=net;
 for(const [pid,pl] of Object.entries(net.players||{})){const p=mkPlayer(pid,pl.name||'Oyuncu',pl.hero||'aci',WORLD/2+rnd(-300,300),WORLD/2+rnd(-300,300),false);p.remote=true;G.players.push(p);}
 if(net.isHost){const need=Math.max(0,20-G.players.length);const pool=Object.keys(HEROES).sort(()=>Math.random()-.5).slice(0,need);
  pool.forEach((h,i)=>{const a=i/pool.length*TAU;G.players.push(mkPlayer('bot'+i,'Bot '+HEROES[h].n,h,WORLD/2+Math.cos(a)*rnd(300,700),WORLD/2+Math.sin(a)*rnd(300,700),true));});}
 if(net.isHost)for(const c of Object.values(net.conns))try{c.send({t:'start'});}catch(e){}
 ui.innerHTML='';$('#hud').hidden=false;$('#atkBtn').style.display='block';last=performance.now();if(!started)startLoop();}
function netTick(dt){if(!net||!net.isHost||!G)return;snapT+=dt;if(snapT<0.1)return;snapT=0;
 const ps=G.players.map(p=>({id:p.id,n:p.name,h:p.hero,x:Math.round(p.x),y:Math.round(p.y),hp:Math.round(p.hp),mhp:p.maxHp,l:p.lvl,x:p.xp,xn:p.xpN,k:p.kills,s:p.score,a:p.alive?1:0}));
 const ors=G.ores.map(o=>Math.round(o.hp));const orbs=G.orbs.slice(0,60).map(o=>({x:Math.round(o.x),y:Math.round(o.y),v:o.v}));
 for(const c of Object.values(net.conns))try{c.send({t:'snap',ps,ors,orbs,t:Math.floor(G.time)});}catch(e){}}
function applySnap(d){if(!G)return;for(const s of d.ps){let p=G.players.find(q=>q.id===s.id);if(!p){p=mkPlayer(s.id,s.n||'Oyuncu',s.h||'im',s.x,s.y,false);p.remote=true;G.players.push(p);}p.tx=s.x;p.ty=s.y;p.thp=s.hp;p.maxHp=s.mhp;p.lvl=s.l;p.kills=s.k;p.score=s.s;p.alive=!!s.a;if(p.id===myId){p.xp=s.x;p.xpN=s.xn;}}
 if(d.ors)G.ores.forEach((o,i)=>{if(d.ors[i]!==undefined){o.hp=d.ors[i];if(o.hp<=0&&o.respawn===undefined)o.respawn=9999;}});
 if(d.orbs)G.orbs=d.orbs.map(o=>({x:o.x,y:o.y,v:o.v}));G.time=d.t;}
function endFromNet(){}
/* ---------- başlat ---------- */
let started=false,sendT=0;
function startLoop(){started=true;last=performance.now();requestAnimationFrame(loop);}
(function boot(){
 document.title='MARVEL.IO — Marvel Türkiye';
 try{const u=JSON.parse(localStorage.getItem('mt_user')||'null');if(u&&(u.display||u.username))window.__arenaName=u.display||u.username;}catch(e){}
 buildMenu();})();
