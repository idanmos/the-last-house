// Serves the built game on this computer:   node serve.mjs [port]     then open http://localhost:8080
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = path.join(import.meta.dirname, 'game'), port = +process.argv[2] || 8080;
const types = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json', txt: 'text/plain', webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png', svg: 'image/svg+xml', mp3: 'audio/mpeg', wav: 'audio/wav', ttf: 'font/ttf', woff2: 'font/woff2', wasm: 'application/wasm', hdr: 'application/octet-stream' };
http.createServer((q, r) => {
  const f = path.join(root, path.normalize(decodeURIComponent(q.url.split(/[?#]/)[0])).replace(/^(\.\.[/\\])+/, '')), file = f.endsWith(path.sep) ? path.join(f, 'index.html') : f;
  fs.stat(file, (e, s) => { if (e || !s.isFile() || !file.startsWith(root)) { r.writeHead(404); return r.end('not found'); } r.writeHead(200, { 'Content-Type': types[path.extname(file).slice(1)] || 'application/octet-stream', 'Content-Length': s.size, 'Cache-Control': 'no-cache' }); fs.createReadStream(file).pipe(r); });
}).listen(port, () => console.log('http://localhost:' + port));
