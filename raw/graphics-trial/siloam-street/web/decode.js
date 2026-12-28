// Unpacks street pieces and people away from the main thread, so loading never stalls the picture.
(() => {
  async function inflate(url, t) {
    if (!t) { const r = await fetch(url); if (!r.ok) throw Error(url + ' ' + r.status); t = await r.text(); } let a;
    if (Uint8Array.fromBase64) a = Uint8Array.fromBase64(t); else { const s = atob(t); a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); }
    return new Uint8Array(await new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
  }
  function indices(z, o, n) { const I = new Uint32Array(n); let p = 0; for (let i = 0; i < n; i++) { p = (p + (z[o + i] | z[o + n + i] << 8 | z[o + 2 * n + i] << 16 | z[o + 3 * n + i] << 24)) | 0; I[i] = p; } return I; }
  const jobs = {
    async piece({ url, text, n, ni }) { const z = await inflate(url, text), b = new Uint8Array(n * 28); for (let k = 0; k < 28; k++) { let p = 0; for (let i = 0, o = k * n; i < n; i++) { p = (p + z[o + i]) & 255; b[i * 28 + k] = p; } } return { b, I: indices(z, n * 28, ni) }; },
    async person({ url, nv, nf, idx, W }) {
      const z = await inflate(url), N = nv * nf, H = Math.ceil(N / W), P = new Int16Array(W * H * 4);
      for (let a = 0; a < 4; a++) { const lo = a * 2 * N, hi = lo + N; for (let f = 0; f < nf; f++) for (let i = 0; i < nv; i++) { const q = f * nv + i, d = (z[lo + q] | z[hi + q] << 8) << 16 >> 16; P[q * 4 + a] = d + (f ? P[(q - nv) * 4 + a] : i ? P[(q - 1) * 4 + a] : 0); } }
      let o = N * 8; const A = z.slice(o, o += nv * 4), U = z.slice(o, o += nv * 4), I = idx.map(n => { const q = indices(z, o, n); o += n * 4; return q; }); return { P, A, U, I, H };
    },
    async raw({ url }) { return { z: await inflate(url) }; }
  };
  if (typeof document === 'undefined') self.onmessage = async e => { const { id, job, a } = e.data; try { const r = await jobs[job](a), t = []; for (const v of Object.values(r)) (Array.isArray(v) ? v : [v]).forEach(q => q?.buffer && !t.includes(q.buffer) && t.push(q.buffer)); self.postMessage({ id, r }, t); } catch (x) { self.postMessage({ id, err: String(x) }); } };
  else {
    let W = [], n = 0, dead = false; const wait = new Map();
    const fail = () => { if (dead) return; dead = true; for (const q of wait.values()) jobs[q.job](q.a).then(q.ok, q.no); wait.clear(); };
    try { for (let i = 0; i < 2; i++) { const w = new Worker('decode.js'); w.onerror = fail; w.onmessage = e => { const q = wait.get(e.data.id); if (!q) return; wait.delete(e.data.id); e.data.err ? jobs[q.job](q.a).then(q.ok, q.no) : q.ok(e.data.r); }; W.push(w); } } catch { dead = true; }
    window.decode = (job, a) => { a = { ...a, url: new URL(a.url, document.baseURI).href }; return dead ? jobs[job](a) : new Promise((ok, no) => { const id = ++n; wait.set(id, { ok, no, job, a }); W[id % W.length].postMessage({ id, job, a }); }); };
  }
})();
