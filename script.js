/* ═══════════════════════════════════════════════
   ALYSHA'S BIRTHDAY — interactive engine
   ═══════════════════════════════════════════════ */
'use strict';

const $  = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const rand = (a,b)=>a+Math.random()*(b-a);
const pick = arr => arr[Math.floor(Math.random()*arr.length)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ─────────────────────────────────────────────
   SOUND — elegant WebAudio sfx + optional music
───────────────────────────────────────────── */
let actx=null;
function ac(){
  if(!actx) actx=new (window.AudioContext||window.webkitAudioContext)();
  if(actx.state==='suspended') actx.resume();
  return actx;
}
// create/resume context on first real gesture (autoplay policy)
addEventListener('pointerdown', ()=>{ try{ ac(); }catch(e){} }, {once:false});
function tone(f,t0,dur,type='sine',vol=.07,slideTo=null){
  const o=actx.createOscillator(), g=actx.createGain();
  o.type=type; o.frequency.setValueAtTime(f,t0);
  if(slideTo) o.frequency.exponentialRampToValueAtTime(slideTo,t0+dur);
  o.connect(g); g.connect(actx.destination);
  g.gain.setValueAtTime(0,t0);
  g.gain.linearRampToValueAtTime(vol,t0+.015);
  g.gain.exponentialRampToValueAtTime(.0008,t0+dur);
  o.start(t0); o.stop(t0+dur+.05);
}
function sfx(name){
  if(!actx || actx.state!=='running') return;
  const t=actx.currentTime+.02;
  switch(name){
    case 'open':   // envelope — soft paper + chime
      tone(392,t,.5,'sine',.06); tone(523,t+.12,.7,'sine',.06); tone(659,t+.26,.9,'sine',.045); break;
    case 'candle': // blow out — airy descending
      tone(600,t,.4,'sine',.05,180); tone(880,t+.05,.3,'triangle',.03,300); break;
    case 'wish':   // sparkle arpeggio
      [523,659,784,1047].forEach((f,i)=>tone(f,t+i*.09,.5,'sine',.05)); break;
    case 'gift':   // pop + chime
      tone(300,t,.18,'triangle',.07,520); tone(784,t+.1,.6,'sine',.05); break;
    case 'spin':   // wheel tick-ish swish
      tone(220,t,.3,'sine',.04,440); tone(440,t+.28,.4,'sine',.04,660); break;
    case 'win':    // wheel result fanfare-lite
      [523,659,784].forEach((f,i)=>tone(f,t+i*.1,.5,'sine',.055)); break;
    case 'scratch':tone(1200,t,.15,'triangle',.04,700); break;
    case 'reveal': [659,880,1109].forEach((f,i)=>tone(f,t+i*.12,.7,'sine',.05)); break;
    case 'star':   tone(1047,t,.6,'sine',.05); tone(1568,t+.08,.7,'sine',.03); break;
    case 'catch':  tone(880+Math.random()*300,t,.12,'sine',.035); break;
    case 'award':  [392,523,659,784].forEach((f,i)=>tone(f,t+i*.13,.8,'sine',.05)); break;
    case 'finale': // celebration chord bloom
      [261,329,392,523,659,784].forEach((f,i)=>tone(f,t+i*.15,1.6,'sine',.045));
      tone(1047,t+.9,2,'sine',.04); break;
  }
}

/* ─────────────────────────────────────────────
   CINEMATIC INTRO — title sequence
───────────────────────────────────────────── */
const cine=$('#cineIntro');
// split name into letters for staggered reveal
(function(){
  const el=$('#cineName');
  const text=el.textContent.replace(/\s+/g,' ').trim();
  el.innerHTML=[...text].map((c,i)=>
    c===' '?'<span class="ch" style="width:.55em">&nbsp;</span>'
      :`<span class="ch" style="animation-delay:${1.0+i*.07}s">${c}</span>`).join('');
})();
let cineDone=false;
function startCine(){
  document.body.style.overflow='hidden';
  cine.classList.add('playing');
  cineFx.burst(innerWidth/2, innerHeight*.4, 60);
}
function endCine(){
  if(cineDone) return; cineDone=true;
  cine.classList.add('leaving');
  setTimeout(()=>{
    cine.style.display='none';
    document.body.style.overflow='';
  },1500);
}
$('#cineSkip').addEventListener('click', endCine);
// auto-advance after title beat
setTimeout(endCine, 6800);

/* ─────────────────────────────────────────────
   LOADER → hand off to cinematic intro
───────────────────────────────────────────── */
window.addEventListener('load', ()=>{
  setTimeout(()=>{
    $('#loader').classList.add('done');
    startCine();
  }, 500);
});
setTimeout(()=>{                       // safety if 'load' stalls
  $('#loader').classList.add('done');
  startCine();
}, 2600);

/* ─────────────────────────────────────────────
   PARTICLES (ambient sparkles)
───────────────────────────────────────────── */
function makeParticles(canvas, opts={}){
  const ctx = canvas.getContext('2d');
  let W,H,parts=[];
  const count = opts.count || 60;
  const colors = opts.colors || ['#D9B87C','#E9B9C2','#B9A8E0','#FFF3D6'];
  function resize(){
    W = canvas.width  = canvas.offsetWidth  * devicePixelRatio;
    H = canvas.height = canvas.offsetHeight * devicePixelRatio;
  }
  resize(); addEventListener('resize', resize);
  for(let i=0;i<count;i++) parts.push(spawn(true));
  function spawn(anyY){
    return {
      x: Math.random()*W, y: anyY ? Math.random()*H : H+10,
      r: rand(1,opts.maxR||3)*devicePixelRatio,
      vy: -rand(.15,.6)*devicePixelRatio,
      vx: rand(-.15,.15)*devicePixelRatio,
      a: rand(.25,.8), tw: rand(0,Math.PI*2),
      c: pick(colors), star: Math.random()<.25
    };
  }
  function draw(t){
    ctx.clearRect(0,0,W,H);
    for(const p of parts){
      p.x+=p.vx; p.y+=p.vy; p.tw+=.03;
      if(p.y<-12||p.x<-12||p.x>W+12) Object.assign(p, spawn(false));
      const a = p.a*(0.6+0.4*Math.sin(p.tw));
      ctx.globalAlpha=a; ctx.fillStyle=p.c;
      if(p.star){
        ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.tw);
        const s=p.r*3;
        ctx.beginPath();
        ctx.moveTo(0,-s);ctx.quadraticCurveTo(0,0,s,0);ctx.quadraticCurveTo(0,0,0,s);
        ctx.quadraticCurveTo(0,0,-s,0);ctx.quadraticCurveTo(0,0,0,-s);
        ctx.fill();ctx.restore();
      } else {
        ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,7);ctx.fill();
      }
    }
    ctx.globalAlpha=1;
    requestAnimationFrame(draw);
  }
  if(!reduced) requestAnimationFrame(draw); else draw(0);
  return {burst(x,y,n=40){
    for(let i=0;i<n;i++){
      const a=Math.random()*Math.PI*2, sp=rand(1,4.5)*devicePixelRatio;
      parts.push({x,y,r:rand(1.5,3.5)*devicePixelRatio,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-1,
        a:1,tw:0,c:pick(colors),star:Math.random()<.4,burst:true});
    }
    if(parts.length>400) parts.splice(0,parts.length-400);
  }};
}
const introFx = makeParticles($('#introParticles'),{count:70,maxR:3});
const bgFx    = makeParticles($('#bgParticles'),{count:80,maxR:2.6});
const cineFx  = makeParticles($('#cineParticles'),{count:100,maxR:2.4,
  colors:['#E4CEA4','#C6A468','#8A7AB0','#F0D9A0','#fff']});

