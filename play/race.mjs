// A course is a sequence of crossing times. Rendering never owns the clock.
export const LENGTH = 60000, WINDOW = 225, PERFECT = 72, TRAVEL = 1550;
export const phases = ['Launch', 'Slipstream', 'Overdrive'];
export const phase = ms => Math.min(2, Math.floor(Math.max(0, ms) / 20000));
export const clamp = (n, lo=0, hi=1) => Math.max(lo, Math.min(hi,n));

export function random(seed) {
  let x = seed >>> 0;
  return () => {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
    return x / 4294967296;
  };
}

export function course(seed) {
  const next = random(seed);
  const notes = [];
  let last = -1;
  for (let at=1800, i=0; at <= LENGTH-WINDOW-50; at += [920,700,520][phase(at)], i++) {
    // No doubles in one lane in consecutive beats. A trap never replaces a scoring note.
    const lane = last === -1 ? Math.floor(next()*3) : (last+1+Math.floor(next()*2))%3;
    notes.push({at, lane, trap:false});
    if (i>=3 && next()<[0.28,0.49,0.68][phase(at)]) {
      notes.push({at, lane:(lane+1+Math.floor(next()*2))%3, trap:true});
    }
    last = lane;
  }
  return notes;
}

export function travel(note, ms) {
  return (ms - note.at + TRAVEL) / TRAVEL;
}
export function laneKey(key) {
  return [['a','arrowleft','1'],['s','arrowdown','2'],['d','arrowright','3']]
    .findIndex(group=>group.includes(key.toLowerCase()));
}
export function points(delta, chain) {
  if (Math.abs(delta)>WINDOW) return 0;
  return (Math.abs(delta)<=PERFECT ? 150 : 100) * (chain>=9 ? 2 : 1);
}
export function fresh(seed) {
  return {ms:0, notes:course(seed), offsets:[], faults:0, misses:0, dodges:0,
    perfect:0, score:0, chain:0, best:0, done:false, trace:[0], feedback:[], strikes:[-500,-500,-500]};
}

function effect(r, lane, label, kind) {
  const event = {ms:r.ms,lane,label,kind};
  r.feedback.push(event);
  return event;
}
export function advance(r, ms) {
  if (r.done || !Number.isFinite(ms) || ms<r.ms) return;
  r.ms = Math.min(ms,LENGTH);
  r.feedback = r.feedback.filter(e=>r.ms-e.ms<520);
  for (const note of r.notes) {
    if (note.at+WINDOW>=r.ms) break;
    if (note.played) continue;
    note.played = true;
    if (note.trap) { r.dodges++; continue; }
    r.chain=0; r.misses++;
    if (r.ms-note.at<600) effect(r,note.lane,'MISS','miss');
  }
  while (r.trace.length<=Math.floor(r.ms/1000)) r.trace.push(r.score);
  r.done = r.ms===LENGTH;
}

export function strike(r, lane, ms) {
  if (ms<r.ms || !Number.isFinite(ms) || ![0,1,2].includes(lane)) return;
  advance(r,ms);
  if (r.done || ms<1000 || ms-r.strikes[lane]<85) return;
  r.strikes[lane] = ms;
  const note = r.notes.find(n=>!n.played && n.lane===lane && Math.abs(n.at-ms)<=WINDOW);
  if (note) note.played=true;
  if (!note || note.trap) {
    r.chain=0; r.faults++;
    r.score=Math.max(0,r.score-75);
    return effect(r,lane,note ? 'TRAP' : 'OFF BEAT','fault');
  }
  const delta = Math.round(ms-note.at);
  const bull = Math.abs(delta)<=PERFECT;
  r.offsets.push(delta);
  r.perfect+=Number(bull);
  r.chain++;
  r.best=Math.max(r.best,r.chain);
  const gain = points(delta,r.chain);
  r.score+=gain;
  return effect(r,lane,(bull?'PERFECT':delta<0?'EARLY':'LATE')+'  +'+gain,bull?'perfect':'hit');
}

export function accuracy(r) {
  const hits=r.offsets.length;
  return Math.round(100*hits/Math.max(1,hits+r.misses+r.faults));
}

export function dayKey(date=new Date()) {
  const two = n => String(n).padStart(2,'0');
  return [date.getFullYear(),two(date.getMonth()+1),two(date.getDate())].join('');
}
const names = ['KITE','RAY','LARK','HALO','ROOK','JET','PIKE','ECHO','DUSK','FIN','NOVA','LYNX'];
export function callsign(id) {
  return names[id%names.length]+'-'+String(Math.floor(id/names.length)%100).padStart(2,'0');
}
export function record(r, tag) {
  return {tag, score:r.score, best:r.best, perfect:r.perfect, accuracy:accuracy(r),trace:r.trace.slice()};
}
const intIn=(value,max)=>Number.isInteger(value) && value>=0 && value<=max;
export function valid(v) {
  return v && typeof v.tag==='string' && /^[A-Z]{2,4}-[0-9]{2}$/.test(v.tag)
    && intIn(v.score,30000) && intIn(v.best,100) && intIn(v.perfect,100) && intIn(v.accuracy,100)
    && Array.isArray(v.trace) && v.trace.length===61 && v.trace.every(n=>intIn(n,30000))
    && v.trace[60]===v.score;
}
export function rank(entries) {
  return entries.filter(v=>valid(v)&&v.score>0)
    .sort((a,b)=>b.score-a.score || b.perfect-a.perfect || b.accuracy-a.accuracy).slice(0,10);
}
export function scoreboard(store) {
  const key = 'afterwing.crew.v1';
  let memory, saved=true;
  return {
    get saved(){return saved;},
    read(day) {
      try {
        if (saved) memory=JSON.parse(store().getItem(key) || 'null');
      } catch { saved=false; }
      return memory?.day===day && Array.isArray(memory.rows) ? rank(memory.rows) : [];
    },
    add(day,row) {
      const rows=rank([...this.read(day),row]);
      memory={day,rows};
      try { store().setItem(key,JSON.stringify(memory)); saved=true; } catch { saved=false; }
      return rows;
    }
  };
}
