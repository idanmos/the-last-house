// What the plants stand on, place by place: node plsites.js bethany,gamla,... [regex to list]. PHONE=1 the phone's amounts
(async () => { const B = await require('./bench.js')({ phone: !!process.env.PHONE }), f = require('./plants.js'), S = window.__regions.sites || JSON.parse(require('fs').readFileSync(__dirname + '/../game/land/sites.json'));
  for (const id of process.argv[2].split(',')) { let x, z, m; if ((m = /^(-?\d+):(-?\d+)$/.exec(id))) [x, z] = [+m[1], +m[2]]; else { const s = (S.sites || S).find((q) => q.id === id) || {}; x = s.gx; z = s.gz; if (x == null) { B.say('no place', id, Object.keys(s)); continue; } }
    const t = Date.now(); p.x = x; p.z = z; p.y = height(x, z, 1e4); await B.go(400); await B.go(45000, () => !window.__arriving); await B.go(1500);
    const r = JSON.parse(f(B, 45, process.argv[3])); process.stdout.write('\n' + id + ' ' + r.at + ' plants ' + r.plants + ' ' + ((Date.now() - t) / 1000 | 0) + 's\n' + r.out.map((q) => '   ' + q[1] + ' ' + q[0]).join('\n') + '\n' + r.bad.map((q) => '      ' + JSON.stringify(q)).join('\n')); }
  process.exit(); })();
