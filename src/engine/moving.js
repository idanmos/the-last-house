  // Build Shared MakeHuman 17-Bone SkinnedMesh Resources
  const eyeTex = new THREE.TextureLoader().load('people/eye.jpg?v=90', undefined, undefined, () => { console.warn('picture not loaded', 'people/eye.jpg'); window.__faults?.note('picture not loaded: people/eye.jpg'); });
  eyeTex.colorSpace = THREE.SRGBColorSpace;
  const skinBump = makeProceduralBump('skin'), linenBump = makeProceduralBump('linen'), hairBump = makeProceduralBump('hair');
  const shared = { eyeTex, skinBump, linenBump, clothMap: makeClothMap(), brassMat: new THREE.MeshStandardMaterial({ color: 0xd4a44a, metalness: 0.90, roughness: 0.22 }) };

  // Multi-Material PBR Dynamic World Renderer (Blender Bay Horse Coat, Leather Saddle/Bridle, Brass Studs, Woven Blanket, Mane/Tail, Emissive Flames!)
  const dynRoot = new THREE.Group();
  scene.add(dynRoot);
  const dynMatMap = {
    horseHide: new THREE.MeshPhysicalMaterial({
      // a short summer coat: a soft sheen in the coat's own brown, not a pale gloss (that read as pink on the chestnut)
      vertexColors: true, roughness: 0.52, metalness: 0.0,
      sheen: 0.3, sheenRoughness: 0.5, sheenColor: new THREE.Color(0x7a5236),
      clearcoat: 0.06, clearcoatRoughness: 0.5,
      bumpMap: skinBump, bumpScale: 0.004, side: THREE.DoubleSide
    }),
    brass: new THREE.MeshStandardMaterial({
      vertexColors: true, metalness: 0.92, roughness: 0.20, side: THREE.DoubleSide
    }),
    leather: new THREE.MeshPhysicalMaterial({
      vertexColors: true, roughness: 0.48, metalness: 0.05,
      clearcoat: 0.22, clearcoatRoughness: 0.38,
      bumpMap: skinBump, bumpScale: 0.006, side: THREE.DoubleSide
    }),
    hair: new THREE.MeshStandardMaterial({
      vertexColors: true, roughness: 0.50, metalness: 0.04,
      bumpMap: hairBump, bumpScale: 0.012, side: THREE.DoubleSide
    }),
    fabric: new THREE.MeshPhysicalMaterial({
      vertexColors: true, roughness: 0.86, sheen: 0.35, sheenRoughness: 0.78,
      bumpMap: linenBump, bumpScale: 0.010, side: THREE.DoubleSide
    }),
    // flames glow: additive and unlit, so the tongues read as light rather than as flat orange cards
    fire: new THREE.MeshBasicMaterial({
      vertexColors: true, transparent: true, opacity: 0.8, depthWrite: !!window.createPostFX, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: true // with the post chain a flame over the sky must leave depth, or it is taken for sky and skips the tone map
    }),
    matte: new THREE.MeshStandardMaterial({
      vertexColors: true, roughness: 0.58, metalness: 0.04, side: THREE.DoubleSide
    }),
  };
  function makeDynGeo(capVerts) {
    const pos = new Float32Array(capVerts * 3);
    const norm = new Int8Array(capVerts * 4);
    const uv = new Float32Array(capVerts * 2);
    const col = new Uint16Array(capVerts * 4).fill(65535);
    const geo = new THREE.BufferGeometry();
    const posAttr = new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage);
    const normAttr = new THREE.BufferAttribute(norm, 4, true).setUsage(THREE.DynamicDrawUsage);
    const uvAttr = new THREE.BufferAttribute(uv, 2).setUsage(THREE.DynamicDrawUsage);
    const colAttr = new THREE.BufferAttribute(col, 4, true).setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('position', posAttr);
    geo.setAttribute('normal', normAttr);
    geo.setAttribute('uv', uvAttr);
    geo.setAttribute('color', colAttr);
    geo.setDrawRange(0, 0);
    return { geo, pos, norm, uv, col, posAttr, normAttr, uvAttr, colAttr, capVerts };
  }
  // Soft round sprites (smoke, incense, dust motes): a radial alpha texture with additive blending, so they are never squares.
  { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.45, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    dynMatMap.soft = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: true }); }
  const dynBuckets = {};
  for (const key of Object.keys(dynMatMap)) {
    const initCap = 1500; // grows with use: the chip copies the whole buffer when it is still drawing from it
    const b = makeDynGeo(initCap);
    const mesh = new THREE.Mesh(b.geo, dynMatMap[key]);
    mesh.castShadow = key !== 'fire' && key !== 'soft';
    mesh.receiveShadow = key !== 'fire' && key !== 'soft';
    mesh.frustumCulled = false;
    mesh.visible = false;
    dynRoot.add(mesh);
    b.mesh = mesh;
    b.vCount = 0;
    dynBuckets[key] = b;
  }
  function dynBucketKey(texId) {
    if (texId === 22) return 'horseHide';
    if (texId === 29 || texId === 9) return 'brass';
    if (texId === 30) return 'leather';
    if (texId === 32) return 'hair';
    if (texId === 21 || texId === 31) return 'fabric';
    if (texId === 16 || texId === 14) return 'fire';
    if (texId === 15) return 'soft';
    return 'matte';
  }
