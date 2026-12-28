  // Human Pool: 1 Hero + up to 24 visible NPCs (Male/Female/Priest/Pilgrim)
  const humanRoot = new THREE.Group();
  scene.add(humanRoot);
  const heroRig = new ThreeHuman(shared, false, true, false, true);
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
  const usedMale = new Array(npcPoolMale.length).fill(false);
  const npcPoolSoldier = [];
  for (let i = 0; i < (portable ? 6 : 10); i++) { const r = new ThreeHuman(shared, false, false, false, false, true); humanRoot.add(r.root); npcPoolSoldier.push(r); }
  const rigs = [heroRig, ...npcPoolMale, ...npcPoolFemale, ...npcPoolPriest, ...npcPoolSoldier]; for (const r of rigs) r.skeleton.update = () => {}; // done once a frame in renderFrame
