import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync('src/ui/access.js','utf8');
const report=new Function('performance',src.slice(src.indexOf('function frameHistogram()'),src.indexOf('const even ='))+
  'return {playGaps,turnGaps,timingReport}')({getEntriesByName:()=>[{startTime:2534.6}]});
assert.match(report.timingReport(),/playable 2535 ms/);
assert.match(report.timingReport(),/no samples/);
for(let n=1;n<=100;n++)report.playGaps.add(n);
for(const ms of [0,500,Infinity,NaN,-1])report.playGaps.add(ms);
report.turnGaps.add(16.67);
assert.match(report.timingReport(),/50\/95\/99 \(100 frames\)/);
assert.match(report.timingReport(),/17\/17\/17 \(1 frames\)/);
console.log('PASS startup mark, frame gap percentiles, turn samples and excluded pauses');
