  // Human Pool: 1 Hero + up to 24 visible NPCs (Male/Female/Priest/Pilgrim)
  const humanRoot = new THREE.Group();
  scene.add(humanRoot);
//@include engine/matrices.js
  const heroRig = new ThreeHuman(shared, false, true, false, true);
  { const own = new Map([heroRig.beltMat, heroRig.eyes.material].map((m) => [m, window.__people.melting(m)])); heroRig.root.traverse((o) => { if (own.has(o.material)) o.material = own.get(o.material); }); heroRig.beltMat = own.get(heroRig.beltMat); }
  heroRig.root.traverse((o) => { for (const m of [].concat(o.material || [])) m.userData.gone = window.__heroGone ||= { value: 0 }; }); // so that the player can melt in where the eagle lands
  humanRoot.add(heroRig.root);
  const npcPoolMale = [];
  const npcPoolFemale = [];
  const npcPoolPriest = [], _stripe = new THREE.Color();
  const maxPerPool = portable ? 8 : 14;
  for (let i = 0; i < maxPerPool; i++) {
    const m = new ThreeHuman(shared, false, false, false, i % 3 === 0);
    humanRoot.add(m.root); npcPoolMale.push(m);
    const f = new ThreeHuman(shared, true, false, true, false);
    humanRoot.add(f.root); npcPoolFemale.push(f);
    if (i < 6) {
      const pr = new ThreeHuman(shared, false, false, true, false);
      humanRoot.add(pr.root); npcPoolPriest.push(pr);
    }
  }

  window.__peopleRigs = { male: npcPoolMale, female: npcPoolFemale };
  // A person keeps the same figure for as long as they are in sight. Handing the figures out anew in every frame, by order, made
  // people swap bodies, poses and clothes whenever the view turned. Someone new takes the figure that has been idle longest.
  function rigFor(n, pool, fits) {
    let r = n._rig; if (r && r.who === n && r.used !== frameNo && pool.includes(r) && r.used >= frameNo - 2) { r.used = frameNo; return r; }
    r = null; for (const q of pool) if (q.used !== frameNo && !(q.used === frameNo - 1 && q.who !== n && q.who._vis === frameNo) && (!r || (fits ? fits(q) - fits(r) : 0) > 0 || (!fits || fits(q) === fits(r)) && (q.used || 0) < (r.used || 0))) r = q;
    if (r) { r.who = n; n._rig = r; r.used = frameNo; } return r;
  }
  const npcPoolSoldier = window.__peopleRigs.soldier = [];
  for (let i = 0; i < (portable ? 6 : 10); i++) { const r = new ThreeHuman(shared, false, false, false, false, true); humanRoot.add(r.root); npcPoolSoldier.push(r); }
  const rigs = [heroRig, ...npcPoolMale, ...npcPoolFemale, ...npcPoolPriest, ...npcPoolSoldier]; for (const r of rigs) r.skeleton.update = () => {}; // done once a frame in renderFrame
