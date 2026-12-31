// checks the HUD's places on real screens: nothing overlaps, nothing leaves the screen, every button is big enough and in reach of its thumb
import fs from 'fs';
const s = fs.readFileSync(new URL('../src/ui/judean.js', import.meta.url), 'utf8'), i = s.indexOf('  const READ ='), j = s.indexOf('  const nodes = {');
const G = new Function(s.slice(i, j) + 'return {LAND,PORT,DESK,THUMB}')(), T = { DESK: G.DESK };
const H = { eagles: 21, hp: 11, st: 11, fo: 11, coins: 16, when: 18, dist: 14, quest: 52, small: 27 }, W = { eagles: 90, coins: 90, when: 176, small: 95, mAct: 150 };
const S = [['iPhone SE port', 375, 667, 0, 0, 20, 0], ['iPhone 13 port', 390, 844, 0, 0, 47, 34], ['Pro Max port', 440, 956, 0, 0, 62, 34], ['iPhone SE land', 667, 375, 0, 0, 0, 0], ['iPhone 13 land', 844, 390, 47, 47, 0, 21], ['Pro Max land', 956, 440, 62, 62, 0, 21], ['Android land', 915, 412, 0, 0, 0, 0], ['Android port', 412, 915, 0, 0, 24, 0], ['small Android port', 360, 640, 0, 0, 24, 0], ['iPad port', 820, 1180, 0, 0, 24, 20], ['iPad land', 1180, 820, 0, 0, 24, 20], ['desk 1440', 1440, 900, 0, 0, 0, 0], ['desk 1280x640', 1280, 640, 0, 0, 0, 0]];
const out = {}; let bad = 0;
S.push(['iPhone in Chrome', 440, 724, 0, 0, 0, 0], ['iPhone in Chrome, sideways', 820, 330, 47, 47, 0, 0]);
for (const side of ['right', 'left']) for (const [n, w, h, il, ir, it, ib] of S) { T.LAND = { ...G.LAND, ...G.THUMB.land[side] }; T.PORT = { ...G.PORT, ...G.THUMB.port[side] };
  const mode = n.startsWith('desk') ? 'DESK' : h > w ? 'PORT' : 'LAND', u = mode === 'PORT' ? Math.min(w / 390, h / 844) : mode === 'DESK' ? Math.min(1.35, Math.min(w / 844, h / 390) * .78) : Math.min(w / 844, h / 390), R = {};
  const all = { ...T[mode] }; if (mode !== 'DESK') { all.mAct = { ...all.act, w: 150, h: Math.max(44 / u, 36) }; all.hint = mode === 'PORT' ? { cx: 1, t: 164, w: 300, h: 44 } : { cx: 1, t: 66, w: 270, h: 44 }; delete all.act; }
  for (const [k, o] of Object.entries(all)) { if (k === 'keys' || k === 'sub' || k === 'zone' && mode === 'DESK') continue; const ww = (o.w ?? W[k] ?? 50) * u, hh = (o.h ?? H[k] ?? (/^m[A-Z]/.test(k) ? o.w + (mode === 'DESK' ? 0 : 12) : 14)) * u;
    const x = o.cx ? w / 2 - ww / 2 : o.l != null ? il + o.l * u : w - ir - o.r * u - ww, y = o.t != null ? it + o.t * u : h - ib - o.b * u - hh + (/^m[A-Z]/.test(k) && k !== 'mAct' && mode !== 'DESK' ? 12 * u : 0); R[k] = [x, y, x + ww, y + hh]; }
  const K = Object.keys(R), E = [];
  for (const a of K) { const r = R[a]; if (r[0] < -1 || r[1] < -1 || r[2] > w + 1 || r[3] > h + 1) E.push(a + ' leaves the screen'); if (/^m[A-Z]/.test(a) && a !== 'mAct' && r[2] - r[0] + 10 * u < 42) E.push(a + ' is only ' + (r[2] - r[0] | 0) + ' px');
    for (const b of K) { if (a >= b) continue; const q = R[b], ox = Math.min(r[2], q[2]) - Math.max(r[0], q[0]), oy = Math.min(r[3], q[3]) - Math.max(r[1], q[1]); const O = all[a], Q = all[b]; if (/^m[A-Z]/.test(a) && a !== 'mAct' && b === 'zone') { /* both are round: at least 12 mockup pixels between their rims */ const rr = O.w * u / 2, R0 = Q.w * u / 2, d = Math.hypot(r[0] + rr - q[0] - R0, r[1] + rr - q[1] - R0) - rr - R0; if (d < 12 * u) E.push(`${a} is ${d | 0} px from the stick`); continue; }
      if (ox > 2 && oy > 2) E.push(`${a}/${b} overlap ${ox | 0}x${oy | 0}`); } }
  bad += E.length; out[n] = { w, h, R }; console.log(E.length ? 'FAIL' : 'PASS', side, n, 'u', u.toFixed(2), 'stick', (R.zone ? R.zone[2] - R.zone[0] | 0 : 0), E.join('; '));
}
fs.writeFileSync(new URL('out/layout.json', import.meta.url), JSON.stringify(out));
if (bad) { console.log(bad + ' layout faults'); process.exit(1); } // so a check that runs this can fail