/* ─────────────────────────────────────────────
   INTRO — envelope
───────────────────────────────────────────── */
$('#openBtn').addEventListener('click', ()=>{
  sfx('open');
  const env = $('#envelope');
  env.classList.add('opened');
  introFx.burst(innerWidth/2, innerHeight*0.42, 120);
  setTimeout(()=>{
    $('#intro').style.transition='opacity 1s, transform 1s';
    $('#intro').style.opacity='0';
    $('#intro').style.transform='scale(1.06)';
    setTimeout(()=>{
      $('#intro').classList.add('hidden');
      $('#main').classList.remove('hidden');
      bgFx.burst(innerWidth/2, innerHeight/2, 80);
      initScrollFx();
    }, 950);
  }, 900);
});

/* ─────────────────────────────────────────────
   PROGRESSION — 7-level adventure, localStorage
───────────────────────────────────────────── */
const SAVE_KEY='alysha_save_v1';
let save={unlocked:1,done:{},sub:{},wish:null};
try{
  const raw=localStorage.getItem(SAVE_KEY);
  if(raw){ const p=JSON.parse(raw); save={unlocked:p.unlocked||1,done:p.done||{},sub:p.sub||{},wish:p.wish??null}; }
}catch(e){}
function persist(){ try{ localStorage.setItem(SAVE_KEY,JSON.stringify(save)); }catch(e){} }
const isUnlocked=n=>n<=(save.unlocked||1);
const isDone=n=>!!(save.done&&save.done[n]);
function doneCount(){return Object.keys(save.done||{}).filter(k=>save.done[k]).length;}

const LEVEL_INFO=[
  {n:1,name:'The Beginning',sub:'the envelope & welcome'},
  {n:2,name:'Make a Wish',sub:'cake, wish, candles'},
  {n:3,name:'Mystery Gifts',sub:'three surprises'},
  {n:4,name:'Lucky Moments',sub:'wheel & scratch'},
  {n:5,name:'Star Adventure',sub:'stars & star catcher'},
  {n:6,name:'Alysha\u2019s Awards',sub:'the ceremony'},
  {n:7,name:'Grand Finale',sub:'the fireworks'}
];
const LEVEL_TARGET={1:'#hero',2:'#s1',3:'#s2',4:'#s3',5:'#s5',6:'#s7',7:'#finale'};
const LEVEL_VEIL={2:'#s1',3:'#s2',4:['#s3','#s4'],5:['#s5','#s6'],6:'#s7',7:'#finale'};

function completeLevel(n){
  if(isDone(n)) return;
  save.done[n]=true;
  save.unlocked=Math.min(7,Math.max(save.unlocked||1,n+1));
  persist();
  sfx('award');
  bgFx.burst(innerWidth/2,innerHeight*.4,40);
  if(n<7) toast(`Level ${n} complete — Level ${n+1} unlocked ✦`,3800);
  else toast('every level complete — the finale is yours ✦',4200);
  refreshLocks();
  updateProgress();
}
function markSub(k){ save.sub=save.sub||{}; if(!save.sub[k]){save.sub[k]=1;persist();} }
function subDone(...ks){ return ks.every(k=>save.sub&&save.sub[k]); }
function checkLevel4(){ if(subDone('wheel','scratch')) completeLevel(4); }
function checkLevel5(){ if(subDone('stars','game')) completeLevel(5); }

/* level map rendering */
function renderMap(){
  const grid=$('#levelGrid'); if(!grid) return;
  grid.innerHTML='';
  LEVEL_INFO.forEach(L=>{
    const card=document.createElement('div');
    const unlocked=isUnlocked(L.n), done=isDone(L.n);
    card.className='level-card '+(done?'is-done':unlocked?'is-current':'is-locked');
    card.dataset.level=L.n;
    card.innerHTML=`
      <span class="lc-num">LEVEL 0${L.n}</span>
      <span class="lc-status">${done?'✓':unlocked?'▶':'🔒'}</span>
      <h3>${L.n===6?'Alysha\u2019s Awards':L.name}</h3>
      <p>${L.sub}</p>`;
    card.addEventListener('click',()=>{
      if(!unlocked){ sfx('scratch'); toast(`Complete Level ${L.n-1} first to unlock this ✦`,2600); return; }
      const t=LEVEL_TARGET[L.n];
      if(t==='#finale'){ openFinale(); return; }
      const el=$(t); if(el) el.scrollIntoView({behavior:'smooth'});
    });
    grid.appendChild(card);
  });
}

/* lock veils on sections */
function refreshLocks(){
  $$('[data-level]').forEach(sec=>{
    const n=+sec.dataset.level;
    const locked=!isUnlocked(n);
    sec.classList.toggle('is-locked',locked);
    const veil=sec.querySelector('.level-veil');
    if(veil){
      if(locked){ veil.classList.remove('veil-out'); }
      else if(!veil.dataset.opened){ veil.dataset.opened='1'; veil.classList.add('veil-out'); }
    }
  });
  // finale veil handled by openFinale/finaleStart flow
  renderMap();
}

/* progress = completed levels / 7 */
const TOTAL_STEPS=7;
function updateProgress(){
  const c=doneCount();
  $('#progressFill').style.width=Math.min(100,(c/TOTAL_STEPS)*100)+'%';
  $$('#progressStars i').forEach((el,i)=>{
    el.classList.toggle('lit',i<c);
    el.style.opacity=i===c&&c<7?'.9':'1';
  });
}
(function(){
  const wrap=$('#progressStars');
  for(let i=0;i<TOTAL_STEPS;i++){ const s=document.createElement('i'); s.textContent='✦'; wrap.appendChild(s); }
})();
refreshLocks();
updateProgress();

