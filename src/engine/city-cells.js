function dropArray() { this.array = null; }

// Level slabs more than two metres above the street are roofs: marked in the spare normal byte, and their outlines kept for roofs.js
function markRoofs(p, norm, out) {
  for (let i = 0; i < p.length; i += 9) {
    if (norm[i / 3 * 4 + 1] < 124) continue;
    const x0 = Math.min(p[i], p[i + 3], p[i + 6]), x1 = Math.max(p[i], p[i + 3], p[i + 6]), z0 = Math.min(p[i + 2], p[i + 5], p[i + 8]), z1 = Math.max(p[i + 2], p[i + 5], p[i + 8]), y = p[i + 1], w = x1 - x0, d = z1 - z0;
    if (w < 1.5 || d < 1.5 || w * d > 700 || (Math.abs(x0 + x1 + 114) < 480 && Math.abs(z0 + z1 + 64) < 320) || y < height((x0 + x1) / 2, (z0 + z1) / 2) + 2.2) continue;
    for (let k = 0; k < 3; k++) norm[(i / 3 + k) * 4 + 3] = 127;
    if (Math.min(w, d) > 3) out.set([x0, z0, w, d, y].map((q) => q.toFixed(1)).join(), [x0, z0, x1, z1, y]);
  }
}

// The olives and broad shade trees in and round the city: x, z and height in decimetres (a minus marks a shade tree).
// Their old faceted crowns are left out of the city cells; facades.js plants the same modelled trees as the open land.
const CITY_TREES = window.__cityTrees = [-1987,1919,55,-1763,4434,48,3019,8760,54,-7630,4708,50,2175,2638,49,827,7517,37,1549,7011,56,1463,5348,53,-7983,5656,46,-3795,1930,37,-4419,5887,52,-2910,5556,48,-5288,3822,57,1246,2281,52,-1434,6287,61,-5456,6271,40,-5871,6996,62,1727,8784,41,-3691,4097,48,-8606,7068,36,-9012,6862,47,-5473,7851,35,-8914,6016,41,-7375,7925,36,-2964,8636,56,-787,6791,44,-686,5186,45,-6630,7426,38,-1200,2335,46,646,2633,35,-4529,7783,41,2694,6767,37,1999,3180,44,-3131,3513,45,1120,6319,55,2277,3092,57,-3414,5815,51,-4809,4588,49,1283,6526,34,1740,8211,64,-7073,5956,45,-4130,6730,42,588,3946,62,-7579,8084,51,-3894,4355,36,-6685,6138,39,2199,6853,37,-4934,8468,45,-2556,2572,40,1086,6328,60,-1747,1869,37,-2025,4203,40,-2302,8631,56,607,7241,46,2856,6373,39,2131,6795,57,940,6555,60,979,6333,37,-8997,2323,40,-4481,3022,42,-719,7371,60,-3325,4150,46,2829,4527,50,1953,8042,55,-1041,4304,58,3015,5889,39,805,4040,47,-4590,6608,42,-2267,8225,43,-3741,8149,59,-2532,4566,39,-8031,4301,36,3172,8680,55,-8569,5193,48,1915,3028,34,2824,4734,46,-5391,5764,50,-1746,7449,63,-1505,6204,57,1780,5878,39,-5650,4714,36,-6088,2658,34,489,5622,62,1295,3070,35,2324,6795,37,-5952,5876,62,1984,2439,56,-2603,9007,64,-5304,6768,53,-6851,7203,56,-2647,4894,35,-8854,2479,42,-2457,6645,57,482,6580,37,-6860,5117,60,374,5753,59,-1294,6172,40,-4340,4324,40,-5457,5598,59,-4182,6146,51,-5298,4296,53,-2984,6954,49,-1861,9112,45,-1006,6216,37,1910,3638,55,-1986,7246,56,-987,6051,42,-4263,3972,48,3011,4900,40,-2144,6679,57,1853,1951,45,2107,5392,44,-3576,7569,51,-1344,7823,63,-5061,2867,36,-2370,5032,50,603,5103,63,-8185,4502,58,-4708,4297,59,-483,8392,55,-1357,7474,50,-6634,2733,52,-8344,8374,47,2540,5031,34,2922,2826,47,-5862,5436,43,-339,6106,53,1642,1840,41,1439,8936,51,-7278,4810,49,2418,4870,51,-7792,5556,58,-3290,6853,38,700,4287,42,-3408,2461,46,994,5226,50,-5171,5397,60,-307,6195,35,-658,5389,63,-5760,6600,48,-6154,7095,61,-1929,4246,38,-8098,4454,35,-1583,4634,49,565,4765,59,2821,7989,53,-2801,5274,45,-2257,3486,41,-2856,5064,52,2452,8328,43,249,4453,53,-2923,6490,45,2695,6407,50,426,7893,62,-4821,8952,40,-1051,5825,60,-6818,5570,35,-3165,5697,38,-6856,7378,62,-3785,6092,56,-2840,7760,35,327,7850,47,453,8636,41,-6852,4849,44,1149,7509,54,-4441,8557,46,-1979,2751,37,964,6822,35,-3408,5247,43,-8598,5654,47,535,3051,55,1165,5047,39,-8537,4900,60,-7700,3640,51,1488,6959,52,-4732,2446,51,2734,5219,49,-7757,2856,48,-148,3977,63,-3995,7229,44,-3115,4497,56,-3257,6890,55,-7544,7447,54,-8962,7900,54,-2079,4884,35,-6333,8394,51,-106,4206,49,-1800,1923,38,592,5254,41,-3118,8891,53,-8852,6213,54,-6248,4892,43,-716,5482,55,-4880,4421,40,1313,5050,48,-3146,4362,57,-7695,6486,47,-5219,6636,49,-1893,7585,52,-4103,4252,40,-4019,5986,37,1365,5081,59,-8994,8710,47,-6047,1823,60,1046,5384,39,-5874,8588,54,-6065,6099,62,841,7697,40,-2897,8867,34,-4063,3063,48,-5286,9076,62,-8878,8813,38,-2655,4240,41,-4200,2562,50,-2686,5780,51,-2833,7702,61,-4689,5801,51,397,7102,55,1872,6699,44,-2182,5835,56,2049,5482,37,-1947,5173,59,-4785,4479,54,-675,7191,44,-4642,6921,60,367,7578,44,-5092,8344,35,-1661,4506,53,-8276,5701,60,2574,5128,45,-5608,2449,36,-4784,2071,61,-1019,2231,64,973,4360,60,-2518,5891,42,-8875,5569,50,2351,7200,34,982,2047,57,3130,4825,39,-847,2264,62,-267,4843,57,-361,8551,62,1311,6986,49,1262,4956,55,2851,7487,58,-5241,4256,48,2055,6160,37,-8873,6782,53,-1172,6784,60,-8993,8492,51,-4109,4803,44,960,7100,54,2382,7632,46,-2435,4154,55,-8050,5250,35,-5583,6828,38,-1680,6995,59,-7139,6824,57,890,5200,43,1010,5200,43,1130,5200,43,1250,5200,43,1370,5200,43,1490,5200,43,1610,5200,43,890,5420,43,1010,5420,43,1130,5420,43,1250,5420,43,1370,5420,43,1490,5420,43,1610,5420,43,890,5640,43,1010,5640,43,1130,5640,43,1250,5640,43,1370,5640,43,1490,5640,43,1610,5640,43,1660,4638,40,1720,4643,40,1780,4656,40,1840,4635,40,1900,4653,40,1960,4657,40,2020,4638,40,-3170,5213,40,-3110,5239,40,-3050,5240,40,-2990,5215,40,-2930,5223,40,-2870,5228,40,-2810,5236,40,-5340,6708,40,-5280,6699,40,-5220,6684,40,-5160,6683,40,-5100,6684,40,-5040,6709,40,-4980,6690,40,1010,8421,40,1070,8440,40,1130,8439,40,1190,8439,40,1250,8442,40,1310,8435,40,1370,8426,40,-2470,7847,40,-2410,7840,40,-2350,7862,40,-2290,7840,40,-2230,7854,40,-2170,7863,40,-2110,7846,40,-8870,-80,-90,-5670,-2640,-90,-5030,650,-90,-4710,10,-90,-4390,-9270,-90,-4070,-2550,-90,-3110,-4150,-90,-1510,-7670,-90,-870,-7350,-90,-870,-6070,-90,90,-7670,-90,-3090,-8610,-80,-2310,-8610,-80,-3090,-8410,-80,-2310,-8410,-80,-1370,-8610,-80,-590,-8610,-80,-1370,-8410,-80,-590,-8410,-80,-949,3095,48,504,5955,47,-141,7380,38,-551,5075,44,-342,5301,59,-1013,3066,40,-780,4917,46,-991,3080,38,-490,3965,41,-199,6835,48,117,7350,39,-1782,2625,52,-1939,2539,56,-536,3181,39,184,6531,43,407,5863,42,-1401,4567,46,-1203,4561,37,-1259,4783,58,-1055,4329,58,-1394,4444,49,16,6997,50,56,6621,54,-1242,2718,57,323,6125,57,-1187,4491,59,-685,3896,43,-344,5316,44,-2643,2070,55,-1223,2713,54,-544,5494,51,32,7015,58,284,6001,43,-1960,2279,37,-1224,4253,37,-2127,2159,51,-1049,3019,41,485,6498,46,-1948,2518,56,-553,3997,47,-608,3634,55,-341,5496,45,-1154,4869,38,272,6659,41,-1195,4231,51,-1063,2783,42,-1,6674,56,67,6848,59,-2768,1961,50,-436,3556,38,-1732,2630,44,-1876,2328,57,252,5947,40,-694,4126,58,-550,5389,48,-1115,4362,52,245,5996,40,-298,5526,58,187,6532,47,-2567,1934,49,-621,3790,48,-1087,4709,60,-868,2861,39,-219,6947,48,-706,4108,38,-1146,4204,58,2310,290,-80,2870,240,-90,2710,1100,-70,3110,1120,-100,-4,8300,39,-204,8540,50,-576,8930,50,-343,9170,50,-841,9350,38,-497,9610,44,-385,10840,46,135,11050,41,-79,11230,48,-158,11380,44,-385,11930,53,-578,12080,55,-675,12250,51,-809,12400,47,-518,13240,39,-549,13420,48,-442,13580,38,-225,13820,51,-127,13960,49,408,14530,51,-914,12627,47,-932,12706,47,-952,12866,47,-953,12946,47,-1042,12627,47,-1060,12706,47,-1072,12786,47,-1081,12946,47,-566,12627,47,-584,12706,47,-604,12866,47,-605,12946,47,-438,12627,47,-456,12706,47,-468,12786,47,-477,12946,47];
const treeGrid = (() => { const G = new Map(); for (let i = 0; i < CITY_TREES.length; i += 3) { const x = CITY_TREES[i] / 10, z = CITY_TREES[i + 1] / 10, h = Math.abs(CITY_TREES[i + 2]) / 10, R = h * 0.75;
  for (let a = Math.floor((x - R) / 8); a <= (x + R) / 8; a++) for (let b = Math.floor((z - R) / 8); b <= (z + R) / 8; b++) { const k = a * 4096 + b; if (!G.has(k)) G.set(k, []); G.get(k).push([x, z, h, R * R, null]); } } return G; })();
