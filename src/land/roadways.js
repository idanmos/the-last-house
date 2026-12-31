// roadways.js: the great roads were laid over the bare land. Where a town, a farm or a tree now stands on one, the road is led round it (shared/way.js),
// so that the painted road, the travellers and the caravans all go the same clear way. r.game0 keeps the line as it was measured.
(() => { 'use strict';
const SEE = 900, W = window.__way, R = window.__roadways = { clear: false, cut: [], ms: 0 }; let job = null, done = '', at = [1e9, 1e9], next = 0, held = 0; // held: since when it waits for a place that is still being built
const inCity = (x, z) => x < 335 && x > -945 && z < 1555 && z > -985;
function waiting(x, z) { // a place nearby that is still being built
  const G = window.__regions, B = window.__builtSites, S = window.__landSites; if (!G || !G.sites || !S || !B) return true;
  for (const s of S) { const X = 6 + (s.lat - 31.7781) * 111000, Z = 25 + (s.lon - 35.2354) * 94370; if (Math.hypot(X - x, Z - z) > SEE + 600) continue; const own = window['__' + s.id]; if (own && own.stop && !own.ready && !own.failed) return true;
    if (B.has(s.id) || B.has('x' + s.id) || s.lost || s.in_city || window.__siteActive && !window.__siteActive(s) || G.heightAt(X, Z) == null) continue; return true; }
  if (window.__baked && __baked.sites) for (const s of __baked.sites.values()) if (!s.on && !s.failed && Math.hypot(s.gx - x, s.gz - z) < (s.reach || 0)) return true;
  if (window.__townKit) for (const P of __townKit.places.values()) if (!P.on && P.list[0] && Math.hypot(P.list[0].x - x, P.list[0].z - z) < SEE + 600) return true; return false; }
function* mend(x, z) { let changed = false; R.cut = [];
  for (const r of __regions.sites.roads) { const G = r.game0 ||= r.game, mine = (q) => q && Math.abs(q[0] - x) < SEE && Math.abs(q[2] - z) < SEE && !inCity(q[0], q[2]), out = []; let any = false;
    if (!(yield* blocked(r.game, mine))) continue;
    for (let i = 0; i < G.length;) { if (!mine(G[i])) { out.push(G[i++]); continue; } let j = i; while (j < G.length && mine(G[j])) j++; const P = G.slice(i, j).map((q) => [q[0], q[2]]), m = yield* W.mend(P, 1.3, { radii: [1.3, 0.8, 0.45] }); if (m.same) for (let k = i; k < j; k++) out.push(G[k]); else { any = true; for (const c of m.cut) R.cut.push([r.id, ...P[0], ...c]); { const e = j >= G.length && m.p.findIndex((q) => q.jump); if (e > 0 && m.p.length - e < 9) m.p.length = e; } /* an end that lies closed in is left off */ for (const [a, b] of m.p) out.push([a, height(a, b, 1e4), b]); } i = j; }
    const now = any ? out : G; if (now.length !== r.game.length || now.some((q, i) => Math.abs(q[0] - r.game[i][0]) + Math.abs(q[2] - r.game[i][2]) > 0.1)) { r.game = now; changed = true; } }
  R.runs = (R.runs || 0) + 1; for (const n of window.__throng ? __throng.agents : []) if (n.rd && !__regions.sites.roads.some((r) => r.game === n.rd)) { n.rd = null; n.lead = null; n.go = 0; } // they go on as people of the place
  if (changed && window.__country && __country.reroad) __country.reroad(); R.clear = true; }
function* blocked(G, mine) { for (let i = 0; i + 1 < G.length; i++) { if (!mine(G[i])) continue; const a = G[i], b = G[i + 1], n = Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2])); for (let k = 0; k < n; k++) { const u = a[0] + (b[0] - a[0]) * k / n, v = a[2] + (b[2] - a[2]) * k / n, h = height(u, v, 1e4); if (h == null || W.still(u, v, h, 0.8)) return true; } if (i % 4 === 3) yield; } return false; }
const mark = () => [...window.__siteCols.keys()].sort().join() + W.version;
function tick(x, z, ms) { if (job) { const t = performance.now(); let r; do r = job.next(); while (!r.done && performance.now() - t < ms); R.ms += performance.now() - t; if (r.done) job = null; return !r.done; }
  if (Math.abs(x) < 3000 && inCity(x, z) && !R.clear && !window.__landSites) return false; const far = Math.hypot(x - at[0], z - at[1]); if (far > SEE * 2) R.clear = false; if (waiting(x, z) && (held ||= performance.now()) > performance.now() - 40000) return true; held = 0; const m = mark(); if (m === done && far < SEE / 3) return false; done = m; at = [x, z]; job = mend(x, z); R.until = window.__arriving && !R.clear ? performance.now() + 5000 : 0; return true; }
(window.__areaBusy ||= []).push((x, z, peek) => window.__regions && window.__siteCols && !inCity(x, z) && (peek ? !!job : tick(x, z, 400)) && job && performance.now() < R.until ? 'roads' : undefined); // the curtain waits for it five seconds at most, by the clock; the rest is done in play; peek must not do 400 ms of it
(window.__frameFX ||= []).push((t, cam, pl) => { if (window.__arriving || !window.__siteCols || !window.__regions) return; if (job) tick(pl.x, pl.z, 2.5); else if (t > next || t < next - 5) { next = t + 1; tick(pl.x, pl.z, 2.5); } });
})();
