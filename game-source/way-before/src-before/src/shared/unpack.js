  // ---- shared/unpack.js: opens the packed pictures and pieces of stone. Runs in a page and in a worker, so it must not touch window or document.
  async function inflate(t) {
    let a; if (Uint8Array.fromBase64) a = Uint8Array.fromBase64(t); else { const s = atob(t); a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); }
    return new Uint8Array(await new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
  }
  const img = (b64) => createImageBitmap(new Blob([Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))]), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
  // whole numbers kept as differences, their four bytes in four rows
  function indices(z, o, n) { const I = new Uint32Array(n); let p = 0; for (let i = 0; i < n; i++) { p = (p + (z[o + i] | z[o + n + i] << 8 | z[o + 2 * n + i] << 16 | z[o + 3 * n + i] << 24)) | 0; I[i] = p; } return I; }
  const AT = [...'aaaaaaaabbbbccccaaaaccccbbbb'].map((q, k, all) => ['abc'.indexOf(q), all.slice(0, k).filter((w) => w === q).length]); // which of the three buffers each of the 28 bytes goes to
  // a piece of n corners and ni indices: a = place, layer, picture; b = directions; c = tint and sun (tracedGeometry in shared/traced-light.js)
  function unpackPiece(z, n, ni) {
    const b = [new Uint8Array(n * 12), new Uint8Array(n * 8), new Uint8Array(n * 8)];
    for (let k = 0; k < 28; k++) { const [w, c] = AT[k], B = b[w], S = w ? 8 : 12; let p = 0; for (let i = 0, o = k * n; i < n; i++) { p = (p + z[o + i]) & 255; B[i * S + c] = p; } }
    return { a: b[0], b: b[1], c: b[2], I: indices(z, n * 28, ni) };
  }
