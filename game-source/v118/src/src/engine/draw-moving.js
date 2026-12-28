  function updateDynamicMesh(actorsBuf) {
    for (const k in dynBuckets) dynBuckets[k].vCount = 0;
    if (!actorsBuf || !actorsBuf.length) {
      for (const k in dynBuckets) dynBuckets[k].mesh.visible = false;
      return;
    }
    const vCount = Math.floor((actorsBuf.opaque || actorsBuf.length) / 10);
    for (let vi = 0; vi + 2 < vCount; vi += 3) {
      const texId = Math.round(actorsBuf[vi * 10 + 8]);
      if (texId === 12) continue;
      const bk = dynBuckets[dynBucketKey(texId)];
      if (bk.vCount + 3 > bk.capVerts) {
        const newCap = Math.ceil(bk.capVerts * 1.5 / 3) * 3;
        const nb = makeDynGeo(newCap);
        nb.pos.set(bk.pos.subarray(0, bk.vCount * 3));
        nb.norm.set(bk.norm.subarray(0, bk.vCount * 4));
        nb.uv.set(bk.uv.subarray(0, bk.vCount * 2));
        nb.col.set(bk.col.subarray(0, bk.vCount * 4));
        bk.geo.dispose();
        bk.geo = nb.geo; bk.pos = nb.pos; bk.norm = nb.norm; bk.uv = nb.uv; bk.col = nb.col;
        bk.posAttr = nb.posAttr; bk.normAttr = nb.normAttr; bk.uvAttr = nb.uvAttr; bk.colAttr = nb.colAttr;
        bk.capVerts = nb.capVerts;
        bk.mesh.geometry = bk.geo;
      }
      for (let k = 0; k < 3; k++) {
        const o = (vi + k) * 10;
        const o3 = bk.vCount * 3;
        const o2 = bk.vCount * 2;
        bk.pos[o3] = actorsBuf[o];
        bk.pos[o3 + 1] = actorsBuf[o + 1];
        bk.pos[o3 + 2] = actorsBuf[o + 2];
        bk.uv[o2] = actorsBuf[o + 3] || 0;
        bk.uv[o2 + 1] = actorsBuf[o + 4] || 0;
        const r = Math.min(1, actorsBuf[o + 5] / 255);
        const g = Math.min(1, actorsBuf[o + 6] / 255);
        const bl = Math.min(1, actorsBuf[o + 7] / 255);
        const o4 = bk.vCount * 4;
        bk.col[o4] = r * r * 65535;
        bk.col[o4 + 1] = g * g * 65535;
        bk.col[o4 + 2] = bl * bl * 65535;
        const n = actorsBuf[o + 9] | 0;
        bk.norm[o4] = (n >> 16) - 127;
        bk.norm[o4 + 1] = ((n >> 8) & 255) - 127;
        bk.norm[o4 + 2] = (n & 255) - 127;
        bk.vCount++;
      }
    }
    for (const k in dynBuckets) {
      const bk = dynBuckets[k];
      if (bk.vCount < 3) { bk.mesh.visible = false; continue; }
      for (const [a, n] of [[bk.posAttr, 3], [bk.normAttr, 4], [bk.uvAttr, 2], [bk.colAttr, 4]]) { a.clearUpdateRanges(); a.addUpdateRange(0, bk.vCount * n); a.needsUpdate = true; } // send only what is used
      bk.geo.setDrawRange(0, bk.vCount);
      bk.mesh.visible = true;
    }
  }
