import {test} from 'node:test';
import assert from 'node:assert/strict';
import {LENGTH, WINDOW, PERFECT, TRAVEL, phase, course, travel, laneKey,
  points, fresh, advance, strike, accuracy, dayKey, callsign, record, valid, rank, scoreboard} from '../play/race.mjs';
import {coach} from '../play/coach.mjs';
import {Synth} from '../play/audio.mjs';

const r0=()=>fresh(20261217);
const first=(r,offset=0)=>strike(r,r.notes[0].lane,r.notes[0].at+offset);
const run=(seed=20261217, step=0, offset=0)=>{
  const r=fresh(seed);
  for(const n of r.notes.filter(n=>!n.trap)) {
    if(step) for(let t=r.ms+step;t<n.at+offset;t+=step)advance(r,t);
    strike(r,n.lane,n.at+offset);
  }
  advance(r,LENGTH);return r;
};
const perfect=run(), id='JET-57', entry=record(perfect,id);
const sample=(score,tag=id)=>({...entry,tag,score,trace:[...entry.trace.slice(0,60),score]});

test('60 seconds of playable time',()=>assert.equal(LENGTH,60000));
test('course holds across reloads',()=>assert.deepEqual(course(123),course(123)));
test('next day changes course',()=>assert.notDeepEqual(course(123),course(124)));
test('date uses local day, including padding',()=>assert.equal(dayKey(new Date(2027,0,7,0,1)),'20270107'));
test('three speed bands include exact crossings',()=>assert.deepEqual([0,19999,20000,39999,40000,60000].map(phase),[0,0,1,1,2,2]));
test('course beats accelerate and leave the full hit window',()=>{
  const notes=course(81).filter(n=>!n.trap);
  assert.equal(notes[0].at,1800);
  assert.ok(notes.at(-1).at+WINDOW<LENGTH);
  notes.slice(1).forEach((n,i)=>assert.equal(n.at-notes[i].at,[920,700,520][phase(notes[i].at)]));
});
test('crossing trajectory starts at horizon',()=>assert.equal(travel({at:2000},2000-TRAVEL),0));
test('crossing trajectory reaches pad at target',()=>assert.equal(travel({at:2000},2000),1));
test('past pad trajectory exits',()=>assert.ok(travel({at:2000},2200)>1));
test('each lane has non-overlapping windows over 365 seeds',()=>{
  for(let s=1;s<=365;s++){
    const seen=[0,0,0];
    for(const n of course(s)){
      assert.ok(n.lane>=0 && n.lane<3);
      assert.ok(n.at-seen[n.lane]>2*WINDOW);
      seen[n.lane]=n.at;
    }
  }
});
test('red distractions have a simultaneous valid alternative',()=>{
  const notes=course(10);
  assert.ok(notes.some(n=>n.trap));
  for(const n of notes.filter(n=>n.trap))assert.ok(notes.some(v=>v.at===n.at&&!v.trap&&v.lane!==n.lane));
});
test('no adjacent repeated wing',()=>{
  const notes=course(24).filter(n=>!n.trap);
  notes.slice(1).forEach((n,i)=>assert.notEqual(n.lane,notes[i].lane));
});
test('perfect edge inclusive',()=>assert.equal(points(-PERFECT,8),150));
test('regular catch outside bullseye',()=>assert.equal(points(PERFECT+1,8),100));
test('no points for expired target',()=>assert.equal(points(WINDOW+.1,10),0));
test('ninth hit first earns boost',()=>assert.deepEqual([8,9,10].map(c=>points(0,c)),[150,300,300]));
test('perfect path exact score and no misses',()=>{
  const count=perfect.notes.filter(n=>!n.trap).length;
  assert.equal(perfect.score,count*300-1200);assert.equal(perfect.best,count);
  assert.equal(perfect.perfect,count);assert.equal(perfect.misses,0);
});
test('perfect path dodges every X',()=>assert.equal(perfect.dodges,perfect.notes.filter(n=>n.trap).length));
test('signed early boundary counts',()=>{const r=r0();first(r,-WINDOW);assert.deepEqual(r.offsets,[-225]);});
test('signed late boundary counts',()=>{const r=r0();first(r,WINDOW);assert.deepEqual(r.offsets,[225]);});
test('late outside window loses target',()=>{const r=r0();first(r,WINDOW+1);assert.equal(r.misses,1);assert.equal(r.offsets.length,0);});
test('early outside window does not consume target',()=>{const r=r0();first(r,-WINDOW-1);first(r);assert.equal(r.score,150);assert.equal(r.faults,1);});
test('first second ignores carry-over presses',()=>{const r=r0();strike(r,1,999);assert.equal(r.faults,0);});
test('duplicate press suppressed for 85ms',()=>{const r=r0();first(r);first(r,84);assert.equal(r.score,150);assert.equal(r.faults,0);});
test('one target cannot be collected twice',()=>{const r=r0();first(r);first(r,100);assert.equal(r.score,75);assert.equal(r.offsets.length,1);});
test('wrong lane subtracts 75 and breaks streak',()=>{const r=r0();first(r);strike(r,(r.notes[1].lane+1)%3,r.notes[1].at);assert.equal(r.score,75);assert.equal(r.chain,0);});
test('penalty floor is zero',()=>{const r=r0();strike(r,1,1110);assert.equal(r.score,0);});
test('hitting an X records a trap',()=>{const r=r0(), n=r.notes.find(n=>n.trap);assert.equal(strike(r,n.lane,n.at).label,'TRAP');assert.equal(r.faults,1);});
test('late input cannot rewind clock',()=>{const r=r0();advance(r,3500);first(r);assert.equal(r.ms,3500);assert.equal(r.score,0);});
test('invalid lane cannot mutate state',()=>{const r=r0();strike(r,4,6000);assert.deepEqual(r,r0());});
test('nonfinite time does not poison clock',()=>{const r=r0();advance(r,Infinity);strike(r,0,NaN);assert.deepEqual(r,r0());});
test('all inactive notes close exactly once on long frame',()=>{const r=r0();advance(r,70000);assert.equal(r.misses,perfect.perfect);assert.equal(r.ms,LENGTH);assert.equal(r.done,true);});
test('time over rejects input',()=>{const r=run();const end=structuredClone(r);strike(r,1,LENGTH+1);assert.deepEqual(r,end);});
test('empty accuracy is defined',()=>assert.equal(accuracy(r0()),0));
test('both skipped notes and mistakes lower accuracy',()=>assert.equal(accuracy({offsets:[0,10],misses:1,faults:1}),50));
test('fixed inputs yield equal score at 24, 60 and 144 Hz',()=>{
  for(const hz of [24,60,144])assert.deepEqual(record(run(72,1000/hz,-86),id),record(run(72,0,-86),id));
});
test('every ghost has sixty-one second markers',()=>{assert.equal(entry.trace.length,61);assert.equal(entry.trace[0],0);assert.equal(entry.trace.at(-1),entry.score);});
test('reset creates independent objects',()=>{const a=r0(),b=r0();first(a);assert.equal(b.notes[0].played,undefined);assert.deepEqual(b.offsets,[]);});
test('sustained play and clean handoffs over 500 full rounds',()=>{
  for(let i=0;i<500;i++){
    const r=run(i);assert.equal(r.done,true);assert.equal(accuracy(r),100);assert.ok(valid(record(r,callsign(i))));
    assert.equal(fresh(i).best,0);
  }
});
test('letter and uppercase keys',()=>assert.deepEqual(['A','s','D'].map(laneKey),[0,1,2]));
test('arrow alternatives',()=>assert.deepEqual(['ArrowLeft','ArrowDown','ArrowRight'].map(laneKey),[0,1,2]));
test('number alternatives',()=>assert.deepEqual(['1','2','3'].map(laneKey),[0,1,2]));
test('navigation keys remain free',()=>assert.equal(laneKey('Tab'),-1));
test('anonymous tags come from bounded space',()=>assert.equal(new Set(Array.from({length:1200},(_,i)=>callsign(i))).size,1200));
test('malformed high scores are ignored',()=>assert.deepEqual(rank([null,0,{},sample(-1),sample(90000),sample(50,'<html>'),{...entry,trace:[1,2]}]),[]));
test('no abandoned or zero entries',()=>assert.equal(rank([record(r0(),id),sample(0)]).length,0));
test('daily board sorts and caps at ten',()=>{const b=rank(Array.from({length:14},(_,i)=>sample(i+1)));assert.equal(b.length,10);assert.equal(b[0].score,14);assert.equal(b[9].score,5);});
test('more perfect hits break score ties',()=>assert.equal(rank([ {...entry,perfect:1},entry ])[0],entry));
test('stable ties favor incumbent',()=>assert.equal(rank([entry,{...entry,tag:'JET-44'}])[0],entry));
test('cross-instance storage and midnight boundary',()=>{
  const memory=new Map(),store=()=>({getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)});
  scoreboard(store).add('today',entry);
  assert.deepEqual(scoreboard(store).read('today'),[entry]);assert.deepEqual(scoreboard(store).read('tomorrow'),[]);
});
test('storage blocked falls back to session scores',()=>{
  const b=scoreboard(()=>{throw Error('disabled');});b.add('a',entry);assert.equal(b.saved,false);assert.deepEqual(b.read('a'),[entry]);
});
test('malformed cache is survivable',()=>assert.deepEqual(scoreboard(()=>({getItem:()=>'{'})).read('today'),[]));
test('coach is invariant to input order',()=>{const arr=[200,40,-15,15];coach({offsets:arr});assert.deepEqual(arr,[200,40,-15,15]);});
test('coach resists a single late outlier',()=>assert.equal(coach({offsets:[0,-5,2,4,220]}).id,'steady'));
test('without Web Audio, game can continue',()=>{const a=new Synth();a.wake();assert.equal(a.enabled,false);a.chime();a.beat(1000,true);});