let revealObserver;
function initScrollFx(){
  revealObserver = new IntersectionObserver(es=>{
    es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); revealObserver.unobserve(e.target);} });
  },{threshold:.15});
  $$('.reveal').forEach(el=>revealObserver.observe(el));
}
initScrollFx();
$('#mapBtn').addEventListener('click',()=> $('#map').scrollIntoView({behavior:'smooth'}));
$('#heroCta').addEventListener('click',()=>{ completeLevel(1); sfx('open'); });

/* ─────────────────────────────────────────────
   MUSIC — gentle WebAudio lullaby (opt-in)
───────────────────────────────────────────── */
let audioCtx=null, musicOn=false, musicTimer=null, musicStep=0;
const MELODY=[
  // [freq, beats] — soft music-box-ish line
  [523,1],[587,.5],[659,.5],[784,1],[659,.5],[587,.5],[523,1.5],
  [440,1],[523,.5],[587,.5],[659,1],[587,.5],[523,.5],[440,1.5],
  [392,1],[440,.5],[523,.5],[587,1],[523,.5],[440,.5],[392,1.5],
  [330,1],[392,.5],[440,.5],[523,1],[440,.5],[392,.5],[330,2]
];
function note(freq,t,dur,vol=.12){
  const o=audioCtx.createOscillator(), g=audioCtx.createGain();
  o.type='sine'; o.frequency.value=freq;
  o.connect(g); g.connect(audioCtx.destination);
  g.gain.setValueAtTime(0,t);
  g.gain.linearRampToValueAtTime(vol,t+.02);
  g.gain.exponentialRampToValueAtTime(.001,t+dur);
  o.start(t); o.stop(t+dur+.05);
}
function playLoop(){
  if(!musicOn||!audioCtx) return;
  const beat=.42, t=audioCtx.currentTime+.05;
  const [f,b]=MELODY[musicStep%MELODY.length];
  note(f,t,b*beat*.9,.1);
  if(musicStep%2===0) note(f/2,t,b*beat*.9,.05); // soft bass
  musicStep++;
  musicTimer=setTimeout(playLoop,b*beat*1000);
}
$('#musicBtn').addEventListener('click', function(){
  if(!audioCtx) audioCtx=new (window.AudioContext||window.webkitAudioContext)();
  musicOn=!musicOn;
  this.classList.toggle('playing',musicOn);
  this.textContent = musicOn?'♫':'♪';
  if(musicOn){ audioCtx.resume(); playLoop(); } else { clearTimeout(musicTimer); }
});

/* toast helper */
function toast(msg,ms=3200){
  let t=document.querySelector('.toast');
  if(!t){ t=document.createElement('div'); t.className='toast'; document.body.appendChild(t); }
  t.textContent=msg; t.classList.add('show');
  clearTimeout(t._h); t._h=setTimeout(()=>t.classList.remove('show'),ms);
}

/* ══════════ LEVEL 02 — WISH SYSTEM ══════════ */
const cake=$('#cakeScene .cake');
const wishSky=$('#wishSky'), wishSkyFx=null;
let wishSkyParticles=null;

// stage navigation — the cake node travels with the story
function wishShow(stage){
  ['#wishStageCake','#wishStageInput','#wishStageCandles'].forEach(s=>$(s).classList.add('hidden'));
  $(stage).classList.remove('hidden');
  if(stage==='#wishStageCandles') $('#cakeSlot').appendChild($('#cakeScene'));
  stage.querySelectorAll('.reveal').forEach(el=>{el.classList.remove('in');requestAnimationFrame(()=>el.classList.add('in'));});
}
$('#wishCta').addEventListener('click',()=>{
  sfx('wish');
  wishShow('#wishStageInput');
  // restore saved wish if present
  const ta=$('#wishInput');
  if(save.wish && !ta.dataset.dirty){ ta.value=save.wish; }
  $('#wishCount').textContent=ta.value.length;
  $('#wishClear').classList.toggle('hidden',!save.wish);
  setTimeout(()=>ta.focus(),350);
});
$('#wishBack').addEventListener('click',()=>wishShow('#wishStageCake'));
$('#wishInput').addEventListener('input',function(){
  this.dataset.dirty='1';
  $('#wishCount').textContent=this.value.length;
});
$('#wishClear').addEventListener('click',()=>{
  save.wish=null; persist();
  $('#wishInput').value=''; $('#wishInput').dataset.dirty='1';
  $('#wishCount').textContent='0';
  $('#wishClear').classList.add('hidden');
  toast('wish cleared from this device');
});
$('#wishSubmit').addEventListener('click',()=>{
  const txt=$('#wishInput').value.trim();
  if(txt.length<3){ toast('write a little something first ✦'); return; }
  save.wish=txt; persist();
  $('#wishClear').classList.remove('hidden');
  launchWishSky(txt);
});

/* dreamy night-sky wish sequence */
function launchWishSky(txt){
  wishSky.classList.remove('hidden');
  document.body.style.overflow='hidden';
  if(!wishSkyParticles){
    wishSkyParticles=makeParticles($('#wishSkyParticles'),{count:90,maxR:2.6,
      colors:['#FFE9A8','#E4CEA4','#B9A8E0','#fff','#F4DDE0']});
  }
  const card=$('#wishCard'), star=$('#wishStar'), sent=$('#wishSent'), cont=$('#wishContinue');
  card.style.opacity='0'; star.classList.remove('fly');
  sent.classList.add('hidden'); cont.classList.add('hidden');
  $('#wishCardText').textContent=txt;
  // gentle zoom-in on card
  card.style.transition='opacity 1.2s ease, transform 1.2s var(--ease-lux)';
  card.style.transform='translateY(20px)';
  setTimeout(()=>{ card.style.opacity='1'; card.style.transform='none'; },150);
  // star rises from card after a beat
  setTimeout(()=>{
    const cr=card.getBoundingClientRect(), sr=star.getBoundingClientRect();
    const cx=cr.left+cr.width/2-(sr.width||20), cy=cr.top+cr.height/2;
    star.style.left=(cr.left+cr.width/2-16)+'px';
    star.style.top=(cr.top+cr.height/2-16)+'px';
    star.style.setProperty('--dx',rand(-90,90)+'px');
    star.classList.add('fly');
    if(wishSkyParticles) wishSkyParticles.burst(cr.left+cr.width/2,cr.top+cr.height/2,50);
    sfx('star');
  },2100);
  setTimeout(()=>{ sent.classList.remove('hidden'); cont.classList.remove('hidden'); sfx('reveal'); },4800);
  cont.onclick=()=>{
    wishSky.classList.add('hidden');
    document.body.style.overflow='';
    wishShow('#wishStageCandles');
    // ensure cake visible again for candle moment
    $('#wishStageCake').classList.add('hidden');
  };
}

