// From bench/: node shiloah.js /tmp/shiloah
// Same camera at night and in daylight. People and weather can vary.
const assert = require('node:assert/strict');
const path = require('node:path');
const prefix = process.argv[2] || path.join(require('node:os').tmpdir(), 'shiloah');
(async () => {
  const B = await require('./bench.js')({
    phone:true, W:640, H:360, hash:'', search:'?notitle=1', wait:600000
  });
  assert.equal(B.d.getElementById('load').hidden, true, 'loading timed out');
  assert.deepEqual(B.errs, []);
  assert.ok(window.__avenue?.on, 'street missing');
  await B.go(90000, () => window.__lv?.U[12] > 0);
  assert.ok(window.__lv?.U[12] > 0, 'city lighting did not activate');
  assert.ok(Math.hypot(p.x + 876, p.z + 164.5) < 1, 'expected to start by the pool');
  const views = [['night', 21*60], ['morning', 9*60], ['pool', 9*60]];
  for (const [name, minute] of views) {
    if (name === 'pool') { yaw = -Math.PI / 2; pitch = -.33; }
    B.blind(true);
    chooseTime(minute);
    await B.go(4500);
    B.blind(false);
    for (let i=0; i<3; i++) await B.frame();
    const file = prefix + '-' + name + '.jpg';
    const pixels = B.shot(file);
    assert.deepEqual(B.errs, []);
    assert.ok(pixels.some((v,i) => i%4!==3 && v!==pixels[i%4]), 'blank picture');
    console.log('PASS', file, p.x, p.y, p.z, yaw);
  }
  process.exit(0);
})().catch(error => { console.error(error); process.exit(1); });
