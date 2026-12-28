// Phones: a picture that has reached the graphics chip is packed to a quarter of its size (shared/astc.js, in the worker of baked.js) and put
// back in the same texture, so no other code has to know. Left alone: pictures with holes, small ones, and those drawn again and again.
function squeezer(renderer) {
  const gl = renderer.getContext(), S = window.__squeeze = { on: /[?&]astc=0/.test(location.search) ? false : !!gl.getExtension('WEBGL_compressed_texture_astc'), n: 0, saved: 0 }; if (!S.on) return;
  const P = THREE.Texture.prototype, old = Object.getOwnPropertyDescriptor(P, 'needsUpdate').set, wait = new Map(), mips = [THREE.LinearMipmapLinearFilter, THREE.LinearMipmapNearestFilter]; let busy = false;
  Object.defineProperty(P, 'needsUpdate', { configurable: true, set(v) { old.call(this, v); if (v && !this._packed && !this.isCompressedTexture && !this.isRenderTargetTexture && !this.isData3DTexture && this.type === THREE.UnsignedByteType && this.format === THREE.RGBAFormat) wait.set(this, performance.now()); } });
  const small = (im) => { const c = document.createElement('canvas'); c.width = c.height = 128; c.getContext('2d').drawImage(im, 0, 0, 128, 128); return c; }; // enough for the colours of the far crowd (people/throng.js); the open picture can go
  async function pack(t) {
    const im = t.image, w = im && im.width, h = im && im.height, flat = !im || !im.data, seen = t.version, srgb = t.colorSpace === THREE.SRGBColorSpace; if (!w || w * h < 65536 || w % 4 || h % 4 || !t.generateMipmaps || !mips.includes(t.minFilter) || !flat && !(im.data instanceof Uint8Array)) return;
    const src = flat ? await createImageBitmap(im, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }) : im.data.slice(), r = await window.__baked.kit.unpack('squeeze', { src, w, h, n: im.depth || 1, flip: flat && t.flipY, srgb }, flat ? [src] : [src.buffer]);
    if (!r.out || t.version !== seen || !renderer.properties.get(t).__webglTexture) return;
    t.dispose(); t._packed = t.isCompressedTexture = true; t.isDataTexture = false; if (t.isDataArrayTexture) { t.isDataArrayTexture = false; t.isCompressedArrayTexture = true; } t.format = THREE.RGBA_ASTC_4x4_Format; t.generateMipmaps = false; S.fill(t, r);
    t.source = new THREE.Source(im instanceof HTMLImageElement ? small(im) : { width: w, height: h, depth: im.depth || 1 }); t.needsUpdate = true; renderer.initTexture(t); t.mipmaps = []; S.n++; S.saved += w * h * (im.depth || 1) * 4 / 1048576;
  }
  S.fill = (t, r) => { t.mipmaps = r.lv.map(([width, height, at], l) => ({ width, height, data: r.out.subarray(at, l + 1 < r.lv.length ? r.lv[l + 1][2] : r.out.length) })); };
  setInterval(async () => { if (busy || !window.__baked?.kit) return; busy = true;
    for (const [t, at] of [...wait]) { if (renderer.properties.get(t).__webglTexture) { wait.delete(t); await pack(t).catch((e) => console.warn('squeeze', e)); } else if (performance.now() - at > 3e5) wait.delete(t); } busy = false; }, 200);
}