/* stage 3 — blow out candles → level complete */
$('#blowCandles').addEventListener('click', function(){
  sfx('candle');
  cake.classList.add('lit-off','sparking');
  this.classList.add('hidden');
  bgFx.burst(innerWidth/2, innerHeight*.6, 60);
  setTimeout(()=>{ $('#cakeMsg').classList.remove('hidden'); sfx('wish'); },700);
  setTimeout(()=>{ $('#levelDone2').classList.remove('hidden'); completeLevel(2); },1700);
});
$('#levelDone2').addEventListener('click',()=> $('#map').scrollIntoView({behavior:'smooth'}));

/* ══════════ SURPRISE 2 — GIFTS ══════════ */
const GIFT_CONTENT=[
  {emoji:'💌',title:'A little note, just for you',html:'<p>Happy birthday, Alysha. I hope today feels as special as you are — because you absolutely are. Thank you for being you.</p>'},
  {emoji:'🌟',title:'A jar full of wishes',html:'<ul class="gm-list"><li>May every door you knock on open for you.</li><li>May you always find reasons to laugh until your cheeks hurt.</li><li>May your dreams arrive faster than you expect.</li><li>May you be surrounded by people who love you as much as you deserve.</li><li>May this year be your softest, brightest one yet.</li></ul>'},
  {emoji:'🦄',title:'The unexpected one',html:'<p class="gm-funny">Plot twist: you are not allowed to age today. One year paused, birthday girl mode: permanently ON. Also — you owe me a slice of cake. A big one.</p>'}
];
let giftsOpened=0;
$$('.gift').forEach(g=>{
  g.addEventListener('click', ()=>{
    const i=+g.dataset.gift;
    if(g.classList.contains('opened')) return;
    g.classList.add('opened');
    sfx('gift');
    const r=g.getBoundingClientRect();
    bgFx.burst(r.left+r.width/2, r.top+r.height/2, 30);
    giftsOpened++;
    const c=GIFT_CONTENT[i];
    $('#giftModalContent').innerHTML=`<span class="gm-emoji">${c.emoji}</span><h3>${c.title}</h3>${c.html}`;
    $('#giftModal').classList.remove('hidden');
    if(giftsOpened===3){
      setTimeout(()=>$('#giftsDone').classList.remove('hidden'),900);
      completeLevel(3);
    }
  });
});
$('#giftClose').addEventListener('click',()=> $('#giftModal').classList.add('hidden'));
$('#giftModal').addEventListener('click',e=>{ if(e.target.id==='giftModal') $('#giftModal').classList.add('hidden'); });
$('#giftsDone').addEventListener('click', ()=> $('#map').scrollIntoView({behavior:'smooth'}));

/* ══════════ SURPRISE 3 — WHEEL ══════════ */
const WHEEL_TEXTS=[
  'A day full of happiness','Unlimited good luck','Beautiful memories ahead',
  'Endless reasons to smile','A year full of adventures','Cake for breakfast (why not)'
];
const WHEEL_COLORS=['#F4DDE0','#E3D9F2','#F9E7D0','#DCE9F5','#F3E3D8','#E8D9F0'];
const wheel=$('#wheelCanvas'), wctx=wheel.getContext('2d');
let wheelRot=0, spinning=false;
const WHEEL_CX=160, WHEEL_CY=160, WHEEL_R=150;
const SEG=Math.PI*2/WHEEL_TEXTS.length;

function drawWheel(){
  wctx.clearRect(0,0,320,320);
  wctx.save(); wctx.translate(WHEEL_CX,WHEEL_CY); wctx.rotate(wheelRot);
  for(let i=0;i<WHEEL_TEXTS.length;i++){
    wctx.beginPath();
    wctx.moveTo(0,0);
    wctx.arc(0,0,WHEEL_R,i*SEG,i*SEG+SEG);
    wctx.closePath();
    wctx.fillStyle=WHEEL_COLORS[i%WHEEL_COLORS.length];
    wctx.fill();
    wctx.strokeStyle='rgba(255,255,255,.7)'; wctx.lineWidth=2; wctx.stroke();
    // label
    wctx.save();
    wctx.rotate(i*SEG+SEG/2);
    wctx.textAlign='right'; wctx.textBaseline='middle';
    wctx.fillStyle='#5A4A5E';
    wctx.font='600 12px Outfit, sans-serif';
    wctx.fillText(WHEEL_TEXTS[i], WHEEL_R-16, 0);
    wctx.restore();
  }
  // hub
  wctx.beginPath();wctx.arc(0,0,34,0,7);
  const hub=wctx.createRadialGradient(-8,-8,4,0,0,34);
  hub.addColorStop(0,'#F5E2BC');hub.addColorStop(1,'#C49A5B');
  wctx.fillStyle=hub;wctx.fill();
  wctx.strokeStyle='rgba(255,255,255,.8)';wctx.lineWidth=3;wctx.stroke();
  wctx.fillStyle='#fff';wctx.font='20px serif';wctx.textAlign='center';wctx.textBaseline='middle';
  wctx.fillText('✦',0,2);
  wctx.restore();
}
drawWheel();

$('#spinBtn').addEventListener('click', ()=>{
  if(spinning) return;
  sfx('spin');
  spinning=true;
  $('#spinBtn').classList.add('hidden');
  $('#wheelResult').textContent='';
  const idx=Math.floor(Math.random()*WHEEL_TEXTS.length);
  const targetSeg = idx*SEG + SEG/2;              // segment center in wheel coords
  const pointerAngle = -Math.PI/2;                 // pointer at top
  const spins = 5+Math.floor(Math.random()*3);
  const startRot = wheelRot;
  const endRot = startRot + spins*Math.PI*2 +
    (((pointerAngle - targetSeg - startRot)%(Math.PI*2))+Math.PI*2)%(Math.PI*2);
  const t0=performance.now(), dur=4200;
  (function step(now){
    const t=Math.min(1,(now-t0)/dur);
    const e=1-Math.pow(1-t,4);                    // easeOutQuart
    wheelRot = startRot + (endRot-startRot)*e;
    drawWheel();
    if(t<1){ requestAnimationFrame(step); return; }
    spinning=false;
    $('#wheelResult').textContent='You won: '+WHEEL_TEXTS[idx]+'!';
    sfx('win');
    bgFx.burst(innerWidth/2, innerHeight*.55, 50);
    $('#wheelDone').classList.remove('hidden');
    // allow a celebratory re-spin
    $('#spinBtn').textContent='spin again ✦';
    $('#spinBtn').classList.remove('hidden');
    markSub('wheel'); checkLevel4();
  })(t0);
});
$('#wheelDone').addEventListener('click', ()=> $('#s4').scrollIntoView({behavior:'smooth'}));

