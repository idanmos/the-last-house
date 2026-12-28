// Generate a seamless 128x128 micro-pore skin bump texture + woven linen fabric normal/bump texture
function makeProceduralBump(kind) {
  const S = 128, data = new Uint8Array(S * S * 4);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      let v = 128;
      if (kind === 'skin') {
        const h1 = Math.sin(x * 1.7 + Math.cos(y * 1.3) * 2.1) * Math.cos(y * 1.9 - Math.sin(x * 1.1) * 1.7);
        const h2 = Math.sin(x * 3.9 + y * 2.7) * Math.cos(x * 2.3 - y * 4.1);
        v = Math.max(0, Math.min(255, Math.round(128 + h1 * 22 + h2 * 14)));
      } else if (kind === 'linen') {
        const warp = Math.sin(x * Math.PI * 0.5) * 0.5 + 0.5;
        const weft = Math.sin(y * Math.PI * 0.5) * 0.5 + 0.5;
        const checker = ((x >> 1) + (y >> 1)) & 1 ? warp : weft;
        const slub = Math.sin(x * 0.25 + y * 0.11) * 0.18;
        v = Math.max(0, Math.min(255, Math.round(96 + (checker + slub) * 64)));
      } else if (kind === 'hair') {
        const strand = Math.sin(x * 1.85 + Math.sin(y * 0.15) * 2.5) * 0.6 + Math.cos(x * 3.7 - y * 0.08) * 0.4;
        v = Math.max(0, Math.min(255, Math.round(128 + strand * 52)));
      }
      const k = (y * S + x) * 4;
      data[k] = data[k + 1] = data[k + 2] = v;
      data[k + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, S, S, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(kind === 'linen' ? 10 : 6, kind === 'linen' ? 10 : 6);
  tex.needsUpdate = true;
  return tex;
}

// Hand-woven wool/linen: irregular threads, slubs and a little soiling, as a neutral map the tunic colour multiplies.
let clothMapCache = null;
function makeClothMap() {
  if (clothMapCache) return clothMapCache;
  const S = 256, data = new Uint8Array(S * S * 4); let seed = 3; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const rowJ = Array.from({ length: S }, () => r()), colJ = Array.from({ length: S }, () => r());
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const over = ((x >> 1) + (y >> 1)) & 1, thread = over ? 0.5 + 0.5 * Math.sin(x * Math.PI) : 0.5 + 0.5 * Math.sin(y * Math.PI);
    let v = 0.86 + 0.08 * thread + (rowJ[y] - 0.5) * 0.08 + (colJ[x] - 0.5) * 0.06;
    v -= 0.06 * Math.max(0, Math.sin(x * 0.05 + Math.sin(y * 0.03) * 3) * Math.sin(y * 0.04 + 1.3)); // faint wear and soiling
    const k = (y * S + x) * 4, c = Math.max(0, Math.min(255, v * 255)); data[k] = c; data[k + 1] = c * 0.985; data[k + 2] = c * 0.96; data[k + 3] = 255;
  }
  const t = new THREE.DataTexture(data, S, S, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3);
  t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
  return clothMapCache = t;
}
