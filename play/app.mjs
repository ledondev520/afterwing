import {fresh, dayKey, strike, advance, callsign, scoreboard, record, laneKey, rank, LENGTH} from './race.mjs';
import {display,shareImage} from './display.mjs';
import {coach} from './coach.mjs';
import {Synth} from './audio.mjs';

const canvas=document.querySelector('#stage'), ui=document.querySelector('#controls');
const status=document.querySelector('#status');
const view=display(canvas), synth=new Synth(), board=scoreboard(()=>localStorage);
const isMonitor=new URLSearchParams(location.search).has('board');
const state={screen:isMonitor?'board':'home',day:dayKey(),reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,
  spectating:isMonitor,rows:[],sound:true,shared:false,place:0};
let bus, start, until=0, ping=0, lastLive=-Infinity, lastUpdate=0, controlsKey='', lastFrame=0;
try { bus=new BroadcastChannel('afterwing-booth-v1'); } catch {}
function read() {
  state.rows=board.read(state.day); state.saved=board.saved;
}
read();
function receive({data}) {
  if(state.screen!=='board' || data?.day!==state.day) return;
  if(data.rows && Array.isArray(data.rows)) state.rows=rank(data.rows);
  if(data.live!==undefined) {
    state.live=data.live;
    lastLive=performance.now();
  }
}
bus?.addEventListener('message',receive);
window.addEventListener('storage',ev=>{if(ev.key==='afterwing.crew.v1' && state.screen!=='play')read();});