function ofOldTree(id, x, y, z) { // the middle of a triangle of bark, crown or leaf
  const L = treeGrid.get(Math.floor(x / 8) * 4096 + Math.floor(z / 8)); if (!L) return false;
  for (const t of L) { const d = (t[0] - x) ** 2 + (t[1] - z) ** 2; if (d > t[3]) continue; t[4] ??= height(t[0], t[1]); const up = y - t[4]; if (up < t[2] * 1.5 && up > (id === 28 && d < 4 ? -1 : 0.9)) return true; }
  return false; }
// Parse a street.js static city cell ONCE into compact per-material Float32Array buckets
// The open slopes outside the walls (picture 8, and what was drawn there as a pavement, 1) get the same soil as the land beyond the city's own square (land/wild.js), under the number 108, or a straight line would show on the hills where the two meet.
function hillSoil(all) { const O = window.__outskirts, out = { pos: [], norm: [], uv: [], col: [] }; for (const id of [8, 1]) soilOf(all, id, O, out); if (out.pos.length) all.set(108, out); }
function soilOf(buckets, id, O, hill) {
  const b = buckets.get(id); if (!b) return; const near = { pos: [], norm: [], uv: [], col: [] }, up = new Map(), P = b.pos;
  const normal = (x, y, z) => { const k = x + ',' + z; let n = up.get(k); if (n) return n; const h = (a, c) => O && O.open(a, c) ? O.base(a, c) : height(a, c, y + 1), dx = (h(x + 3, z) - h(x - 3, z)) / 6, dz = (h(x, z + 3) - h(x, z - 3)) / 6, L = Math.hypot(dx, 1, dz); n = Math.abs(dx) < 1.2 && Math.abs(dz) < 1.2 ? [-dx / L, 1 / L, -dz / L] : null; up.set(k, n || 0); return n; };
  const V = (k) => [P[k], P[k + 1], P[k + 2], b.uv[k / 3 * 2], b.uv[k / 3 * 2 + 1], b.norm[k], b.norm[k + 1], b.norm[k + 2], b.col[k], b.col[k + 1], b.col[k + 2]], half = (a, c) => a.map((v, q) => (v + c[q]) / 2);
  const soil = (x, z) => O ? O.soil(id, x, z) : id === 8 && (x > 228 || z > 172);
  function lay(A, B, C, deep) { const x = (A[0] + B[0] + C[0]) / 3, z = (A[2] + B[2] + C[2]) / 3, up = A[6] > 0.5, is = up && soil(x, z);
    if (O && !is && O.open(x, z) && O.edge(x, z) > 4 && !O.houseNear(x, z, 12)) return; // sides of the old loose stones
    if (up && deep && [A, B, C].some((q) => soil(q[0], q[2]) !== is) && Math.max(Math.hypot(A[0] - B[0], A[2] - B[2]), Math.hypot(B[0] - C[0], B[2] - C[2]), Math.hypot(C[0] - A[0], C[2] - A[2])) > 1.2) { // a big flag that lies half inside a wall and half outside it
      const a = half(B, C), c = half(A, B), e = half(C, A); lay(A, c, e, deep - 1); lay(c, B, a, deep - 1); lay(e, a, C, deep - 1); lay(c, a, e, deep - 1); return; }
    const t = is ? hill : near; for (const q of [A, B, C]) { t.pos.push(q[0], q[1], q[2]); t.uv.push(q[3], q[4]); const n = is && normal(q[0], q[1], q[2]); if (n) t.norm.push(...n); else t.norm.push(q[5], q[6], q[7]); if (is) t.col.push(0.285, 0.22, 0.1); else t.col.push(q[8], q[9], q[10]); } }
  for (let i = 0; i < P.length; i += 9) lay(V(i), V(i + 3), V(i + 6), 6);
  if (near.pos.length) buckets.set(id, near); else buckets.delete(id);
}

