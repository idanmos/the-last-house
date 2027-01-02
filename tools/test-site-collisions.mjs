// Test repeated pedestrian collision queries without creating a WebGL context.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const main=readFileSync(new URL('../src/engine/main.js',import.meta.url),'utf8');
const window={};
let distances=0;
const math=Object.create(Math);
math.hypot=(...v)=>{ distances++; return Math.hypot(...v); };
runInNewContext(main.slice(main.indexOf('  const siteCols ='),main.indexOf('//@include engine/sites/herodium.js')),{window,Math:math});
const cols=Array.from({length:12},(_,i)=>({t:'c',x:i+10,z:0,r:.5}));
const site={x:0,z:0,R:50,cols,floors:[{t:'g',floor:()=>7}]};
window.__siteCols.set('test',site);
assert.equal(window.__siteHit(0,0),false);
assert.equal(window.__siteHit(10,0),true);
cols.push({t:'g',hit:(x,z)=>x===0&&z===0});
for(let i=0;i<4;i++){
  assert.equal(window.__siteHit(0,0),true);
  assert.equal(window.__siteHit(2,0),false);
}
assert.equal(window.__siteFloor(30,40),7);
assert.equal(window.__siteFloor(31,40),null);
distances=0;
for(let i=0;i<10000;i++){
  assert.equal(window.__siteHit(51+i,0),false);
  assert.equal(window.__siteFloor(0,-51-i),null);
}
assert.equal(distances,0);
console.log('PASS repeated grid collisions, radius boundary and 20000 distant checks without hypot');
