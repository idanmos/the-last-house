// The memory peak while loading, on a phone's settings: node peak.js [hash]
// Samples process.memoryUsage() every 5 ms from the start until the loading
// screen is hidden, and reports the highest heapUsed+arrayBuffers and the
// highest rss, each with the loading stage (loadPhase) at that moment.
// A long stretch of script with no pause cannot be sampled inside; the
// timer only runs between tasks. The bench itself is counted, as in heap.js.
// After the peak window it waits for the light volume, so a load deferred
// past the loading screen is still shown to arrive (far city, U[12] fading in).
const t0 = Date.now();
let peakHeap = { v: 0, at: 0, stage: '(before the page)' }, peakRss = { v: 0, at: 0, stage: '(before the page)' }, samples = 0;
const stage = () => { try { const d = globalThis.document, el = d && d.getElementById('load'), ph = d && d.getElementById('loadPhase');
  return (ph ? ph.textContent : '(no page yet)') + (el && el.hidden ? ' [load hidden]' : ''); } catch { return '(no page yet)'; } };
const sample = () => { samples++; const m = process.memoryUsage(), heap = m.heapUsed + m.arrayBuffers, at = Date.now() - t0;
  if (heap > peakHeap.v) peakHeap = { v: heap, at, stage: stage() };
  if (m.rss > peakRss.v) peakRss = { v: m.rss, at, stage: stage() }; };
sample();
const timer = setInterval(sample, 5);
(async () => {
  const B = await require('./bench.js')({ out: process.env.OUT, phone: true, fake: true, hash: process.argv[2] || '' });
  sample(); clearInterval(timer); // the loading screen is hidden: the peak window ends here
  const mb = (v) => (v / 1048576).toFixed(1);
  console.log('PEAK heapUsed+arrayBuffers', mb(peakHeap.v), 'MB at', (peakHeap.at / 1000).toFixed(1) + 's, stage:', peakHeap.stage);
  console.log('PEAK rss', mb(peakRss.v), 'MB at', (peakRss.at / 1000).toFixed(1) + 's, stage:', peakRss.stage);
  console.log('PEAK samples', samples, 'load hidden', B.d.getElementById('load').hidden, 'errors', B.errs.length, B.errs.slice(0, 3).join('|').slice(0, 300));
  const lv = () => window.__lv && window.__lv.far && window.__lv.U[12] > 0;
  await B.go(60000, lv);
  console.log('LIGHT far', !!(window.__lv && window.__lv.far), 'U[12]', window.__lv ? window.__lv.U[12].toFixed(2) : 'no __lv', 'errors', B.errs.length);
  process.exit(B.errs.length || !lv() ? 1 : 0);
})().catch((e) => { clearInterval(timer); console.log(e.stack); process.exit(1); });
