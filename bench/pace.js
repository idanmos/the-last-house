// How the game chooses resolution and detail (src/game/pace.js), on invented devices: node pace.js [file]
// A device: ms of the graphics chip per frame = fixed + pixels * scale^2 + detail * detail level; the screen shows at most 60 a second. SAVED=1: starts from a remembered 30.
const fs = require('fs'), src = fs.readFileSync(process.argv[2] || __dirname + '/../src/game/pace.js', 'utf8');
const D = { 'strong': [4, 6, 3], 'owner, light': [6, 11, 3], 'owner, as reported': [8, 10.5, 4], 'pixels hold it': [4, 22, 2], 'detail holds it': [10, 4, 16], 'middling': [12, 10, 8], 'weak': [20, 14, 10], 'very weak': [30, 20, 12] };
for (const [name, [f, q, d]] of Object.entries(D)) for (const burst of [0, 0.4]) {
  const V = +/V:(\d+)/.exec(src)[1], store = process.env.SAVED ? { 'house.pace': JSON.stringify({ v: V, s: 1.2, aim: 30, d: 0.5 }) } : {}, window = {}, document = { getElementById() {}, createElement: () => ({ getContext: () => null }), querySelector: () => null }, localStorage = { getItem: (k) => store[k] || null, setItem: (k, v) => { store[k] = v; } };
  const P = new Function('window', 'document', 'localStorage', 'portable', 'clamp', 'min', 'max', src + ';return resPace')(window, document, localStorage, true, (v, a, b) => Math.min(b, Math.max(a, v)), Math.min, Math.max);
  let t = 0, seed = 3, n = 0, sum = 0, changes = 0, last = ''; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, ms = () => Math.max(16.7, (f + q * P.scale ** 2 + d * window.__detail) * (1 + (t < 6000 ? burst : 0)) * (0.92 + 0.16 * rnd()));
  while (t < 90000) { const m = ms(); t += m; P.add(m); const k = P.scale.toFixed(2) + window.__detail.toFixed(2); if (t > 45000) { n++; sum += m; if (k !== last) changes++; } last = k; }
  console.log(name.padEnd(20), burst ? 'busy start' : '          ', (1000 * n / sum).toFixed(0).padStart(3) + ' fps, scale ' + P.scale.toFixed(2) + ', detail ' + window.__detail.toFixed(2) + ', aim ' + P.aim + (P.held ? '' : ', NOT held') + (changes > 1 ? ', changes later: ' + (changes - 1) : ''));
}