function parseCellBuckets(cell, packedWorld) {
  const buckets = new Map(), roofs = new Map();
  const v = cell.v;
  const bytes = cell.bytes;
  const step = packedWorld ? 7 : 10;
  const count = cell.count != null ? cell.count : (cell.used ? Math.floor(cell.used / step) : Math.floor((cell.v ? cell.v.length : 0) / step));

  for (let vi = 0; vi + 2 < count; vi += 3) {
    const texId = packedWorld ? bytes[(vi * 7 + 6) * 4] : Math.round(v[vi * 10 + 8]);
    if (texId === 12) continue; // skip old planar shadow decals — Three.js uses real PCFSoftShadowMap!
    if (texId === 8 || texId === 18 || texId === 24 || texId === 28) { const a = vi * step, b = a + step, c = b + step; if (ofOldTree(texId, (v[a] + v[b] + v[c]) / 3, (v[a + 1] + v[b + 1] + v[c + 1]) / 3, (v[a + 2] + v[b + 2] + v[c + 2]) / 3)) continue; }
    if ((texId === 18 || texId === 24 || texId === 25) && (v[vi * step + 2] > 165 || v[vi * step] > 330) && Math.abs(v[vi * step + 2] - 333) > 7) { // the old broad blades on the open slopes: wild.js grows finer grass there (reeds by the stream and coloured flowers stay)
      const o = vi * step, g = texId === 25 || (packedWorld ? bytes[o * 4 + 21] * 1.05 >= bytes[o * 4 + 20] : v[o + 6] * 1.05 >= v[o + 5]); if (g && v[o + 1] - height(v[o], v[o + 2]) < 2.2) continue; }
    if (texId === 8) { // the old painted horizon rings baked into the city packs: real terrain replaces them outside the city
      let out = false; for (let k = 0; k < 3; k++) { const o = (vi + k) * step, x = v[o], z = v[o + 2]; if (x < -937 || x > 325 || z < -980 || z > 1550) { out = true; break; } }
      if (out) continue; }
    let b = buckets.get(texId);
    if (!b) { b = { pos: [], norm: [], uv: [], col: [] }; buckets.set(texId, b); }

    for (let k = 0; k < 3; k++) {
      const idx = vi + k;
      if (packedWorld) {
        const o = idx * 7, bo = o * 4;
        b.pos.push(v[o], v[o + 1], v[o + 2]);
        b.uv.push(v[o + 3], v[o + 4]);
        const r = Math.min(1, (bytes[bo + 20] * 1.3125) / 255);
        const g = Math.min(1, (bytes[bo + 21] * 1.3125) / 255);
        const bl = Math.min(1, (bytes[bo + 22] * 1.3125) / 255);
        b.col.push(r * r, g * g, bl * bl);
        b.norm.push((bytes[bo + 25] - 127) / 126, (bytes[bo + 26] - 127) / 126, (bytes[bo + 27] - 127) / 126);
      } else {
        const o = idx * 10;
        b.pos.push(v[o], v[o + 1], v[o + 2]);
        b.uv.push(v[o + 3], v[o + 4]);
        const r = Math.min(1, v[o + 5] / 255);
        const g = Math.min(1, v[o + 6] / 255);
        const bl = Math.min(1, v[o + 7] / 255);
        b.col.push(r * r, g * g, bl * bl);
        const n = v[o + 9] | 0;
        b.norm.push(((n >> 16) - 127) / 126, (((n >> 8) & 255) - 127) / 126, ((n & 255) - 127) / 126);
      }
    }
    { const N = b.norm, n = N.length - 9; if (Math.abs(N[n]) + Math.abs(N[n + 1]) + Math.abs(N[n + 2]) < 0.05) { // a corner of the face was double, so it was stored with no direction and stood black
      const P = b.pos, q = P.length - 9, e = [0, 1, 2].map((c) => P[q + 3 + c] - P[q + c]), f = [0, 1, 2].map((c) => P[q + 6 + c] - P[q + c]), m = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], L = Math.hypot(...m);
      if (L > 1e-6) { for (let c = 0; c < 9; c++) N[n + c] = m[c % 3] / L; const U = b.uv, u = U.length - 6, c = [0, 3, 6].find((c) => Math.abs(P[q + c]) > 0.1); if (Math.abs(m[1] / L) > 0.68 && c != null) { const f = U[u + c / 3 * 2] / P[q + c]; for (let k = 0; k < 3; k++) U[u + k * 2 + 1] = P[q + k * 3 + 2] * f; } } } } // lying flat, its picture runs along the ground
  }

  if (window.__avenue && (cell.x == null || window.__avenue.touches(cell.x, cell.z, cell.X, cell.Z))) window.__avenue.cut(buckets); // the stepped street replaces this part (avenue.js)
  if (cell.x == null || porticoes().touches(cell.x, cell.z, cell.X, cell.Z)) porticoes().cut(buckets); // and porticoes.js the columns of the Temple Mount
  houses.cut(buckets, cell); // and the town kit's houses its plain blocks (city/houses.js)
  if (window.__outskirts) window.__outskirts.cut(buckets, cell); // what stood outside the walls (land/outskirts.js)
  hillSoil(buckets);
  const typed = new Map();
  for (const [texId, b] of buckets.entries()) {
    const verts = b.pos.length / 3, norm = new Int8Array(verts * 4), col = new Uint8Array(verts * 4); // 4 bytes each instead of 12
    for (let i = 0; i < verts; i++) for (let k = 0; k < 3; k++) { norm[i * 4 + k] = Math.round(b.norm[i * 3 + k] * 127); col[i * 4 + k] = Math.round(b.col[i * 3 + k] * 255); }
    if (texId === 2 || texId === 4 || texId === 10) markRoofs(b.pos, norm, roofs);
    typed.set(texId, { pos: new Float32Array(b.pos), norm, uv: new Float32Array(b.uv), col, verts });
  }
  typed.roofs = [...roofs.values()];
  return typed;
}