function message(text) {status.textContent=text;}
function resize() {
  view.resize(innerWidth,innerHeight);
  controlsKey='';
  render(performance.now());
}
function go(screen) {
  state.screen=screen;
  ui.dataset.screen=screen;
  state.live=null;
  const timeout={results:30000,pause:30000,board:45000,info:45000}[screen];
  until=timeout&&!state.spectating?performance.now()+timeout:0;
  if(screen==='home'||screen==='board'){
    state.day=dayKey(); read();
    state.run=state.advice=null;state.shared=false;
  }
  if (screen==='home') message('Afterwing. Press Enter to play.');
  if (screen==='info') message('Catch the blue wings on the circles. Skip red crosses. A, S, D or arrow keys.');
  if (screen==='board') message(state.rows.length?state.rows.map(row=>row.tag+' '+row.score).join('. '):'No scores yet');
  if (screen==='pause') message('Paused. Press Escape to resume.');
  render(performance.now());
}
function startRun() {
  state.day=dayKey();read();
  let id=Math.floor(Math.random()*1200);
  while(state.rows.some(r=>r.tag===callsign(id))) id=(id+1)%1200;
  state.tag=callsign(id);
  state.run=fresh(Number(state.day));
  state.shared=false;
  start=performance.now();ping=0;
  synth.wake();synth.chime();
  message('Go. Catch blue wings. Skip red crosses.');
  go('play');
}
function finish() {
  const r=state.run, result=record(r,state.tag);
  state.rows=board.add(state.day,result);
  state.place=state.rows.indexOf(result)+1;
  state.saved=board.saved;
  state.advice=coach(r);
  bus?.postMessage({day:state.day,live:null,rows:state.rows});
  synth.chime(true);
  message('Score '+r.score+'. '+r.perfect+' perfect. Best chain '+r.best+'. '+state.advice.tip);
  go('results');
}
function togglePause() {
  if(state.screen==='play') {
    advance(state.run,performance.now()-start);
    if(state.run.done) return finish();
    bus?.postMessage({day:state.day,live:null});
    go('pause');
  } else if(state.screen==='pause'){
    start=performance.now()-state.run.ms;go('play');
  }
}
function hit(lane) {
  if(state.screen!=='play') return;
  const r=state.run;
  const e=strike(r,lane,performance.now()-start);
  if(r.done) return finish();
  synth.strike(e,r.chain);
}
async function share() {
  const shot=shareImage(state);
  const blob=await new Promise(resolve=>shot.toBlob(resolve,'image/png'));
  if(!blob) return message('Could not create a card.');
  const name='Afterwing-'+state.tag+'.png';
  if(typeof File!=='undefined' && navigator.canShare) {
    const files=[new File([blob],name,{type:'image/png'})];
    if(navigator.canShare({files})) {
      try { await navigator.share({files,title:'Afterwing'}); message('Card shared.'); return; }
      catch(e){if(e.name==='AbortError')return;}
    }
  }
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);a.download=name;a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  state.shared=true;message('Score card download requested.');
}
function act(id) {
  if(id==='sound') synth.toggle();
  if(id==='motion') state.reduced=!state.reduced;
  if(id==='full') {
    const call=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
    call.catch(()=>message('Full screen unavailable.'));
  }
  if(id==='info'||id==='board') go(id);
  if(id==='monitor') window.open('./?board','_blank','noopener');
  if(id==='share') {until=performance.now()+30000;share().catch(()=>message('Sharing unavailable.'));}
  if(id==='pause'||id==='resume')togglePause();
  if(id==='play') startRun();
  if(id==='close'){
    state.spectating=false;
    if(isMonitor)history.replaceState(null,'','./');
    go('home');
  }
}
function render(now) {
  state.remaining=until?Math.max(0,until-now):0;
  state.sound=synth.enabled;
  const spec=view.draw(state,now);
  const key=spec.map(b=>b.id+b.name).join('|')+state.reduced+state.sound+!!document.fullscreenElement;
  if(key===controlsKey)return;
  controlsKey=key;
  const oldFocus=document.activeElement?.id;
  ui.replaceChildren(...spec.map(b=>{
    const el=document.createElement('button');
    el.id=b.id;el.type='button';el.setAttribute('aria-label',b.name);
    if(b.id==='motion') el.setAttribute('aria-pressed',String(state.reduced));
    if(b.id==='sound') el.setAttribute('aria-pressed',String(synth.enabled));
    if(b.id==='full') el.setAttribute('aria-pressed',String(!!document.fullscreenElement));
    Object.assign(el.style,{left:b.x+'%',top:b.y+'%',width:b.w+'%',height:b.h+'%'});
    if(b.id.startsWith('lane')) {
      const n=Number(b.id.slice(-1)); el.dataset.lane=n;
      el.onpointerdown=e=>{if(e.button===0){e.preventDefault();hit(n);}};
      el.onclick=e=>{if(!e.detail)hit(n);};
    } else el.onclick=()=>act(b.id);
    return el;
  }));
  if(oldFocus)document.getElementById(oldFocus)?.focus({preventScroll:true});
}
function frame(now) {
  const s=state.screen;
  if(s==='play') {
    const r=state.run;
    advance(r,now-start);
    if(r.done) finish();
    else {
      synth.beat(r.ms,r.chain>=9);
      if(now>=ping){
        ping=now+200;
        bus?.postMessage({day:state.day,live:{tag:state.tag,score:r.score,chain:r.chain,left:Math.ceil((LENGTH-r.ms)/1000)}});
      }
    }
  }
  if (now>lastUpdate+1000) {
    lastUpdate=now;
    if ((s==='home'||s==='board')&&state.day!==dayKey()){state.day=dayKey();read();}
    if(now-lastLive>1500)state.live=null;
  }
  if(until && now>until) go('home');
  if(s==='play'||now-lastFrame>=(state.reduced?100:30)) { render(now); lastFrame=now; }
  requestAnimationFrame(frame);
}
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
  const k=e.key.toLowerCase(), lane=laneKey(k);
  if(k==='m')act('sound');
  else if(k==='escape') {
    if(['play','pause'].includes(state.screen))togglePause();
    else if(state.screen!=='home')act('close');
  } else if(state.screen==='play' && lane!==-1) {e.preventDefault();hit(lane);}
  else if(k==='enter'&&document.activeElement?.tagName!=='BUTTON'&&!state.spectating) {
    if(['home','results','board','info'].includes(state.screen)) startRun();
    else if(state.screen==='pause')togglePause();
  }
});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&state.screen==='play')togglePause();
  else if(!document.hidden&&until&&performance.now()>=until)go('home');
});
window.addEventListener('resize',resize);
resize();go(state.screen);requestAnimationFrame(frame);
if('serviceWorker' in navigator && window.isSecureContext) {
  navigator.serviceWorker.register('./sw.js').catch(()=>message('Offline refresh unavailable. The loaded game still works.'));
}
