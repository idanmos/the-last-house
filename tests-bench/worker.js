const { parentPort, workerData: D } = require('worker_threads'), fs = require('fs'), path = require('path'), vm = require('vm'), g = globalThis;
const find = (u) => { let p = String(u).replace(/^https?:\/\/[^/]+\//, '').replace(/^\.?\//, '').split(/[?#]/)[0]; const m = /_blob\/([0-9a-f]+)/.exec(p); if (m) p = D.store[m[1]]; for (const d of [D.out, D.live, D.town, D.town + '-stand']) { const f = path.join(d, p); if (fs.existsSync(f)) return f; } return null; };
g.self = g; g.location = new URL(D.href); g.postMessage = (m, t) => parentPort.postMessage(m, Array.isArray(t) ? t : t && t.transfer); g.importScripts = (...a) => { for (const u of a) vm.runInThisContext(fs.readFileSync(find(u), 'utf8'), { filename: u }); };
g.fetch = async (u) => { const f = find(u && u.url || u); return f ? new Response(await fs.promises.readFile(f)) : new Response(null, { status: 404 }); };
const L = []; g.addEventListener = (t, f) => { if (t === 'message') L.push(f); }; parentPort.on('message', (data) => { if (g.onmessage) g.onmessage({ data }); for (const f of L) f({ data }); });
vm.runInThisContext(D.code || fs.readFileSync(D.file, 'utf8'), { filename: D.file || 'blob' });
