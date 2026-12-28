f='gnew/wild.js';s=open(f).read()
a="    const km = p.head.kitm, walls ="
assert s.count(a)==1
s=s.replace(a,'''    // the scans are open underneath: close every stone with a face from its torn rim to the middle of the hole
    const capped = (G) => {
      const P = G.attributes.position, I = G.index.array, n = P.count, ids = new Map(), w = new Int32Array(n), up = [], root = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
      for (let i = 0; i < n; i++) { const k = [P.getX(i), P.getY(i), P.getZ(i)].map((v) => Math.round(v * 500)).join(); if (!ids.has(k)) { ids.set(k, i); up[i] = i; } w[i] = ids.get(k); }
      const E = new Map(), key = (a, b) => a < b ? a * n + b : b * n + a;
      for (let i = 0; i < I.length; i += 3) for (let j = 0; j < 3; j++) { const a = I[i + j], b = I[i + (j + 1) % 3]; if (w[a] === w[b]) continue; const k = key(w[a], w[b]); E.set(k, E.has(k) ? null : [a, b]); }
      const rim = [...E.values()].filter(Boolean); for (const [a, b] of rim) up[root(w[a])] = root(w[b]);
      const loops = new Map(); for (const e of rim) { const r = root(w[e[0]]); if (!loops.has(r)) loops.set(r, []); loops.get(r).push(e); }
      const at = (A, i) => Array.from({ length: A.itemSize }, (_, j) => A.getComponent(i, j)), out = { position: [], normal: [], uv: [], aL: [] }, idx = [];
      for (const L of loops.values()) { if (L.length < 3) continue; const c = [0, 0, 0]; for (const [a] of L) at(P, a).forEach((v, j) => { c[j] += v / L.length; });
        const u = at(G.attributes.uv, L[0][0]);
        for (const [a, b] of L) { const A = at(P, a), B = at(P, b), x = B.map((v, j) => v - A[j]), y = c.map((v, j) => v - A[j]), m = [y[1] * x[2] - y[2] * x[1], y[2] * x[0] - y[0] * x[2], y[0] * x[1] - y[1] * x[0]], d = Math.hypot(...m) || 1; // its winding continues that of the stone
          for (const [q, e] of [[B, b], [A, a], [c, a]]) { idx.push(n + out.position.length / 3); out.position.push(...q); out.normal.push(...m.map((v) => v / d), 0); out.uv.push(u[0] + (q[0] + q[2]) * 0.03, u[1] + (q[1] - q[2]) * 0.03); out.aL.push(...at(G.attributes.aL, e)); } } }
      for (const k in out) { const A = G.attributes[k], z = A.itemSize, v = new Float32Array(n * z + out[k].length); for (let i = 0; i < n; i++) for (let j = 0; j < z; j++) v[i * z + j] = A.getComponent(i, j); v.set(out[k], n * z); G.setAttribute(k, new THREE.BufferAttribute(v, z)); }
      G.setIndex([...I, ...idx]); return G; };
'''+a)
s=s.replace("packed(made('kit')(w.lod[l]), w.h)","packed(l < 2 ? capped(made('kit')(w.lod[l])) : made('kit')(w.lod[l]), w.h)")
open(f,'w').write(s)