/* ══════════ SURPRISE 4 — SCRATCH ══════════ */
const sc=$('#scratchCanvas'), sctx=sc.getContext('2d');
const SC_W=sc.width, SC_H=sc.height;
const scratchMsg='You\'re one of a kind. Never forget that!';
let scratched=false;

function drawScratch(){
  // base (prize)
  const grad=sctx.createLinearGradient(0,0,SC_W,SC_H);
  grad.addColorStop(0,'#F9E7D0');grad.addColorStop(.5,'#F4DDE0');grad.addColorStop(1,'#E3D9F2');
  sctx.fillStyle=grad;sctx.fillRect(0,0,SC_W,SC_H);
  sctx.fillStyle='#6b4f72';sctx.textAlign='center';sctx.textBaseline='middle';
  sctx.font='italic 600 22px "Playfair Display",serif';
  // wrap text
  const words=scratchMsg.split(' '); let line='',y=SC_H/2-16;
  sctx.font='italic 600 21px "Playfair Display",serif';
  for(const w of words){
    const test=line+w+' ';
    if(sctx.measureText(test).width>SC_W-40 && line){ sctx.fillText(line,SC_W/2,y); y+=30; line=w+' '; }
    else line=test;
  }
  sctx.fillText(line,SC_W/2,y);
  sctx.font='15px Outfit';sctx.fillStyle='#b08d57';
  sctx.fillText('— happy birthday, alysha ✦',SC_W/2,SC_H-26);

  // foil layer
  const foil=sctx.createLinearGradient(0,0,SC_W,SC_H);
  foil.addColorStop(0,'#C9B8D9');foil.addColorStop(.35,'#E8DFF0');foil.addColorStop(.6,'#B7A6CC');foil.addColorStop(1,'#DCCFE8');
  sctx.fillStyle=foil;sctx.fillRect(0,0,SC_W,SC_H);
  // foil texture speckles
  sctx.fillStyle='rgba(255,255,255,.35)';
  for(let i=0;i<300;i++) sctx.fillRect(Math.random()*SC_W,Math.random()*SC_H,1.5,1.5);
  sctx.fillStyle='rgba(120,90,140,.18)';
  for(let i=0;i<200;i++) sctx.fillRect(Math.random()*SC_W,Math.random()*SC_H,1.5,1.5);
  // center label
  sctx.fillStyle='rgba(90,60,100,.75)';
  sctx.font='600 15px Outfit';sctx.textAlign='center';
  sctx.fillText('SCRATCH TO REVEAL',SC_W/2,SC_H/2);
  sctx.font='24px serif';sctx.fillText('✦',SC_W/2,SC_H/2-30);
}
drawScratch();

function scratchAt(x,y){
  const r=sc.getBoundingClientRect();
  const px=(x-r.left)*(SC_W/r.width), py=(y-r.top)*(SC_H/r.height);
  sctx.globalCompositeOperation='destination-out';
  sctx.beginPath();sctx.arc(px,py,22,0,7);sctx.fill();
  sctx.globalCompositeOperation='source-over';
  checkScratch();
}
function checkScratch(){
  if(scratched) return;
  const d=sctx.getImageData(0,0,SC_W,SC_H).data;
  let clear=0,total=SC_W*SC_H;
  for(let i=3;i<d.length;i+=16) if(d[i]<60) clear++;
  if(clear/(total/4)>0.45){
    scratched=true;
    // clear remaining foil
    sctx.globalCompositeOperation='destination-out';
    sctx.fillRect(0,0,SC_W,SC_H);
    sctx.globalCompositeOperation='source-over';
    drawPrizeOnly();
    $('#scratchHint').style.opacity='0';
    $('.scratch-wrap').classList.add('done');
    bgFx.burst(innerWidth/2, innerHeight*.5, 60);
    sfx('reveal');
    setTimeout(()=>{ $('#scratchDone').classList.remove('hidden'); markSub('scratch'); checkLevel4(); },500);
  }
}
function drawPrizeOnly(){
  const grad=sctx.createLinearGradient(0,0,SC_W,SC_H);
  grad.addColorStop(0,'#F9E7D0');grad.addColorStop(.5,'#F4DDE0');grad.addColorStop(1,'#E3D9F2');
  sctx.fillStyle=grad;sctx.fillRect(0,0,SC_W,SC_H);
  sctx.fillStyle='#6b4f72';sctx.textAlign='center';sctx.textBaseline='middle';
  sctx.font='italic 600 21px "Playfair Display",serif';
  const words=scratchMsg.split(' '); let line='',y=SC_H/2-16;
  for(const w of words){
    const test=line+w+' ';
    if(sctx.measureText(test).width>SC_W-40 && line){ sctx.fillText(line,SC_W/2,y); y+=30; line=w+' '; }
    else line=test;
  }
  sctx.fillText(line,SC_W/2,y);
  sctx.font='15px Outfit';sctx.fillStyle='#b08d57';
  sctx.fillText('— happy birthday, alysha ✦',SC_W/2,SC_H-26);
}
let scratching=false;
sc.addEventListener('pointerdown',e=>{scratching=true;scratchAt(e.clientX,e.clientY);});
addEventListener('pointermove',e=>{if(scratching)scratchAt(e.clientX,e.clientY);});
addEventListener('pointerup',()=>scratching=false);
$('#scratchDone').addEventListener('click', ()=> $('#map').scrollIntoView({behavior:'smooth'}));

/* ══════════ SURPRISE 5 — STARS ══════════ */
const STAR_WISHES=[
  'May your smile light up every room you enter.',
  "You are someone's favourite notification.",
  'May today be the first of many beautiful days.',
  'The universe is lucky to have you in it.',
  'May your coffee be strong and your worries be small.'
];
let starsFound=0;
$$('.sky-star').forEach(s=>{
  s.addEventListener('click', ()=>{
    if(s.classList.contains('found')) return;
    const i=+s.dataset.star;
    s.classList.add('found'); s.textContent='✦';
    sfx('star');
    bgFx.burst(innerWidth/2, innerHeight*.45, 35);
    $('#starWish').textContent=STAR_WISHES[i];
    starsFound++;
    if(starsFound===5){
      setTimeout(()=>{ $('#starsDone').classList.remove('hidden'); },700);
    } else if(starsFound===3){
      $('#starsDone').classList.remove('hidden');
    }
  });
});
$('#starsDone').addEventListener('click', ()=>{ markSub('stars'); checkLevel5(); $('#s6').scrollIntoView({behavior:'smooth'}); });

/* ══════════ SURPRISE 6 — STAR CATCHER GAME ══════════ */
const gc=$('#gameCanvas'), gctx=gc.getContext('2d');
const GW=gc.width, GH=gc.height;
const GAME_TIME=20;
let game={running:false,time:GAME_TIME,score:0,stars:[],player:null,last:0};

