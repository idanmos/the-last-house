//@include shared/pack-bytes.js
  // ---- shared/unpack.js: opens the packed pictures and pieces of stone. Runs in a page and in a worker, so it must not touch window or document.
  async function inflate(t) {
    const a = packBytes(t);
    return new Uint8Array(await new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
  }
  const img = (b64) => createImageBitmap(new Blob([packBytes(b64)]), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
  // whole numbers kept as differences, their four bytes in four rows
  function indices(z, o, n) { const I = new Uint32Array(n); let p = 0; for (let i = 0; i < n; i++) { p = (p + (z[o + i] | z[o + n + i] << 8 | z[o + 2 * n + i] << 16 | z[o + 3 * n + i] << 24)) | 0; I[i] = p; } return I; }
  const AT = [...'aaaaaaaabbbbccccaaaaccccbbbb'].map((q, k, all) => ['abc'.indexOf(q), all.slice(0, k).filter((w) => w === q).length]); // which of the three buffers each of the 28 bytes goes to
  // a piece of n corners and ni indices: a = place, layer, picture; b = directions; c = tint and sun (tracedGeometry in shared/traced-light.js)
  // Read delta-coded byte planes straight into the final geometry. Holding a
  // second expanded copy of each piece is costly when workers finish together.
  async function unpackPiece(text, n, ni) {
    const b = [new Uint8Array(n * 12), new Uint8Array(n * 8), new Uint8Array(n * 8)];
    const I = new Uint32Array(ni);
    const reader = new Blob([packBytes(text)]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
    let plane = n ? 0 : 28, row = 0, delta = 0;
    try {
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        for (let j = 0; j < value.length;) {
          const vertices = plane < 28, count = vertices ? n : ni;
          if (plane >= 32 || !count) throw Error('Oversized geometry piece');
          const end = Math.min(value.length, j + count - row);
          if (vertices) {
            const [which, channel] = AT[plane], out = b[which], stride = which ? 8 : 12;
            for (; j < end; j++, row++) {
              delta = (delta + value[j]) & 255;
              out[row * stride + channel] = delta;
            }
          } else {
            const shift = (plane - 28) * 8;
            for (; j < end; j++, row++) I[row] |= value[j] << shift;
          }
          if (row === count) { plane++; row = delta = 0; }
        }
      }
    } catch (error) {
      await reader.cancel().catch(() => {});
      throw error;
    } finally { reader.releaseLock(); }
    if (plane !== (ni ? 32 : 28)) throw Error('Incomplete geometry piece');
    for (let j = 1; j < ni; j++) I[j] += I[j - 1];
    return { a: b[0], b: b[1], c: b[2], I };
  }
