  // ---- shared/astc.js: packs a picture for the graphics chip of a phone, at a quarter of its size (ASTC, blocks of 4 x 4 pixels, 16 bytes each).
  // Runs in a worker. Every block: one line through its colours, two ends of 8 bits a channel, eight steps between them. Opaque pictures only.
  function astcLevel(px, w, h, out, o) {
    const W = new DataView(out.buffer, out.byteOffset), P = new Float32Array(48), T = new Uint8Array(16), E = new Uint8Array(6);
    for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4, o += 16) {
      let r = 0, g = 0, b = 0; for (let j = 0, k = 0; j < 4; j++) { const Y = Math.min(y + j, h - 1) * w; for (let i = 0; i < 4; i++, k += 3) { const q = (Y + Math.min(x + i, w - 1)) * 4; r += P[k] = px[q]; g += P[k + 1] = px[q + 1]; b += P[k + 2] = px[q + 2]; } }
      r /= 16; g /= 16; b /= 16; let rr = 0, rg = 0, rb = 0, gg = 0, gb = 0, bb = 0;
      for (let k = 0; k < 48; k += 3) { const R = P[k] - r, G = P[k + 1] - g, B = P[k + 2] - b; rr += R * R; rg += R * G; rb += R * B; gg += G * G; gb += G * B; bb += B * B; }
      // the direction in which the colours differ most
      let u = rr >= gg && rr >= bb ? rr : gg >= bb ? rg : rb, v = rr >= gg && rr >= bb ? rg : gg >= bb ? gg : gb, z = rr >= gg && rr >= bb ? rb : gg >= bb ? gb : bb;
      for (let i = 0; i < 4; i++) { const a = rr * u + rg * v + rb * z, c = rg * u + gg * v + gb * z, d = rb * u + gb * v + bb * z, m = Math.max(Math.abs(a), Math.abs(c), Math.abs(d)); if (m < 1e-6) break; u = a / m; v = c / m; z = d / m; }
      const L = Math.hypot(u, v, z); if (L > 1e-6) { u /= L; v /= L; z /= L; } if (u + v + z < 0) { u = -u; v = -v; z = -z; }
      let lo = 1e9, hi = -1e9; for (let k = 0; k < 48; k += 3) { const t = (P[k] - r) * u + (P[k + 1] - g) * v + (P[k + 2] - b) * z; if (t < lo) lo = t; if (t > hi) hi = t; }
      let r0 = r + u * lo, g0 = g + v * lo, b0 = b + z * lo, r1 = r + u * hi, g1 = g + v * hi, b1 = b + z * hi;
      for (let pass = 0; ; pass++) {
        const du = r1 - r0, dv = g1 - g0, dz = b1 - b0, d = du * du + dv * dv + dz * dz, s = d > 1e-6 ? 7 / d : 0; for (let i = 0, k = 0; i < 16; i++, k += 3) { const t = ((P[k] - r0) * du + (P[k + 1] - g0) * dv + (P[k + 2] - b0) * dz) * s + 0.5; T[i] = t < 0 ? 0 : t > 7 ? 7 : t; }
        if (pass || !s) break; // the ends that suit these steps best
        let aa = 0, ab = 0, cc = 0, ar = 0, ag = 0, az = 0, cr = 0, cg = 0, cz = 0; for (let i = 0, k = 0; i < 16; i++, k += 3) { const t = T[i] / 7, q = 1 - t; aa += q * q; ab += q * t; cc += t * t; ar += q * P[k]; ag += q * P[k + 1]; az += q * P[k + 2]; cr += t * P[k]; cg += t * P[k + 1]; cz += t * P[k + 2]; }
        const D = aa * cc - ab * ab; if (D < 1e-4) break; r0 = (ar * cc - cr * ab) / D; g0 = (ag * cc - cg * ab) / D; b0 = (az * cc - cz * ab) / D; r1 = (cr * aa - ar * ab) / D; g1 = (cg * aa - ag * ab) / D; b1 = (cz * aa - az * ab) / D;
      }
      const c8 = (q) => q < 0 ? 0 : q > 255 ? 255 : q + 0.5 | 0; E[0] = c8(r0); E[1] = c8(r1); E[2] = c8(g0); E[3] = c8(g1); E[4] = c8(b0); E[5] = c8(b1);
      if (E[1] + E[3] + E[5] < E[0] + E[2] + E[4]) { for (let i = 0; i < 6; i += 2) { const q = E[i]; E[i] = E[i + 1]; E[i + 1] = q; } for (let i = 0; i < 16; i++) T[i] = 7 - T[i]; }
      // bits 0 to 16: a grid of 4 x 4 steps of 3 bits, one part, two colours; then the colours; the steps come from the far end, backwards
      W.setUint32(o, (0x53 | 8 << 13 | E[0] << 17 | E[1] << 25) >>> 0, true); W.setUint32(o + 4, (E[1] >> 7 | E[2] << 1 | E[3] << 9 | E[4] << 17 | E[5] << 25) >>> 0, true);
      let a = 0, c = 0; for (let i = 0; i < 16; i++) { const t = T[i], q = (t & 1) << 2 | t & 2 | t >> 2, at = 45 - 3 * i; if (at >= 16) { const e = at - 16; a |= q << e; } else if (at > 13) { c |= (q << at) & 65535; a |= q >> 16 - at; } else c |= q << at; }
      W.setUint32(o + 8, (c << 16 | E[5] >> 7) >>> 0, true); W.setUint32(o + 12, a >>> 0, true);
    }
    return o;
  }
  const astcSize = (w, h) => Math.ceil(w / 4) * Math.ceil(h / 4) * 16;
  // px: n pictures of w x h under each other; returns the levels from the full size down to 1 x 1, one after another
  function astc(px, w, h, n, srgb) {
    const lv = []; let all = 0; for (let a = w, b = h; ; a = Math.max(1, a >> 1), b = Math.max(1, b >> 1)) { lv.push([a, b, all]); all += astcSize(a, b) * n; if (a === 1 && b === 1) break; } const out = new Uint8Array(all);
    for (let i = 0; i < n; i++) { let q = px.subarray(i * w * h * 4, (i + 1) * w * h * 4), qw = w, qh = h;
      lv.forEach(([a, b, at], l) => { if (l) { const d = new Uint8Array(a * b * 4); for (let y = 0; y < b; y++) for (let x = 0; x < a; x++) { const x1 = Math.min(qw - 1, 2 * x + 1), y0 = 2 * y * qw, y1 = Math.min(qh - 1, 2 * y + 1) * qw, o = (y * a + x) * 4; for (let c = 0; c < 3; c++) { const A = q[(y0 + 2 * x) * 4 + c], B = q[(y0 + x1) * 4 + c], C = q[(y1 + 2 * x) * 4 + c], D = q[(y1 + x1) * 4 + c]; d[o + c] = srgb ? Math.sqrt((A * A + B * B + C * C + D * D) / 4) + 0.5 : (A + B + C + D + 2) >> 2; } } q = d; qw = a; qh = b; }
        astcLevel(q, a, b, out, at + astcSize(a, b) * i); }); }
    return { out, lv };
  }
