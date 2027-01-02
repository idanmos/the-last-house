// The ground: the one answer to "how high does a foot stand here". What is drawn and can be stood on IS the ground,
// so a pavement, a step, a stone or a threshing floor needs no floor of its own written by hand.
//   __ground.at(x, z, y, base)  the surface a body at height y stands on; base is the bare land there
//   __ground.hit(x, z, y, r)    is something solid there (only for places that say so)
//   __ground.add({ id, covers(x, z), at(x, z, top), hit })  a place answers for itself: the highest surface not above top, or null
//   __ground.skin(id, opts)     a place made of drawn triangles: .add(positions, index) now, .put(shape, matrix) many copies of one thing
(() => {
//@include shared/up.js
  const STEP = 0.54, C = 1.5, BROAD = C * 16, places = new Map(), jobs = [], key = (i, j) => i * 131072 + j;
  // who may answer in a square of 32 m: kept, so that asking costs little however many places there are
  const D = 32, near = new Map(), shapes = new WeakMap(); let fresh = false;
  const about = (x, z) => { if (!fresh) { near.clear(); fresh = true; } const i = Math.floor(x / D), j = Math.floor(z / D), k = key(i, j); let L = near.get(k); if (!L) { if (near.size > 4000) near.clear(); near.set(k, L = [...places.values()].filter((p) => p.x0 === undefined || p.x1 > i * D && p.x0 < i * D + D && p.z1 > j * D && p.z0 < j * D + D)); } return L; };
  const G = window.__ground = { STEP, places, built: 0, // how many places were built so far
    add(p) { if (/^(site|town) /.test(p.id)) G.built++; places.set(p.id, p); fresh = false; return p; },
    remove(id) { const p = places.get(id); if (p) p.gone = true; places.delete(id); fresh = false; },
    skin(id, o) { G.remove(id); return G.add(new Skin(id, o || {})); },
    at(x, z, y, base) { if (y != null && y < base - 999) return base; /* a builder who asks from far below wants the bare floor */ const lim = (y != null && Math.abs(y - base) < 4 ? Math.max(y, base) : base) + STEP; let top = base; // someone told to stand "from above" (y = 10000) stands on the land and its floors
      for (const p of about(x, z)) { if (!p.covers(x, z)) continue; const q = p.at(x, z, lim); if (q == null) continue; if (q > top || p.own && top === base && q > base - 0.5) top = q; } // own: this skin is the land itself, also where it dips
      return top; },
    hit(x, z, y, r) { for (const p of about(x, z)) if (p.hit && p.covers(x, z) && p.hit(x, z, y, r)) return true; return false; },
    up: upward,
    // things drawn many times (a list of InstancedMesh, placed in the world's own axes): call again whenever they were laid out anew
    many(id, list) { let S = null; for (const im of list) { const g = im.geometry, A = im.instanceMatrix.array; if (!im.count) continue; if (!S) S = G.skin(id, { x: Math.round(A[12]), z: Math.round(A[14]) }); let s = shapes.get(g); if (!s) shapes.set(g, s = { P: upward(g.attributes.position.array, g.index && g.index.array, 3, 1e9, 0, true) });
      for (let k = 0; k < im.count; k++) { const m = Array.from(A.subarray(k * 16, k * 16 + 16)); m[12] -= S.x; m[14] -= S.z; S.put(s, m); } } if (!S) G.remove(id); },
    get busy() { return jobs.length > 0; } };
  class Skin {
    constructor(id, { x = 0, z = 0, own = false, keep = null }) { Object.assign(this, { id, x, z, own, keep, cells: new Map(), src: [], wait: new Map(), x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9 }); } // measured from x, z: a chip and a Float32Array both round far from the city
    covers(x, z) { return x > this.x0 && x < this.x1 && z > this.z0 && z < this.z1; }
    grow(a, b, c, d) { if (a + this.x >= this.x0 && b + this.x <= this.x1 && c + this.z >= this.z0 && d + this.z <= this.z1) return; fresh = false; this.x0 = Math.min(this.x0, a + this.x); this.x1 = Math.max(this.x1, b + this.x); this.z0 = Math.min(this.z0, c + this.z); this.z1 = Math.max(this.z1, d + this.z); }
    // P: the corners of triangles, or a mesh with its index; what does not face up is left out. Sorted into squares a little in each frame
    add(P, I = null) { const s = this.src.push({ P, I }) - 1; jobs.push({ skin: this, s, i: 0, n: I ? I.length : P.length / 3 }); return this; }
    sort(s, i) { const { P, I } = this.src[s], a = (I ? I[i] : i) * 3, b = (I ? I[i + 1] : i + 1) * 3, c = (I ? I[i + 2] : i + 2) * 3; if (!flat(P, a, b, c)) return;
      const x0 = Math.min(P[a], P[b], P[c]), x1 = Math.max(P[a], P[b], P[c]), z0 = Math.min(P[a + 2], P[b + 2], P[c + 2]), z1 = Math.max(P[a + 2], P[b + 2], P[c + 2]); if (this.keep && !this.keep((x0 + x1) / 2 + this.x, (z0 + z1) / 2 + this.z, Math.min(P[a + 1], P[b + 1], P[c + 1]))) return;
      this.grow(x0, x1, z0, z1);
      // A large plaza can occupy tens of thousands of small squares. Index
      // its triangles separately, retaining the exact same surface test.
      const wide = (x1 - x0) * (z1 - z0) >= BROAD * BROAD;
      const size = wide ? BROAD : C;
      const cells = wide ? (this.broad ||= new Map()) : this.cells;
      for (let u = Math.floor(x0 / size); u <= Math.floor(x1 / size); u++) {
        for (let v = Math.floor(z0 / size); v <= Math.floor(z1 / size); v++) {
          const k = key(u, v);
          let L = cells.get(k);
          if (!L) cells.set(k, L = []);
          // Most street cells have a single source. Store just the offset
          // for source zero. A negative source marker introduces a pair.
          if (s === 0) L.push(i);
          else { L.push(-s, i); L.markers = (L.markers || 0) + 1; }
        }
      }
    }
    // one more copy of a thing. shape: { P } from up(); m: its matrix, measured from x, z. Worked out only when somebody comes near it
    put(shape, m) { if (!shape.P.length) return; if (shape.r === undefined) { let r = 0; for (let i = 0; i < shape.P.length; i += 3) r = Math.max(r, Math.hypot(shape.P[i], shape.P[i + 1], shape.P[i + 2])); shape.r = r; }
      const r = shape.r * Math.max(Math.hypot(m[0], m[1], m[2]), Math.hypot(m[4], m[5], m[6]), Math.hypot(m[8], m[9], m[10])), q = { shape, m }; this.grow(m[12] - r, m[12] + r, m[14] - r, m[14] + r); if (this.keep && !this.keep(m[12] + this.x, m[14] + this.z, m[13])) return;
      for (let u = Math.floor((m[12] - r) / C); u <= Math.floor((m[12] + r) / C); u++) for (let v = Math.floor((m[14] - r) / C); v <= Math.floor((m[14] + r) / C); v++) { const k = key(u, v), L = this.wait.get(k); L ? L.push(q) : this.wait.set(k, [q]); } }
    bake(q) { q.done = true; const A = q.shape.P, m = q.m, P = new Float32Array(A.length), s = this.src.push({ P, I: null }) - 1, keep = this.keep; for (let i = 0; i < A.length; i += 3) for (let k = 0; k < 3; k++) P[i + k] = m[k] * A[i] + m[4 + k] * A[i + 1] + m[8 + k] * A[i + 2] + m[12 + k]; this.keep = null; for (let i = 0; i < P.length / 3; i += 3) this.sort(s, i); this.keep = keep; }
    at(X, Z, lim) { const x = X - this.x, z = Z - this.z, k = key(Math.floor(x / C), Math.floor(z / C)), w = this.wait.get(k); if (w) { this.wait.delete(k); for (const q of w) if (!q.done) this.bake(q); }
      const top = this.surface(this.cells.get(k), x, z, lim, null);
      if (!this.broad) return top;
      const large = this.broad.get(key(Math.floor(x / BROAD), Math.floor(z / BROAD)));
      return this.surface(large, x, z, lim, top);
    }
    surface(L, x, z, lim, top) {
      if (!L) return top;
      let F = L.F;
      if (!F || L.n !== L.length) {
        L.n = L.length;
        F = L.F = new Float32Array((L.n - (L.markers || 0)) * 9);
        for (let i = 0, j = 0; i < L.n;) {
          const token = L[i++], source = token < 0 ? -token : 0;
          const { P, I } = this.src[source], offset = token < 0 ? L[i++] : token;
          for (let k = offset; k < offset + 3; k++) {
            const at = (I ? I[k] : k) * 3;
            F[j++] = P[at]; F[j++] = P[at + 1]; F[j++] = P[at + 2];
          }
        }
      }
      for (let i = 0; i < F.length; i += 9) { const ax = F[i] - x, az = F[i + 2] - z, bx = F[i + 3] - x, bz = F[i + 5] - z, cx = F[i + 6] - x, cz = F[i + 8] - z, u = bx * cz - bz * cx, v = cx * az - cz * ax, w = ax * bz - az * bx; if ((u < 0 || v < 0 || w < 0) && (u > 0 || v > 0 || w > 0)) continue; const t = u + v + w; if (!t) continue; const y = (u * F[i + 1] + v * F[i + 4] + w * F[i + 7]) / t; if (y <= lim && (top === null || y > top)) top = y; }
      return top; }
  }
  function work(ms) { const end = performance.now() + ms; while (jobs.length) { const j = jobs[0]; if (j.skin.gone || j.i >= j.n) { jobs.shift(); continue; } for (let k = 0; k < 64 && j.i < j.n; k++, j.i += 3) j.skin.sort(j.s, j.i); if (performance.now() > end) return; } }
  (window.__frameFX ||= []).push(() => { if (jobs.length) work(window.__arriving ? 40 : 1.5); });
  (window.__areaBusy ||= []).push(() => { if (jobs.length) return 'the ground underfoot'; });
})();