function gameReset(){
  game.stars=[];game.time=GAME_TIME;game.score=0;game.running=false;
  game.player={x:GW/2,y:GH-46,vx:0};
  $('#gameTime').textContent=GAME_TIME;
  $('#gameScore').textContent='0';
  gctx.clearRect(0,0,GW,GH);
  drawPlayer();
}
function drawPlayer(){
  const p=game.player; if(!p) return;
  gctx.save();gctx.translate(p.x,p.y);
  // little moon-catcher basket
  gctx.fillStyle='#D9B87C';
  gctx.beginPath();
  gctx.moveTo(-26,0);gctx.lineTo(26,0);gctx.lineTo(18,20);gctx.lineTo(-18,20);gctx.closePath();
  gctx.fill();
  gctx.fillStyle='#B98F4E';
  gctx.fillRect(-30,-5,60,7);
  gctx.restore();
}
function spawnGameStar(){
  game.stars.push({
    x:rand(24,GW-24), y:-20,
    vy:rand(.9,2.1)+game.score*.02,
    rot:rand(0,6.28), vr:rand(-.03,.03),
    caught:false
  });
}
function drawGameStar(s){
  gctx.save();gctx.translate(s.x,s.y);gctx.rotate(s.rot);
  gctx.fillStyle='#FFE9A8';
  gctx.shadowColor='rgba(255,220,140,.9)';gctx.shadowBlur=14;
  const r=13;
  gctx.beginPath();
  for(let i=0;i<10;i++){
    const ang=i*Math.PI/5-Math.PI/2, rad=i%2?r*.45:r;
    gctx[i?'lineTo':'moveTo'](Math.cos(ang)*rad,Math.sin(ang)*rad);
  }
  gctx.closePath();gctx.fill();gctx.restore();
}
let gameRAF=null;
function gameLoop(ts){
  if(!game.running){ gameRAF=null; return; }
  const dt=Math.min(50,ts-game.last||16); game.last=ts;
  gctx.clearRect(0,0,GW,GH);
  // stars
  for(const s of game.stars){
    s.y+=s.vy*dt/16; s.rot+=s.vr;
    const p=game.player;
    if(!s.caught && p && Math.abs(s.x-p.x)<34 && s.y>p.y-26 && s.y<p.y+24){
      s.caught=true; game.score++;
      $('#gameScore').textContent=game.score;
      sfx('catch');
      bgFx.burst(s.x,s.y,12);
    }
    if(!s.caught) drawGameStar(s);
  }
  game.stars=game.stars.filter(s=>!s.caught&&s.y<GH+30);
  if(Math.random()<.06) spawnGameStar();
  drawPlayer();
  // timer
  game.time-=dt/1000;
  $('#gameTime').textContent=Math.max(0,Math.ceil(game.time));
  if(game.time<=0){ endGame(); return; }
  gameRAF=requestAnimationFrame(gameLoop);
}
function endGame(){
  game.running=false;
  if(gameRAF) cancelAnimationFrame(gameRAF);
  $('#gameOverlay').classList.remove('hidden');
  $('#gameStart').textContent='play again';
  $('#gameMsg').textContent=`Time's up — ${game.score} stars caught!`;
  if(game.score>=10){
    $('#gameUnlock').classList.remove('hidden');
  }
  $('#gameDone').classList.remove('hidden');
}
$('#gameStart').addEventListener('click', ()=>{
  $('#gameOverlay').classList.add('hidden');
  gameReset(); game.running=true; game.last=performance.now();
  gameRAF=requestAnimationFrame(gameLoop);
});
// mouse/touch move controls
function movePlayer(clientX){
  const r=gc.getBoundingClientRect();
  const x=(clientX-r.left)*(GW/r.width);
  if(game.player) game.player.x=Math.max(30,Math.min(GW-30,x));
}
gc.addEventListener('pointermove',e=>movePlayer(e.clientX));
gc.addEventListener('pointerdown',e=>movePlayer(e.clientX));
gameReset();
$('#gameDone').addEventListener('click', ()=>{ markSub('game'); checkLevel5(); $('#map').scrollIntoView({behavior:'smooth'}); });

/* ══════════ SURPRISE 7 — AWARDS ══════════ */
let awardIdx=0;
$('#awardBtn').addEventListener('click', function(){
  if(awardIdx>=4){ this.classList.add('hidden'); return; }
  const card=$(`.award-card[data-award="${awardIdx}"]`);
  card.classList.remove('hidden');
  requestAnimationFrame(()=>card.classList.add('presenting'));
  sfx('award');
  bgFx.burst(innerWidth/2, innerHeight*.5, 30);
  awardIdx++;
  if(awardIdx===4){
    this.textContent='encore! ✦';
    setTimeout(()=>{ $('#awardsDone').classList.remove('hidden'); },900);
  } else {
    this.textContent='next award →';
  }
});
$('#awardsDone').addEventListener('click', ()=>{ completeLevel(6); openFinale(); });

/* ══════════ FINALE ══════════ */
let finaleOpen=false, finaleStarted=false;
function openFinale(){
  if(finaleOpen) return;
  if(!isUnlocked(7)){ toast('the finale awaits — finish the awards first ✦',3000); return; }
  finaleOpen=true;
  $('#finale').classList.remove('hidden');
  $('#finale').scrollIntoView({behavior:'smooth',block:'start'});
  $('#finale').scrollTop=0;
  finaleParticles();
  // anticipation beat — tease + start button
  $('#finaleTease').classList.remove('hidden');
  $('#finaleStart').classList.remove('hidden');
}
$('#finaleStart').addEventListener('click', ()=>{
  if(finaleStarted) return; finaleStarted=true;
  $('#finaleStart').classList.add('hidden');
  $('#finaleTease').classList.add('hidden');
  completeLevel(7);
  sfx('finale');
  fireworksShow();
  // letter arrives with the first bursts — fireworks keep playing behind it
  setTimeout(()=> $('#finaleName').classList.add('show'), 4200);
  setTimeout(()=> $('#finaleLetter').classList.remove('hidden'), 6800);
  setTimeout(()=> $('#finaleBigWish').classList.add('show'), 21500);
  setTimeout(()=> toast('you did it — all seven surprises, beautifully done ✦',5000), 8000);
});

/* finale ambient particles */
let finaleFx=null;
function finaleParticles(){
  if(finaleFx||reduced) return;
  finaleFx=makeParticles($('#finaleParticles'),{count:120,maxR:3,
    colors:['#E8C9A0','#F4DDE0','#B9A8E0','#FFE9A8','#fff']});
}

