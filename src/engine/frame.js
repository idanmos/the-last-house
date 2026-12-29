  const shBase = new THREE.Vector3(1e9, 0, 0), _sx = new THREE.Vector3(), _sy = new THREE.Vector3(), _sz = new THREE.Vector3(), _sv = new THREE.Vector3(); let lastPost = null, roomMix = 0;
  function renderFrame(cam, parts, actorsBuf, t, frameState) { if (window.__making) return; // behind the curtain the shaders are made first, no frame is drawn between them
    // 1. Resize renderer cleanly to canvas dimensions
    // street.js sets canvas.width/height from its pixel budget; render at exactly that size
    const w = canvas.width || window.innerWidth;
    const h = canvas.height || window.innerHeight;
    if (w !== lastW || h !== lastH) {
      renderer.setSize(w, h, false);
      lastW = w; lastH = h;
    }

    // 2. Sync Three.js PerspectiveCamera to street.js camera
    camera.fov = 2 * Math.atan(cam.fh) * (180 / Math.PI);
    camera.aspect = cam.fw / cam.fh;
    camera.updateProjectionMatrix();
    camera.position.set(cam.x, cam.y, cam.z);
    camera.lookAt(cam.x + cam.si * cam.cp, cam.y + cam.sp, cam.z - cam.co * cam.cp);

    // 3. Sync Sky, Fog, Sun, and Hemisphere Lighting
    const { light, player, showHero, visibleCrowd, onMount, npcDress, ivory, persona } = frameState;
    skyDome.position.copy(camera.position);
    skyDome.material.uniforms.uTime.value = t;
    const sx = light.sun[0], sy = Math.max(0.06, light.sun[1]), sz = light.sun[2];
    skyDome.material.uniforms.uSunDir.value.set(sx, sy, sz);
    // with the sun well up the air is blue and clear; the warm haze belongs to the hours round sunrise and sunset
    const high = THREE.MathUtils.smoothstep(light.sun[1], 0.12, 0.55) * (1 - 0.7 * (window.__raining || 0)), hz = (k, v) => Math.min(1, light.haze[k] / 255) * (1 - 0.8 * high) + v * 0.8 * high;
    const hr = hz(0, 0.66), hg = hz(1, 0.77), hb = hz(2, 0.88);
    fog.color.setRGB(hr, hg, hb); const mist = window.__mist || 0; if (mist) { const m = (hr + hg + hb) / 3 * 0.85; fog.color.lerp(_mistCol.setRGB(m * 0.97, m, m * 1.03), Math.min(1, mist * 12)); } // a mist is grey, whatever the hour
    // Thin the haze out in the open country, so the hills of Judea read for kilometres
    const outX = Math.max(-937 - player.x, 0, player.x - 325), outZ = Math.max(-980 - player.z, 0, player.z - 1550);
    const open = Math.min(1, Math.hypot(outX, outZ) / 500);
    fog.density = 0.0011 + (0.00028 - 0.0011) * open + mist; // clear enough to see the Temple from the Mount of Olives
    if (regions) { regions.update(player.x, player.z); if ((shadowFrame & 15) === 0 || work) updateSites(player.x, player.z); }
    skyDome.material.uniforms.uHorizon.value.setRGB(hr, hg, hb);
    const dsum = light.direct[0] + light.direct[1] + light.direct[2];
    const asum = light.ambient[0] + light.ambient[1] + light.ambient[2];
    const dayness = Math.max(0, Math.min(1, (dsum - 0.5) / 1.2)); // 0 at night, 1 at noon
    { const wl = matLib.get(16); if (wl) { const night = 1 - dayness; wl.emissiveIntensity = 0.9 * night * night; if (window.__dayW) window.__dayW.value = 1 - night * night; } } // lit windows only after dusk; by day a dark opening
    skyDome.material.uniforms.uZenith.value.setRGB(0.08 + 0.16 * dayness - 0.08 * high, 0.14 + 0.30 * dayness - 0.05 * high, 0.26 + 0.44 * dayness + 0.05 * high);

    { // the shadow map moves in whole texels, or the edges of shadows crawl while the player walks
      const c = sunLight.shadow.camera, step = (c.right - c.left) / sunLight.shadow.mapSize.x, o = shBase; if (Math.hypot(player.x - o.x, player.z - o.z) > 60) o.set(Math.round(player.x), Math.round(player.y), Math.round(player.z));
      _sz.set(sx, sy, sz).normalize(); _sx.set(0, 1, 0).cross(_sz).normalize(); _sy.copy(_sz).cross(_sx); _sv.set(player.x, player.y, player.z).sub(o);
      const a = _sv.dot(_sx), b = _sv.dot(_sy); _sv.add(o).addScaledVector(_sx, Math.round(a / step) * step - a).addScaledVector(_sy, Math.round(b / step) * step - b);
      sunLight.target.position.copy(_sv); sunLight.position.set(_sv.x + sx * 90, _sv.y + sy * 90, _sv.z + sz * 90); }
    sunLight.color.setRGB(
      Math.min(1, 0.65 + light.direct[0] * 0.45),
      Math.min(1, 0.58 + light.direct[1] * 0.45),
      Math.min(1, 0.48 + light.direct[2] * 0.45)
    );
    // twilight: the whole sky glows before the sun is up, soft light without shadows, and the eye is wide open
    const twi = window.__twi = THREE.MathUtils.smoothstep(asum, 0.85, 1.45) * Math.max(0, 1 - dayness * 1.25);
    // without the far shadow a low sun would leak between the houses and light every step edge white
    sunLight.intensity = dsum * (0.35 + 0.5 * dayness) * (1 + 0.95 * high) * (window.__lowFx ? 0.15 + 0.85 * THREE.MathUtils.smoothstep(light.sun[1], 0.08, 0.4) : 1);
    hemiLight.intensity = asum * (0.3 + 0.35 * dayness - 0.12 * high) + (0.42 + 0.5 * open) * (1 - dayness); // starlight and moonlight off pale stone: the alleys stay readable
    hemiLight.intensity += 1.3 * twi;
    fillLight.intensity = 0.05 + 0.5 * dayness - 0.3 * high;
    if (window.__wildU) window.__wildU.uBounce.value.copy(sunLight.color).multiply(_warm).multiplyScalar(sunLight.intensity * (0.25 + 0.75 * sy) * 0.16); // sunlight thrown back by the slopes
    if (window.__wild) { const v = window.__wild.sunAt(light.sun, player.x, player.z); sunLight.intensity *= v; if (window.__wildU) window.__wildU.uBounce.value.multiplyScalar(0.35 + 0.65 * v); } // the hills stand between the sun and the player
    lightVolume.sun(light.sun, sunLight.color, sunLight.intensity, dayness); fillLight.intensity *= 1 - 0.85 * (1 - open) * lightVolume.U[12]; // the traced light takes the place of the fill
    scene.environmentIntensity = 0.24 + 0.61 * dayness - 0.1 * high + 0.3 * twi;
    dynMatMap.fire.opacity = 0.8 - 0.55 * dayness; // a flame is pale in full sun
    if ((frameNo & 127) === 0) loadSkyEnv(light.sun[1] < -0.04 ? 'night' : light.sun[1] < 0.16 ? 'sunset' : light.sun[1] > 0.62 ? 'noon' : light.sun[2] > 0 ? 'morning' : 'late_afternoon');

    // 4. Static city: keep every cell seen recently, merge when that set changes
    frameNo++;
    if (!parts.old) for (let i = 0; i < parts.length; i++) {
      const cell = parts[i];
      if (!cell || !cell.v) continue;
      const n = cell.count != null ? cell.count : (cell.used || cell.v.length);
      let e = cellCache.get(cell);
      if (!e || e.n !== n) { e = { n, buckets: parseCellBuckets(cell, packedWorld), last: 0, sq: Math.floor((cell.x + cell.X) / 2 / SQ) + '_' + Math.floor((cell.z + cell.Z) / 2 / SQ) }; cellCache.set(cell, e); cityDirty = true; dirtySq.add(e.sq); }
      e.last = frameNo;
    }
    if (frameNo % 120 === 0 && !window.__room?.on) for (const [cell, e] of cellCache) if (frameNo - e.last > 1800) { cellCache.delete(cell); cityDirty = true; dirtySq.add(e.sq); }
    // merge at once on first load, otherwise at most twice a second
    if (cityDirty && (cityMeshes.size === 0 || frameNo - lastBuild > 30)) rebuildCity();
    if (frameNo % 20 === 0) { updateFarCity(); groundCells(player.x, player.z); }
    porticoes().tick(camera);

    // 5. Render Hero (On Foot OR Seated in Horse Saddle!) + All Visible NPCs as 23-bone MakeHuman SkinnedMeshes!
    const skins = [0xc98c62, 0xc9966e, 0xad7652, 0xd8a278, 0xa86b47, 0xbf8058];
    const me = window.__flight?.body || player; // see people/draw.js
    if (showHero) {
      const isGuard = persona === 'fighter';
      if (window.__gear) window.__gear.dress(heroRig, onMount(me.x, me.z)); else heroRig.configure(
        skins[0],
        isGuard ? 0x415565 : 0xb89365,
        0x2e1e17,
        isGuard ? 0x963c29 : 0xf4e8c4,
        true,
        onMount(me.x, me.z)
      );
      if (me.riding && window.__THREE_RIDER__) {
        const rd = window.__THREE_RIDER__;
        heroRig.animate(rd.x, rd.y, rd.z, rd.heading, 0, 0, 1.0, t, 0, { rider: true, bank: rd.bank, cycle: rd.cycle, power: rd.power, idle: rd.idle, lean: rd.lean, tip: rd.tip });
      } else if (!me.riding) {
        heroRig.animate(me.x, me.y, me.z, me.heading, me.phase, me.gait, 1.0, t, 0, me);
      } else {
        heroRig.root.visible = false;
      }
      heroRig.bones[4].visible = !(window.__heroGone?.value > 0.5); // hair and beard come with the second half
    } else {
      heroRig.root.visible = false;
    }

    window.__people.frustum(camera);
    const far = window.__throng && window.__throng.ready ? window.__throng : null, rigR2 = far ? far.rigR2 * (window.__lowFx ? 0.5 : 0.4 + (window.__detail ?? 0.6)) : 1e9;
    for (let i = 0; i < visibleCrowd.length; i++) {
      const n = visibleCrowd[i];
      if (window.__avenue && window.__avenue.take(n, camera.position, t)) continue; // drawn by avenue.js
      const p2 = (n.x - player.x) ** 2 + (n.z - player.z) ** 2, distant = far && p2 > rigR2 * (n._full ? 1.25 : 1) * (n.house?.sit != null ? 3 : 1); n._full = !distant;
      if (distant && n.kind !== 'soldier' && !n.talk && !n.combat && !n.hasBeast && !n.courier) { far.list.push(n); continue; } // throng.js draws the distant people
      if ((n.x - camera.position.x) ** 2 + (n.z - camera.position.z) ** 2 < 1 && Math.abs(camera.position.y - (n.visualY ?? n.y) - 1) < 1.6) continue; // never look through the inside of a passer-by
      const app = n.appearance ?? n.id;
      if (n.kind === 'soldier') {
        const r = rigFor(n, npcPoolSoldier); if (!r) continue;
        r.configure(skins[(app + 3) % 6], npcDress(n).tunic, app % 3 === 1 ? 0x211914 : 0x35231c, 0, app % 4 === 0, false, null, app);
        r.animate(n.x, n.visualY ?? n.y, n.z, n.angle, n.phase, n.gait, n.s || 1.0, t, app, n);
        continue;
      }
      const isPriest = n.color === ivory, G = n.group || '';
      const isFemale = !isPriest && (!G || G === 'villager') && app % 3 === 1; // children (G 'kid') wear the boys' figure without a beard
      let rig = null;
      if (isPriest) rig = rigFor(n, npcPoolPriest);
      else if (isFemale) rig = rigFor(n, npcPoolFemale);
      else { // groups that wear a mantle take a rig that has one
        const wantMantle = G === 'pharisee' || G === 'essene' || G === 'greek' || G === 'nabatean' || ((!G || G === 'villager') && app % 3 === 0); // the same men as in throng.js
        rig = rigFor(n, npcPoolMale, (r) => !!r.mantleMesh === wantMantle);
      }
      if (!rig) { if (far) far.list.push(n); continue; }
      let skinHex = skins[app % 6];
      let hairHex = app % 8 === 5 ? 0x8a7661 : app % 3 === 1 ? 0x211914 : 0x35231c;
      const wear = npcDress(n); let clothHex = wear.tunic, mantleHex = wear.mantle;
      let hasBeardOrVeil = n.kid ? false : isFemale ? (app % 5 !== 0) : (app % 5 !== 2 && app % 7 !== 4), barefoot = onMount(n.x, n.z), look = null;
      if (G === 'pharisee') { hasBeardOrVeil = true; look = { tefillin: true }; }
      else if (G === 'essene') { hasBeardOrVeil = true; }
      else if (G === 'greek') { hasBeardOrVeil = false; hairHex = 0x2a1d16; }
      else if (G === 'nabatean') { skinHex = skins[(app % 2) ? 4 : 2]; hasBeardOrVeil = true; look = { headCloth: [0xd9c9a8, 0x9c6250, 0xe8e0cc][app % 3] }; }
      else if (G === 'bandit') { hasBeardOrVeil = true; hairHex = 0x1a1410; look = { headCloth: 0x3a3028 }; }
      else if (G === 'publican' || G === 'changer') { hasBeardOrVeil = true; }
      if (n._av && !G && !isPriest) { clothHex = _stripe.setRGB(...n._av.t1).getHex(); mantleHex = _stripe.setRGB(...n._av.t2).getHex(); } // the same clothes as avenue.js gave him
      if (n.courier) { clothHex = 0xe09c38; mantleHex = 0xc78037; }
      else if (G === 'beggar') { barefoot = true; hairHex = 0x5a4a3c; }
      if (rig.clavi) { _stripe.setHex(wear.stripe); rig.clavi.value.set(_stripe.r, _stripe.g, _stripe.b, wear.stripe && !n.courier ? 1 : 0); }
      rig.configure(skinHex, clothHex, hairHex, mantleHex, hasBeardOrVeil, barefoot, look, app);
      rig.animate(n.x, n.visualY ?? n.y, n.z, n.angle, n.phase, n.gait, n.s || 1.0, t, app, n);
    }
    for (const r of rigs) if (r !== heroRig && r.used !== frameNo) r.root.visible = false;

    // 6. Update Dynamic Non-Human World Geometry (horse, fires, grass, splashes)
    updateDynamicMesh(actorsBuf);

    // 7. Animate Reflective Water UV + Smart Shadow Throttling + Render Full Three.js PBR Frame!
    const wm = matLib.get(7); window.__waterK.value = 0.22 + 0.78 * dayness; if (wm.normalMap) wm.normalMap.offset.set(t * 0.011, t * 0.007); // slow drift of the ripples
    if (window.__waterT) window.__waterT.value = t;
    shadowFrame++;
    // redraw the shadow map when the player has moved or every few frames for the walkers; less often in the lite tier
    const lite = !!window.__lowFx, moved = Math.hypot(player.x - lastShadowX, player.z - lastShadowZ) > 0.6;
    if (moved || shadowFrame % (lite ? 8 : 5) === 0) {
      renderer.shadowMap.needsUpdate = true;
      lastShadowX = player.x; lastShadowZ = player.z;
    }
    // a new look round only after a walk of some metres (or now and then): it draws the city once more, and that was felt as a stutter
    if (probe && cityMeshes.size && outX + outZ < 200 && probeFrame++ % 15 === 4 && ((probe.side ?? 5) < 5 || Math.hypot(player.x - probe.x, player.z - probe.z) > 12 || t - probe.t > 60 || !(probe.t <= t))) {   // in or near the city, where the pools are; not on the first frames, which are still empty and gave NaNs
      // one side of the cube at a time: all six in one frame made the picture stop for a moment
      const wm2 = matLib.get(7), C = probe.cam, f = probe.side = ((probe.side ?? -1) + 1) % 6, hide = [wm2, ...(window.__noProbe || [])].filter((o) => o.visible);
      if (!f) { probe.x = player.x; probe.z = player.z; probe.t = t; C.position.set(player.x, player.y + 1.7, player.z); probe.k ^= 1; if (C.coordinateSystem !== renderer.coordinateSystem) { C.coordinateSystem = renderer.coordinateSystem; C.updateCoordinateSystem(); } C.updateMatrixWorld(); }
      const rt = probe.rts[probe.k]; skyDome.position.copy(C.position); for (const o of hide) o.visible = false;
      rt.texture.generateMipmaps = f === 5; const back = renderer.getRenderTarget(); renderer.setRenderTarget(rt, f); renderer.render(scene, C.children[f]); renderer.setRenderTarget(back);
      for (const o of hide) o.visible = true; skyDome.position.copy(camera.position);
      if (f === 5) { probe.rt = rt; rt.texture.needsPMREMUpdate = true; if (!wm2.envMap || !wm2.envMap.isRenderTargetTexture) { wm2.envMapIntensity = 0.95; wm2.needsUpdate = true; } wm2.envMap = rt.texture; }
    }
    updateLamps(player, light.flame || 0, t);
    if (window.__doorways && window.__doorways !== doorsOf && cityMeshes.size) { // the list grows shorter when a street or the town kit takes old houses out
      doorsOf = window.__doorways; if (doorMesh) { scene.remove(doorMesh); doorMesh.geometry.dispose(); doorMesh.material.dispose(); doorMesh.dispose(); }
      window.__doorMesh = doorMesh = doorsOf.length ? buildDoorways(doorsOf) : null; }
    if (doorMesh) { doorU.uDay.value = 0.25 + 0.75 * dayness; doorU.uFlame.value = (1 - dayness) * (0.6 + 0.4 * (light.flame || 0)); }
    // Detail is chosen by the distance from the player. The camera swings metres round him, and choosing by its place made houses,
    // stones and people change with every turn of the view. Only a camera that has left the player (a story) counts for itself.
    { const away = Math.hypot(camera.position.x - player.x, camera.position.z - player.z) > 16, q = away ? camera.position : player; const room = window.__room; (window.__lodAt ||= new THREE.Vector3()).set(q.x, room && room.on ? room.out.y + 1.6 : away ? q.y : q.y + 1.6, q.z); } // a room lies deep under its street, and the street must not change meanwhile
    if (window.__frameFX) for (const f of window.__frameFX) { try { f(t, camera, player, dayness, light); } catch (e) { console.warn('frameFX', e); } } // life.js, sky.js and other add-ons
    if (window.__occU) { window.__occU.uOccCam.value.copy(camera.position); window.__occU.uOccHead.value.set(player.x, player.y + 1.45, player.z); }
    if (window.__foliageFX) { camera.updateMatrixWorld(); window.__foliageFX.update(t, camera, _sunDir.set(sx, light.sun[1], sz).normalize(), sunLight.color, dayness); }
    // the joints of all the people go to the chip here, together: an upload in the middle of a pass makes a phone store and reload the picture
    humanRoot.fresh = false; humanRoot.updateMatrixWorld(); humanRoot.fresh = true; // once for all the passes of this picture
    for (const r of rigs) if (r.root.visible) { const k = r.skeleton; THREE.Skeleton.prototype.update.call(k); if (!k.boneTexture) k.computeBoneTexture(); renderer.initTexture(k.boneTexture); }
    if (window.__gear) window.__gear.sync(renderer); // what the player wears and holds (gear.js)
    const home = window.__room, unshade = home ? home.frame(camera, humanRoot) : null; roomMix += ((home && home.inside ? 1 : 0) - roomMix) * Math.min(1, 0.09); // inside a house only the house is drawn
    shaderGate.step();
    if (post && post.enabled) {
      try {
        _sunDir.set(sx, light.sun[1], sz).normalize();
        post.render(lastPost = { fog, sunDir: _sunDir, sunColor: sunLight.color, dayness: dayness + (0.04 - dayness) * roomMix, player, nearSpan: shSpan, sky: skyDome, people: humanRoot, t });
        humanRoot.fresh = false; if (unshade) unshade(); return;
      } catch (e) { post.fail(e); renderer.setRenderTarget(null); }
    }
    if (post && !post.enabled && !scene.fog) scene.fog = fog;
    renderer.render(scene, camera); humanRoot.fresh = false; if (unshade) unshade();
  }
