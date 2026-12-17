import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readdirSync, readFileSync} from 'node:fs';
const dir=new URL('../play/',import.meta.url);
const files=readdirSync(dir), read=f=>readFileSync(new URL(f,dir),'utf8');
const html=read('index.html'), app=read('app.mjs'), sw=read('sw.js');
test('English document with device viewport',()=>{assert.match(html,/lang="en"/);assert.match(html,/width=device-width/);});
test('screen reader instructions and announcements',()=>{assert.match(html,/aria-describedby="guide"/);assert.match(html,/aria-live="polite"/);});
test('native buttons carry accessible labels',()=>{assert.match(app,/createElement\('button'\)/);assert.match(app,/aria-label/);});
test('keyboard focus ring remains visible',()=>assert.match(read('style.css'),/focus-visible/));
test('OS reduced motion honored',()=>assert.match(app,/prefers-reduced-motion: reduce/));
test('visibility loss pauses the run',()=>assert.match(app,/document.hidden&&state.screen==='play'/));
test('native pointer input present',()=>assert.match(app,/onpointerdown/));
test('service worker uses its own browser update path',()=>{
  assert.ok(app.includes("register('./sw.js')"));
  assert.ok(!sw.includes("'./sw.js'"));
});
test('offline manifest covers every page asset',()=>files.filter(f=>f!=='sw.js').forEach(f=>assert.ok(sw.includes("'./"+f+"'"),f)));
test('all import paths resolve locally',()=>{
  for(const f of files.filter(f=>f.endsWith('.mjs'))) for(const m of read(f).matchAll(/from ['"](.+?)['"]/g)){
    assert.ok(m[1].startsWith('./'));assert.ok(files.includes(m[1].slice(2)));
  }
});
test('no external runtime requests',()=>files.filter(f=>!f.endsWith('.svg')).forEach(f=>assert.doesNotMatch(read(f),/https?:\/\/|sendBeacon|XMLHttpRequest/)));
test('top level page only loads local assets',()=>{for(const m of html.matchAll(/(?:href|src)="\.\/(.+?)"/g))assert.ok(files.includes(m[1]));});
test('static booth build under 120 KiB',()=>assert.ok(files.reduce((sum,n)=>sum+Buffer.byteLength(read(n)),0)<120*1024));