/* ══════════ FIREWORKS — cinematic shell simulation ══════════ */
const fwC=$('#fwCanvas'), fwctx=fwC.getContext('2d');
let FW_W=0,FW_H=0,starsLayer=null,fwRunning=false,fwT0=0,fwLast=0,quality=1;
const rockets=[],parts=[],flashes=[];
const MAXP=()=>Math.round(Math.min(2600,Math.max(900,(FW_W*FW_H)/480000)));

function hueRGB(h,s,l){
  s/=100;l/=100;const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l);
  const f=n=>l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)));
  return [Math.round(f(0)*255),Math.round(f(8)*255),Math.round(f(4)*255)];
}

/* shell definitions — each visually distinct */
const SHELLS={
  gold:    {n:175,sp:[2.4,5.4],life:[75,125],grav:.045,drag:.986,size:[1,2.3],pal:[[45,100,62],[48,95,55],[40,90,58]],tw:1},
  willow:  {n:135,sp:[1.3,3.0],life:[160,240],grav:.09, drag:.992,size:[.8,1.9],pal:[[45,90,55],[43,85,52]],tw:.5},
  peony:   {n:155,sp:[2.3,4.7],life:[60,105],grav:.05, drag:.985,size:[1,2.1], pal:[[335,72,66],[342,62,60],[328,78,62]],tw:.4},
  purple:  {n:145,sp:[2.1,4.5],life:[70,120],grav:.05, drag:.985,size:[1,2.1], pal:[[262,62,62],[250,68,60],[278,55,58]],tw:.9,stars:true},
  glitter: {n:200,sp:[.7,2.3],life:[95,170],grav:.028,drag:.991,size:[.5,1.3],pal:[[48,100,72],[50,90,62]],tw:1.7},
  saturn:  {n:115,sp:[3.0,4.8],life:[85,125],grav:.05, drag:.985,size:[1,2.2], pal:[[45,95,60],[48,90,55]],tw:.7,ring:true}
};

function fwResize(){
  const dpr=Math.min(devicePixelRatio||1,2);
  FW_W=fwC.clientWidth||innerWidth; FW_H=fwC.clientHeight||innerHeight;
  fwC.width=FW_W*dpr; fwC.height=FW_H*dpr;
  fwctx.setTransform(dpr,0,0,dpr,0,0);
  quality=Math.min(1,Math.max(.55,(FW_W*FW_H)/1400000));
  // prerendered starfield
  starsLayer=document.createElement('canvas');
  starsLayer.width=FW_W;starsLayer.height=FW_H;
  const s=starsLayer.getContext('2d');
  for(let i=0;i<130;i++){
    s.globalAlpha=rand(.15,.8);
    s.fillStyle=Math.random()<.85?'#fff':'#E4CEA4';
    s.beginPath();s.arc(Math.random()*FW_W,Math.random()*FW_H*.85,rand(.4,1.4),0,7);s.fill();
  }
  s.globalAlpha=1;
}
addEventListener('resize',()=>{ if(fwRunning) fwResize(); });

function spawnParticle(x,y,vx,vy,cfg){
  const [h,sa,l]=pick(cfg.pal);
  const dl=rand(-7,7),ds=rand(-10,10);
  const [r,g,b]=hueRGB(h,Math.min(100,sa+ds),Math.min(85,Math.max(35,l+dl)));
  const life=Math.round(rand(cfg.life[0],cfg.life[1]));
  parts.push({
    x,y,px:x,py:y,vx,vy,
    life,decay:rand(.008,.016),
    grav:cfg.grav*rand(.85,1.15),drag:cfg.drag,
    size:rand(cfg.size[0],cfg.size[1]),
    r,g,b,tw:cfg.tw,ph:rand(0,6.28),
    star:cfg.stars&&Math.random()<.35,trail:cfg===SHELLS.willow
  });
}

function explode(x,y,type){
  const cfg=SHELLS[type];
  const count=Math.round(cfg.n*quality);
  flashes.push({x,y,r:rand(30,55)*quality+20,life:1});
  for(let i=0;i<count;i++){
    let vx,vy;
    if(cfg.ring){
      const a=(i/count)*Math.PI*2+rand(-.05,.05);
      const sp=rand(cfg.sp[0],cfg.sp[1]);
      vx=Math.cos(a)*sp; vy=Math.sin(a)*sp;
    } else {
      // sphere-ish distribution biased to rim for chrysanthemum feel
      const a=Math.random()*Math.PI*2;
      const sp=cfg.sp[0]+Math.pow(Math.random(),.6)*(cfg.sp[1]-cfg.sp[0]);
      vx=Math.cos(a)*sp; vy=Math.sin(a)*sp;
    }
    spawnParticle(x,y,vx,vy,cfg);
  }
}

function launchShell(type,xf,yf){
  const W=FW_W,H=FW_H;
  const ty=H*yf, tx=W*xf;
  rockets.push({
    x:tx+rand(-14,14), y:H+8, px:tx, py:H+8,
    vx:rand(-.35,.35), vy:-H*rand(.011,.0155),
    ty,type
  });
}

/* ── choreography (~26s celebration) ── */
function fireworksShow(){
  if(reduced){ return; }
  fwResize(); fwRunning=true; fwT0=performance.now(); fwLast=fwT0;
  const ev=[]; // {t, fn}
  const at=(t,fn)=>ev.push({t,fn});
  const G=['gold','willow','saturn'], C=['peony','purple','glitter','gold'];
  // PHASE 2 — golden opens (0.4s → 6.5s)
  const goldTimes=[400,1100,1900,2700,3600,4500,5400,6300];
  goldTimes.forEach((t,i)=>at(t,()=>launchShell(pick(G),rand(.15,.85),rand(.16,.34))));
  // PHASE 3 — colour enters (6.8s → 12.5s)
  for(let i=0;i<11;i++) at(6800+i*520+rand(-120,120),()=>launchShell(pick(C),rand(.12,.88),rand(.14,.36)));
  // PHASE 4 — barrage (12.8s → 19.5s), overlapping + doubles
  for(let i=0;i<15;i++){
    const t=12800+i*430+rand(-100,100);
    at(t,()=>{ launchShell(pick(['gold','peony','purple','glitter','saturn']),rand(.1,.9),rand(.13,.35));
               if(Math.random()<.4) launchShell(pick(G),rand(.15,.85),rand(.3,.45)); });
  }
  at(19900,()=>{ // grand finale salvo
    for(let i=0;i<7;i++) setTimeout(()=>launchShell(pick(G.concat(['peony'])),rand(.08,.92),rand(.12,.32)),i*160);
  });
  // PHASE 6 — ember field drifts forever after
  let emberNext=20500;
  ev.sort((a,b)=>a.t-b.t);
  let ei=0;
  (function frame(now){
    if(!fwRunning) return;
    const dt=Math.min(3,(now-fwLast)/16.667); fwLast=now;
    const el=now-fwT0;
    while(ei<ev.length&&ev[ei].t<=el){ ev[ei].fn(); ei++; }
    // taper: celebration winds down, then only a faint ember field remains
    if(el>emberNext && el<42000){ // sparse golden embers + occasional shell
      emberNext=el+rand(1400,3200);
      for(let i=0;i<3;i++) spawnEmber();
      if(Math.random()<.5) launchShell(pick(['gold','willow']),rand(.2,.8),rand(.2,.4));
    }
    // once the sky is empty, stop rendering entirely — the letter stays
    if(el>58000 && rockets.length===0 && parts.length<30 && flashes.length===0){
      fwRunning=false; return;
    }
    step(dt);
    requestAnimationFrame(frame);
  })(fwT0);
}
function spawnEmber(){
  const ex=rand(0,FW_W), ey=FW_H+rand(0,40);
  parts.push({
    x:ex,y:ey,px:ex,py:ey,
    vx:rand(-.1,.1),vy:-rand(.15,.45),
    life:rand(120,220),decay:.006,grav:.0012,drag:.999,
    size:rand(.6,1.6),r:255,g:rand(200,230),b:rand(120,170),
    tw:1.2,ph:rand(0,6.28),star:false,trail:false,ember:true
  });
}

function step(dt){
  const ctx=fwctx;
  ctx.clearRect(0,0,FW_W,FW_H);
  ctx.globalCompositeOperation='source-over';
  if(starsLayer) ctx.drawImage(starsLayer,0,0,FW_W,FW_H);
  ctx.globalCompositeOperation='lighter';

  // rockets
  for(let i=rockets.length-1;i>=0;i--){
    const r=rockets[i];
    r.px=r.x; r.py=r.y;
    r.x+=r.vx*dt; r.y+=r.vy*dt; r.vy+=.028*dt; // gentle decel of ascent
    // spark shed
    if(Math.random()<.75*dt&&parts.length<MAXP()){
      parts.push({x:r.x+rand(-1,1),y:r.y,px:r.x,py:r.y,
        vx:rand(-.3,.3),vy:rand(.2,.9),life:rand(14,30),decay:.05,
        grav:.02,drag:.96,size:rand(.6,1.4),
        r:255,g:rand(190,225),b:rand(120,170),tw:2,ph:rand(0,6),star:false,trail:false});
    }
    // draw rocket head + short streak
    const a=Math.max(0,Math.min(1,(r.ty-r.y)/60+ .4));
    ctx.globalAlpha=a;
    ctx.strokeStyle='rgba(255,214,140,.9)';ctx.lineWidth=1.6;
    ctx.beginPath();ctx.moveTo(r.px,r.py);ctx.lineTo(r.x,r.y);ctx.stroke();
    ctx.fillStyle='#FFE9B0';
    ctx.beginPath();ctx.arc(r.x,r.y,1.8,0,7);ctx.fill();
    if(r.y<=r.ty||r.vy>-1.2){ explode(r.x,r.y,r.type); rockets.splice(i,1); }
  }

  // explosion flashes
  for(let i=flashes.length-1;i>=0;i--){
    const f=flashes[i]; f.life-=.06*dt;
    if(f.life<=0){flashes.splice(i,1);continue;}
    const rad=f.r*(1.6-f.life*.6);
    const g=ctx.createRadialGradient(f.x,f.y,0,f.x,f.y,rad);
    g.addColorStop(0,`rgba(255,240,200,${.5*f.life})`);
    g.addColorStop(.4,`rgba(255,210,140,${.22*f.life})`);
    g.addColorStop(1,'rgba(255,190,120,0)');
    ctx.globalAlpha=1;ctx.fillStyle=g;
    ctx.beginPath();ctx.arc(f.x,f.y,rad,0,7);ctx.fill();
  }

  // particles — motion-streak lines, additive
  for(let i=parts.length-1;i>=0;i--){
    const p=parts[i];
    p.px=p.x;p.py=p.y;
    p.vy+=p.grav*dt; p.vx*=Math.pow(p.drag,dt); p.vy*=Math.pow(p.drag,dt);
    p.x+=p.vx*dt; p.y+=p.vy*dt;
    p.life-=p.decay*dt;
    if(p.life<=0||p.y>FW_H+30){parts.splice(i,1);continue;}
    let a=p.life*(p.ember?0.75:1);
    if(p.tw>1) a*=.55+.45*Math.abs(Math.sin(p.ph+(performance.now()-fwT0)*.004+p.x*.01));
    ctx.globalAlpha=Math.max(0,Math.min(1,a));
    ctx.strokeStyle=`rgb(${p.r},${p.g},${p.b})`;
    ctx.lineWidth=p.size;
    ctx.beginPath();ctx.moveTo(p.px,p.py);ctx.lineTo(p.x,p.y);ctx.stroke();
    if(p.star){ // 4-point sparkle cross
      const s=p.size*2.6;
      ctx.beginPath();
      ctx.moveTo(p.x-s,p.y);ctx.lineTo(p.x+s,p.y);
      ctx.moveTo(p.x,p.y-s);ctx.lineTo(p.x,p.y+s);
      ctx.stroke();
    }
  }
  ctx.globalAlpha=1;
}
/* stop the loop when the finale is left (safety) */
function stopFireworks(){ fwRunning=false; }

/* ── subtle parallax ── */
(function(){
  const bal=document.querySelector('.balloons');
  let ticking=false;
  addEventListener('scroll',()=>{
    if(ticking) return; ticking=true;
    requestAnimationFrame(()=>{
      ticking=false;
      if(bal) bal.style.transform=`translateY(${scrollY*0.05}px)`;
    });
  },{passive:true});
})();

/* ══════════ EASTER EGGS ══════════ */
// 1) click title 5 times
let titleClicks=0;
$('#heroTitle').addEventListener('click', ()=>{
  titleClicks++;
  if(titleClicks===5){
    titleClicks=0;
    bgFx.burst(innerWidth/2,innerHeight*.35,80);
    toast('psst… you found the secret. alysha = one of a kind. ✦');
  }
  if(titleClicks===3) toast('keep clicking… there is more ✦');
});
// 2) tiny floating star — the .secret-star button
$('#secretStar').addEventListener('click', ()=>{
  bgFx.burst(innerWidth-40,innerHeight-50,50);
  toast('a tiny star, just for you: may your wishes always be granted, softly and soon.');
});
// 3) secret wish button (bottom-left)
$('#secretWishBtn').addEventListener('click',()=>{
  bgFx.burst(40,innerHeight-50,50);
  toast('extra wish, on the house: may today be the easiest, happiest day of your year.');
});
