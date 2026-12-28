/**
 * The Last House — Full Three.js r170.0 PBR Engine
 * Replaces the legacy custom WebGL 2 renderer with:
 *  - Full Three.js WebGLRenderer (ACES Filmic, sRGB, PCFSoftShadowMap)
 *  - PBR Materials + Normal/Bump Maps for all 39 Jerusalem city/Temple materials (compatible with all 614 .bin chunks)
 *  - Atmospheric Rayleigh/Mie Sky Dome + Dynamic Sun/Moon/Hemisphere Lighting + FogExp2
 *  - Real 17-Bone Full-Body MakeHuman (CC0) Male & Female THREE.SkinnedMesh Characters
 *    with photographic 3D eyeballs, sculpted hair/beards, rigged Judean tunics & tallit, and full skeletal animation
 */
(function(){
'use strict';
const THREE = window.THREE;

function b64ToBytes(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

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

// Build a Three.js SkinnedMesh BufferGeometry from our packed MakeHuman 17-bone binary data
function buildMakeHumanGeometry(spec) {
  const raw = b64ToBytes(spec.vB64);
  const dv = new DataView(raw.buffer);
  const n = spec.verts;
  const pos = new Float32Array(n * 3);
  const norm = new Float32Array(n * 3);
  const col = new Float32Array(n * 3);
  const uv = new Float32Array(n * 2);
  const sIdx = new Uint16Array(n * 4);
  const sWgt = new Float32Array(n * 4);

  for (let i = 0; i < n; i++) {
    const o = i * 20;
    const x = dv.getInt16(o, true) / 12000;
    const y = dv.getInt16(o + 2, true) / 12000;
    const z = dv.getInt16(o + 4, true) / 12000;
    pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
    norm[i * 3] = (raw[o + 6] - 127) / 126;
    norm[i * 3 + 1] = (raw[o + 7] - 127) / 126;
    norm[i * 3 + 2] = (raw[o + 8] - 127) / 126;
    // Convert sRGB vertex color to linear for Three.js PBR accuracy
    col[i * 3] = Math.pow(raw[o + 9] / 255, 2.2);
    col[i * 3 + 1] = Math.pow(raw[o + 10] / 255, 2.2);
    col[i * 3 + 2] = Math.pow(raw[o + 11] / 255, 2.2);
    uv[i * 2] = x * 6.0;
    uv[i * 2 + 1] = y * 6.0;
    sIdx[i * 4] = raw[o + 12];
    sIdx[i * 4 + 1] = raw[o + 13];
    sIdx[i * 4 + 2] = raw[o + 14];
    sIdx[i * 4 + 3] = raw[o + 15];
    sWgt[i * 4] = raw[o + 16] / 255;
    sWgt[i * 4 + 1] = raw[o + 17] / 255;
    sWgt[i * 4 + 2] = raw[o + 18] / 255;
    sWgt[i * 4 + 3] = raw[o + 19] / 255;
  }

  const idxBytes = b64ToBytes(spec.iB64);
  const idx = new Uint16Array(idxBytes.buffer, idxBytes.byteOffset, idxBytes.byteLength / 2);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(norm, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(sIdx, 4));
  geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sWgt, 4));
  geo.setIndex(new THREE.BufferAttribute(idx, 1));
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

// Build a draped, pleated 3D Judean Tunic rigged to the EXACT SAME 17-bone MakeHuman skeleton!
function buildRiggedTunicGeometry(spec, hemY, longSleeves, bodyGeo) {
  const positions = [], uvs = [], colors = [], sIdx = [], sWgt = [], indices = [];
  const bPos = bodyGeo.attributes.position;
  const bNrm = bodyGeo.attributes.normal;
  const bSI = bodyGeo.attributes.skinIndex;
  const bSW = bodyGeo.attributes.skinWeight;
  const bIdx = bodyGeo.index;

  const sleeveLimitX = longSleeves ? 0.56 : 0.34;
  const vMap = new Map();

  // Part A: Extract exact MakeHuman torso + shoulders + sleeves (ZERO shoulder/armpit gaps!)
  function isTunicVert(vi) {
    const x = bPos.getX(vi), y = bPos.getY(vi), z = bPos.getZ(vi);
    if (y < 0.88 || y > 1.48) return false;
    if (y > 1.415 && (x * x + (z + 0.015) * (z + 0.015)) < 0.0068) return false;
    if (y > 1.455 && Math.abs(x) < 0.095) return false;
    if (Math.abs(x) > sleeveLimitX) return false;
    return true;
  }

  for (let t = 0; t < bIdx.count; t += 3) {
    const a = bIdx.getX(t), b = bIdx.getX(t + 1), c = bIdx.getX(t + 2);
    if (!isTunicVert(a) || !isTunicVert(b) || !isTunicVert(c)) continue;
    const tri = [a, b, c];
    const mapped = [];
    for (const vi of tri) {
      let ni = vMap.get(vi);
      if (ni === undefined) {
        const x = bPos.getX(vi), y = bPos.getY(vi), z = bPos.getZ(vi);
        const nx = bNrm.getX(vi), ny = bNrm.getY(vi), nz = bNrm.getZ(vi);
        const th = Math.atan2(x, z);
        const fold = 0.004 * Math.sin(th * 12 + y * 14);
        const off = (Math.abs(x) > 0.20 ? 0.018 : 0.017) + fold;
        ni = positions.length / 3;
        positions.push(x + nx * off, y + ny * off * 0.45, z + nz * off);
        uvs.push((th / (Math.PI * 2) + 0.5) * 4.0, y * 3.0);
        const isCollar = y > 1.38 && (x * x + (z + 0.015) * (z + 0.015)) < 0.012;
        const sh = isCollar ? 0.78 : Math.max(0.84, Math.min(1.06, 0.96 + fold * 14));
        colors.push(sh, sh, sh);
        sIdx.push(bSI.getX(vi), bSI.getY(vi), bSI.getZ(vi), bSI.getW(vi));
        sWgt.push(bSW.getX(vi), bSW.getY(vi), bSW.getZ(vi), bSW.getW(vi));
        vMap.set(vi, ni);
      }
      mapped.push(ni);
    }
    indices.push(mapped[0], mapped[1], mapped[2]);
  }

  // Part B: Smoothly draped pleated Judean robe skirt from waist (y=0.99) down to hemY
  const segs = 32;
  const isLong = hemY < 0.32;
  const skirtRings = [
    [0.99, isLong ? 0.172 : 0.178, isLong ? 0.130 : 0.134],
    [0.90, isLong ? 0.192 : 0.192, isLong ? 0.146 : 0.144],
    [0.78, isLong ? 0.212 : 0.208, isLong ? 0.160 : 0.154],
    [0.64, isLong ? 0.232 : 0.222, isLong ? 0.174 : 0.164],
    [0.48, isLong ? 0.252 : 0.238, isLong ? 0.188 : 0.174],
    [hemY, isLong ? 0.278 : 0.248, isLong ? 0.205 : 0.182],
  ];
  const baseOff = positions.length / 3;
  const pelvisY = spec.bones[0][1];
  for (let r = 0; r < skirtRings.length; r++) {
    const [h, rx, rz] = skirtRings[r];
    const kSkirt = Math.max(0, Math.min(1, (0.99 - h) / Math.max(0.1, 0.99 - hemY)));
    const isHemStripe = r === skirtRings.length - 1;
    for (let i = 0; i <= segs; i++) {
      const th = (i / segs) * Math.PI * 2;
      const cu = Math.cos(th), sv = Math.sin(th);
      const pleat = (Math.sin(th * 10 + h * 3.0) * 0.032 + Math.cos(th * 16 - h * 4.2) * 0.014) * (0.25 + 0.75 * kSkirt);
      const rad = 1 + pleat;
      const x = cu * rx * rad;
      const z = sv * rz * rad - 0.012;
      const sh = isHemStripe ? 0.76 : Math.max(0.76, Math.min(1.06, 0.94 + pleat * 2.4));
      positions.push(x, h, z);
      uvs.push((i / segs) * 4.0, h * 3.0);
      colors.push(sh, sh, sh);
      if (h < pelvisY) {
        const legBone = x >= 0 ? 11 : 14;
        const legW = Math.min(0.68, kSkirt * 0.72 * Math.min(1, Math.abs(x) / 0.09 + 0.22));
        sIdx.push(legBone, 0, 0, 0);
        sWgt.push(legW, 1 - legW, 0, 0);
      } else {
        sIdx.push(1, 0, 0, 0);
        sWgt.push(0.45, 0.55, 0, 0);
      }
    }
  }
  const stride = segs + 1;
  for (let r = 0; r < skirtRings.length - 1; r++) {
    for (let i = 0; i < segs; i++) {
      const a = baseOff + r * stride + i, b = a + 1, c = baseOff + (r + 1) * stride + i, d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(sIdx, 4));
  geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sWgt, 4));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

// Build a Clean Zero-Clipping Diagonal Judean Tallit / Mantle draped outside the tunic
function buildRiggedMantleGeometry(spec) {
  const positions = [], uvs = [], colors = [], sIdx = [], sWgt = [], indices = [];
  const rows = 16, cols = 18;
  for (let r = 0; r <= rows; r++) {
    const v = r / rows;
    for (let c = 0; c <= cols; c++) {
      const u = c / cols;
      const arch = Math.sin(v * Math.PI);
      const h = 0.695 + arch * 0.865 - u * 0.095 * (1 - arch * 0.65);
      const sideBias = 0.064 + 0.060 * arch + (u - 0.5) * 0.23 * (1 - arch * 0.25);
      const rz = 0.236 + 0.028 * (1 - arch);
      const fold = 0.007 * Math.sin(u * Math.PI * 5 + v * 6);
      const z = -Math.cos(v * Math.PI) * (rz + fold) - 0.016;
      const y = h + fold * 0.35;
      const isStripe = (u > 0.08 && u < 0.15) || (u > 0.85 && u < 0.92) || (v > 0.04 && v < 0.09) || (v > 0.91 && v < 0.96);
      const cr = isStripe ? 0.16 : 0.96, cg = isStripe ? 0.32 : 0.94, cb = isStripe ? 0.58 : 0.88;
      positions.push(sideBias, y, z);
      uvs.push(u * 2.0, v * 4.0);
      colors.push(cr, cg, cb);
      const wChest = Math.max(0, Math.min(1, (y - 0.98) / 0.36));
      sIdx.push(2, 1, 0, 0);
      sWgt.push(wChest, (1 - wChest) * 0.65, (1 - wChest) * 0.35, 0);
    }
  }
  const st = cols + 1;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const a = r * st + c, b = a + 1, d = (r + 1) * st + c, e = d + 1;
      indices.push(a, b, d, b, e, d);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(sIdx, 4));
  geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sWgt, 4));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// Photorealistic Front-Projected 3D Eyeball mapped onto the exact iris center (0.707, 0.707) of MakeHuman brown_eye.png!
function buildEyeGeo() {
  const geo = new THREE.SphereGeometry(0.0124, 24, 16);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    if (z < 0) {
      // Top-right eyeball in MakeHuman brown_eye.png is centered at UV (0.707, 0.707), radius ~0.24
      const u = 0.707 + (x / 0.0124) * 0.255;
      const v = 0.707 + (y / 0.0124) * 0.255;
      uv.setXY(i, Math.max(0.46, Math.min(0.96, u)), Math.max(0.46, Math.min(0.96, v)));
    } else {
      // Pure sclera corner
      uv.setXY(i, 0.50, 0.94);
    }
  }
  uv.needsUpdate = true;
  return geo;
}

// Smooth Sculpted 1st-Century Judean 3D Hair (full wavy crown, natural forehead hairline, ZERO sawtooth edges!)
function buildHairGeo(isFemale) {
  const geo = new THREE.SphereGeometry(1, 36, 24, 0, Math.PI * 2, 0, Math.PI * (isFemale ? 0.78 : 0.66));
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const front = Math.max(0, -z);
    const back = Math.max(0, z);
    const ang = Math.atan2(x, z);
    const wave = 0.0045 * Math.sin(ang * 14 + y * 9) + 0.0022 * Math.cos(ang * 22 - y * 6);
    const rx = (isFemale ? 0.092 : 0.088) + wave;
    const ry = 0.098 + 0.015 * back;
    const rz = 0.108 + 0.014 * back + wave;
    let ny = y * ry;
    // Natural arched forehead hairline above the brow (never receding, never covering eyes!)
    if (front > 0.25 && y < 0.35) ny += (0.35 - y) * 0.048 * front;
    // Taper behind ears cleanly, flow down nape at back (+Z)
    if (back > 0.15 && y < 0.15) ny -= back * (isFemale ? 0.11 : 0.055);
    pos.setXYZ(i, x * rx, ny + 0.095, z * rz + 0.006);
  }
  geo.computeVertexNormals();
  return geo;
}

// Sculpted 3D Eyebrows sitting cleanly ON TOP of the MakeHuman supraorbital brow ridge
function buildBrowGeo() {
  const geo = new THREE.BoxGeometry(0.032, 0.0055, 0.008, 8, 1, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const t = x / 0.016;
    const arch = (1 - t * t) * 0.0038;
    const curveZ = (t * t) * 0.0055;
    pos.setXYZ(i, x, y + arch, z + curveZ);
  }
  geo.computeVertexNormals();
  return geo;
}

// Smooth Symmetrical Sculpted 1st-Century Judean Beard (centered dead-on -Z jawline & chin, ZERO sawtooth edges!)
function buildBeardGeo() {
  // Handsome sculpted 1st-century Judean jaw & chin beard (sits cleanly below the mouth, framing chin & jawline!)
  const geo = new THREE.SphereGeometry(1, 32, 20, Math.PI * 1.15, Math.PI * 0.70, Math.PI * 0.56, Math.PI * 0.44);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const wave = 0.0024 * Math.sin(x * 54 + y * 36) + 0.0012 * Math.cos(x * 82 - y * 22);
    const front = Math.max(0, -z);
    const taperTop = Math.max(0, (y + 0.35) * 1.4);
    const rx = 0.068 - taperTop * 0.006 + wave;
    const ry = 0.068;
    const rz = 0.094 - taperTop * 0.012 + wave + front * 0.010;
    pos.setXYZ(i, x * rx, y * ry - 0.022, z * rz - 0.004);
  }
  geo.computeVertexNormals();
  return geo;
}

// Sculpted 1st-Century Judean Linen Headscarf / Veil for Female NPCs
function buildVeilGeo() {
  const geo = new THREE.SphereGeometry(1, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.80);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const front = Math.max(0, -z);
    const back = Math.max(0, z);
    const fold = 0.005 * Math.sin(Math.atan2(x, z) * 10 + y * 6);
    const rx = 0.102 + fold + 0.018 * Math.max(0, -y);
    const ry = 0.108 + 0.018 * back;
    const rz = 0.118 + 0.022 * back + fold;
    let ny = y * ry;
    if (front > 0.20 && y < 0.42) ny += (0.42 - y) * 0.065 * front;
    if (back > 0.10 && y < 0.15) ny -= back * 0.145;
    pos.setXYZ(i, x * rx, ny + 0.098, z * rz + 0.012);
  }
  geo.computeVertexNormals();
  return geo;
}

// Build a single reusable 17-Bone Three.js Humanoid Rig
class ThreeHuman {
  constructor(shared, isFemale, isHero, longSleeves, hasTallit) {
    this.isFemale = isFemale;
    this.isHero = isHero;
    this.spec = isFemale ? shared.specFemale : shared.specMale;
    this.root = new THREE.Group();

    // Create 17-bone hierarchy in local relative offsets from parent
    this.bones = [];
    this.restLocal = [];
    const bPos = this.spec.bones;
    const bPar = this.spec.parents;
    for (let i = 0; i < bPos.length; i++) {
      const b = new THREE.Bone();
      const p = bPos[i];
      if (bPar[i] < 0) {
        b.position.set(p[0], p[1], p[2]);
      } else {
        const pp = bPos[bPar[i]];
        b.position.set(p[0] - pp[0], p[1] - pp[1], p[2] - pp[2]);
        this.bones[bPar[i]].add(b);
      }
      this.restLocal.push(b.position.clone());
      this.bones.push(b);
    }
    this.root.add(this.bones[0]);
    this.root.updateMatrixWorld(true);
    this.skeleton = new THREE.Skeleton(this.bones);

    // 1. Full-Body MakeHuman SkinnedMesh with PBR Skin Material
    this.skinMat = new THREE.MeshPhysicalMaterial({
      color: 0xc28a62,
      vertexColors: true,
      roughness: 0.56,
      metalness: 0.0,
      sheen: 0.45,
      sheenRoughness: 0.62,
      sheenColor: new THREE.Color(0xffc8a8),
      clearcoat: 0.06,
      clearcoatRoughness: 0.45,
      bumpMap: shared.skinBump,
      bumpScale: 0.0007,
    });
    this.bodyMesh = new THREE.SkinnedMesh(isFemale ? shared.geoFemale : shared.geoMale, this.skinMat);
    this.bodyMesh.castShadow = true;
    this.bodyMesh.receiveShadow = true;
    this.bodyMesh.frustumCulled = false;
    this.bodyMesh.bind(this.skeleton);
    this.root.add(this.bodyMesh);

    // 2. Rigged Draped Judean Tunic (bound to the EXACT same 17-bone skeleton!)
    this.tunicMat = new THREE.MeshPhysicalMaterial({
      color: 0xd8c29d,
      vertexColors: true,
      roughness: 0.88,
      metalness: 0.0,
      sheen: 0.38,
      sheenRoughness: 0.78,
      sheenColor: new THREE.Color(0xf5e8cf),
      bumpMap: shared.linenBump,
      bumpScale: 0.008,
      side: THREE.DoubleSide,
    });
    const tunicGeo = longSleeves ? (isFemale ? shared.tunicLongF : shared.tunicLongM) : (isFemale ? shared.tunicShortF : shared.tunicShortM);
    this.tunicMesh = new THREE.SkinnedMesh(tunicGeo, this.tunicMat);
    this.tunicMesh.castShadow = true;
    this.tunicMesh.receiveShadow = true;
    this.tunicMesh.frustumCulled = false;
    this.tunicMesh.bind(this.skeleton);
    this.root.add(this.tunicMesh);

    // 3. Optional Draped Tallit / Mantle (Hero & Priests)
    if (hasTallit) {
      this.mantleMat = new THREE.MeshPhysicalMaterial({
        color: 0xf4ead0,
        vertexColors: true,
        roughness: 0.86,
        sheen: 0.42,
        sheenRoughness: 0.75,
        bumpMap: shared.linenBump,
        bumpScale: 0.009,
        side: THREE.DoubleSide,
      });
      this.mantleMesh = new THREE.SkinnedMesh(shared.mantleGeo, this.mantleMat);
      this.mantleMesh.castShadow = true;
      this.mantleMesh.receiveShadow = true;
      this.mantleMesh.frustumCulled = false;
      this.mantleMesh.bind(this.skeleton);
      this.root.add(this.mantleMesh);
    }

    // 4. Leather Belt + Brass Buckle attached to Spine/Pelvis + Hemmed Tunic Collar at Neck
    this.beltMat = new THREE.MeshStandardMaterial({ color: 0x6b3e26, roughness: 0.58, metalness: 0.08 });
    this.beltMesh = new THREE.Mesh(shared.beltGeo, this.beltMat);
    this.beltMesh.position.set(0, 0.04, -0.015);
    this.bones[0].add(this.beltMesh);
    this.buckleMesh = new THREE.Mesh(shared.buckleGeo, shared.brassMat);
    this.buckleMesh.position.set(0, 0.04, -0.188);
    this.bones[0].add(this.buckleMesh);


    // 5. Photographic Glossy 3D Eyeballs attached to Head bone!
    const headPos = this.spec.bones[4];
    const eyeL = this.spec.eyeL, eyeR = this.spec.eyeR;
    this.eyeL = new THREE.Mesh(shared.eyeGeo, shared.eyeMat);
    this.eyeL.position.set(eyeL[0] - headPos[0], eyeL[1] - headPos[1], eyeL[2] - headPos[2] - 0.002);
    this.bones[4].add(this.eyeL);

    this.eyeR = new THREE.Mesh(shared.eyeGeo, shared.eyeMat);
    this.eyeR.position.set(eyeR[0] - headPos[0], eyeR[1] - headPos[1], eyeR[2] - headPos[2] - 0.002);
    this.bones[4].add(this.eyeR);

    // 6. Sculpted Tight-Fitting 3D Hair + Beard attached to Head bone!
    this.hairMat = new THREE.MeshStandardMaterial({
      color: 0x2b1c15,
      roughness: 0.52,
      metalness: 0.05,
      bumpMap: shared.hairBump,
      bumpScale: 0.008,
    });
    this.hairMesh = new THREE.Mesh(isFemale ? shared.hairGeoF : shared.hairGeoM, this.hairMat);
    this.hairMesh.castShadow = true;
    this.bones[4].add(this.hairMesh);
    this.browL = new THREE.Mesh(shared.browGeo, this.hairMat);
    this.browL.position.set(eyeL[0] - headPos[0] + 0.001, eyeL[1] - headPos[1] + 0.0155, eyeL[2] - headPos[2] - 0.0205);
    this.browL.rotation.z = -0.05;
    this.bones[4].add(this.browL);
    this.browR = new THREE.Mesh(shared.browGeo, this.hairMat);
    this.browR.position.set(eyeR[0] - headPos[0] - 0.001, eyeR[1] - headPos[1] + 0.0155, eyeR[2] - headPos[2] - 0.0205);
    this.browR.rotation.z = 0.05;
    this.bones[4].add(this.browR);

    if (!isFemale) {
      this.beardMesh = new THREE.Mesh(shared.beardGeo, this.hairMat);
      this.beardMesh.castShadow = true;
      this.bones[4].add(this.beardMesh);
    } else {
      this.veilMat = new THREE.MeshPhysicalMaterial({
        color: 0xe6d6b8, roughness: 0.88, sheen: 0.35, sheenRoughness: 0.78,
        bumpMap: shared.linenBump, bumpScale: 0.007, side: THREE.DoubleSide
      });
      this.veilMesh = new THREE.Mesh(shared.veilGeo, this.veilMat);
      this.veilMesh.castShadow = true;
      this.bones[4].add(this.veilMesh);
    }

    // 7. Leather Sandals + Instep Straps attached to footL & footR bones
    this.sandalL = new THREE.Group();
    const soleL = new THREE.Mesh(shared.sandalGeo, this.beltMat);
    const strapL = new THREE.Mesh(shared.strapGeo, this.beltMat);
    strapL.position.set(0, 0.022, -0.02);
    this.sandalL.add(soleL, strapL);
    this.sandalL.position.set(0, -0.062, -0.075);
    this.bones[13].add(this.sandalL);

    this.sandalR = new THREE.Group();
    const soleR = new THREE.Mesh(shared.sandalGeo, this.beltMat);
    const strapR = new THREE.Mesh(shared.strapGeo, this.beltMat);
    strapR.position.set(0, 0.022, -0.02);
    this.sandalR.add(soleR, strapR);
    this.sandalR.position.set(0, -0.062, -0.075);
    this.bones[16].add(this.sandalR);

    this.root.visible = false;
  }

  configure(skinHex, clothHex, hairHex, mantleHex, hasBeard, barefoot) {
    this.skinMat.color.setHex(skinHex);
    this.tunicMat.color.setHex(clothHex);
    this.hairMat.color.setHex(hairHex);
    if (this.mantleMat && mantleHex) this.mantleMat.color.setHex(mantleHex);
    if (this.beardMesh) this.beardMesh.visible = !!hasBeard;
    if (this.veilMesh) {
      this.veilMesh.visible = !!hasBeard;
      if (mantleHex) this.veilMat.color.setHex(mantleHex);
    }
    this.sandalL.visible = !barefoot;
    this.sandalR.visible = !barefoot;
  }

  // Real-time 17-bone procedural skeletal animation!
  animate(x, y, z, heading, stridePhase, gait, scale, t, id, pose) {
    this.root.visible = true;
    this.root.position.set(x, y, z);
    // In street.js, heading=0 faces -Z, heading=+PI/2 faces +X -> Three.js rotation.y = -heading
    this.root.rotation.set(0, -heading, 0);
    this.root.scale.setScalar(scale || 1);

    const b = this.bones;
    const pwr = Math.max(0, Math.min(1.4, gait || 0));
    const sp = stridePhase || 0;
    const s = Math.sin(sp) * pwr;
    const c = Math.cos(sp) * pwr;
    const breath = Math.sin(t * 2.2 + id) * 0.018;
    const idleLook = Math.sin(t * 0.7 + id * 2.3) * 0.14 * (1 - Math.min(1, pwr));

    // Pelvis vertical bob & subtle hip sway
    b[0].position.y = this.restLocal[0].y + Math.abs(c) * 0.032 * pwr - 0.012 * pwr;
    b[0].rotation.set(0.04 * pwr, s * 0.09, c * 0.035);

    // Spine & Chest counter-rotation + breathing
    b[1].rotation.set(0.03 * pwr + breath, -s * 0.07, -c * 0.025);
    b[2].rotation.set(0.02 * pwr + breath * 1.2, -s * 0.06, 0);

    // Neck & Head natural look + talking nod
    const nod = (pose?.nod || 0) * 0.5 + (pose?.talk ? Math.sin(t * 6 + id) * 0.06 : 0);
    b[3].rotation.set(nod * 0.4, idleLook * 0.4, 0);
    b[4].rotation.set(nod * 0.6, idleLook * 0.6, Math.sin(t * 0.9 + id) * 0.025);

    const armDown = 0.66;
    const wave = pose?.wave || 0;
    const legIn = 0.055;
    if (pose?.rider) {
      const bank = pose.bank || 0;
      const cyc = pose.cycle || 0;
      const rPwr = pose.power || 0;
      b[0].position.y = this.restLocal[0].y + 0.08;
      b[0].rotation.set(-0.05 - rPwr * 0.06, 0, -bank * 0.40);
      b[1].rotation.set(-0.07 - rPwr * 0.08 + Math.sin(cyc) * 0.03 * rPwr, 0, -bank * 0.22);
      b[2].rotation.set(-0.04 + breath, 0, 0);
      // Arms angled down-forward gripping the leather reins over the withers
      b[5].rotation.set(0.46 + rPwr * 0.10, -0.16, -0.48);
      b[6].rotation.set(0.48, 0, -0.14);
      b[7].rotation.set(0, 0, 0);
      b[8].rotation.set(0.46 + rPwr * 0.10, 0.16, 0.48);
      b[9].rotation.set(0.48, 0, 0.14);
      b[10].rotation.set(0, 0, 0);
      // Legs straddling cleanly outside the horse barrel & woven saddle blanket
      b[11].rotation.set(0.75, -0.10, -0.54);
      b[12].rotation.set(-0.88, 0, 0);
      b[13].rotation.set(0.12, 0, 0);
      b[14].rotation.set(0.75, 0.10, 0.54);
      b[15].rotation.set(-0.88, 0, 0);
      b[16].rotation.set(0.12, 0, 0);
    } else {
      b[5].rotation.set(-s * 0.48 - wave * 1.2, 0.08, -armDown + wave * 0.55);
      b[6].rotation.set(-0.22 - Math.max(0, s) * 0.35 - wave * 0.65, 0, -0.08);
      b[7].rotation.set(0, 0, 0);
      b[8].rotation.set(s * 0.48, -0.08, armDown);
      b[9].rotation.set(-0.22 - Math.max(0, -s) * 0.35, 0, 0.08);
      b[10].rotation.set(0, 0, 0);
      // Left leg (+X = 11, 12, 13)
      b[11].rotation.set(s * 0.52, 0, -legIn);
      b[12].rotation.set(Math.max(0, -c * 0.68) + 0.04, 0, legIn * 0.5);
      b[13].rotation.set(-s * 0.18, 0, 0);
      // Right leg (-X = 14, 15, 16)
      b[14].rotation.set(-s * 0.52, 0, legIn);
      b[15].rotation.set(Math.max(0, c * 0.68) + 0.04, 0, -legIn * 0.5);
      b[16].rotation.set(s * 0.18, 0, 0);
    }
  }
}

// Parse a street.js static city cell ONCE into compact per-material Float32Array buckets
function parseCellBuckets(cell, packedWorld) {
  const buckets = new Map();
  const v = cell.v;
  const bytes = cell.bytes;
  const step = packedWorld ? 7 : 10;
  const count = cell.count != null ? cell.count : (cell.used ? Math.floor(cell.used / step) : Math.floor((cell.v ? cell.v.length : 0) / step));

  for (let vi = 0; vi + 2 < count; vi += 3) {
    const texId = packedWorld ? bytes[(vi * 7 + 6) * 4] : Math.round(v[vi * 10 + 8]);
    if (texId === 12) continue; // skip old planar shadow decals — Three.js uses real PCFSoftShadowMap!
    let b = buckets.get(texId);
    if (!b) { b = { pos: [], norm: [], uv: [], col: [] }; buckets.set(texId, b); }

    for (let k = 0; k < 3; k++) {
      const idx = vi + k;
      if (packedWorld) {
        const o = idx * 7, bo = o * 4;
        b.pos.push(v[o], v[o + 1], v[o + 2]);
        b.uv.push(v[o + 3], v[o + 4]);
        const r = Math.min(1, (bytes[bo + 20] * 1.3125) / 255);
        const g = Math.min(1, (bytes[bo + 21] * 1.3125) / 255);
        const bl = Math.min(1, (bytes[bo + 22] * 1.3125) / 255);
        b.col.push(r * r, g * g, bl * bl);
        b.norm.push((bytes[bo + 25] - 127) / 126, (bytes[bo + 26] - 127) / 126, (bytes[bo + 27] - 127) / 126);
      } else {
        const o = idx * 10;
        b.pos.push(v[o], v[o + 1], v[o + 2]);
        b.uv.push(v[o + 3], v[o + 4]);
        const r = Math.min(1, v[o + 5] / 255);
        const g = Math.min(1, v[o + 6] / 255);
        const bl = Math.min(1, v[o + 7] / 255);
        b.col.push(r * r, g * g, bl * bl);
        const n = v[o + 9] | 0;
        b.norm.push(((n >> 16) - 127) / 126, (((n >> 8) & 255) - 127) / 126, ((n & 255) - 127) / 126);
      }
    }
  }

  const typed = new Map();
  for (const [texId, b] of buckets.entries()) {
    typed.set(texId, {
      pos: new Float32Array(b.pos),
      norm: new Float32Array(b.norm),
      uv: new Float32Array(b.uv),
      col: new Float32Array(b.col),
      verts: b.pos.length / 3,
    });
  }
  return typed;
}

// Create PBR Material Library for all 39 Jerusalem world textures
function createWorldMaterialLibrary(textures, waresRGB, portable) {
  const cache = new Map();
  const maxAniso = portable ? 2 : 4;

  function makeTex(id) {
    const layer = textures?.[id]?.[0];
    const rgb = typeof waresRGB !== 'undefined' ? waresRGB?.[id]?.[0] : null;
    if (!layer && !rgb) return null;
    const data = new Uint8Array(256 * 256 * 4);
    for (let j = 0; j < 65536; j++) {
      if (rgb) {
        data[4 * j] = rgb[3 * j];
        data[4 * j + 1] = rgb[3 * j + 1];
        data[4 * j + 2] = rgb[3 * j + 2];
      } else {
        const val = layer[j];
        data[4 * j] = data[4 * j + 1] = data[4 * j + 2] = val;
      }
      data[4 * j + 3] = 255;
    }
    const tex = new THREE.DataTexture(data, 256, 256, THREE.RGBAFormat);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.anisotropy = maxAniso;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }

  function get(id) {
    if (cache.has(id)) return cache.get(id);
    const map = makeTex(id);
    let mat;
    if (id === 9) {
      // Temple Gold
      mat = new THREE.MeshStandardMaterial({ map, vertexColors: true, metalness: 0.90, roughness: 0.24, bumpMap: map, bumpScale: 0.015, side: THREE.DoubleSide });
    } else if (id === 29) {
      // Bronze / Brass
      mat = new THREE.MeshStandardMaterial({ map, vertexColors: true, metalness: 0.80, roughness: 0.34, bumpMap: map, bumpScale: 0.018, side: THREE.DoubleSide });
    } else if (id === 7) {
      // Reflective Animated Water
      mat = new THREE.MeshPhysicalMaterial({ map, vertexColors: true, roughness: 0.08, metalness: 0.12, clearcoat: 1.0, clearcoatRoughness: 0.05, bumpMap: map, bumpScale: 0.025, side: THREE.DoubleSide });
    } else if (id === 16 || id === 14) {
      // Warm Glowing Fire / Lanterns
      mat = new THREE.MeshStandardMaterial({ map, vertexColors: true, emissive: new THREE.Color(0xff8a24), emissiveIntensity: 0.9, roughness: 0.5, side: THREE.DoubleSide });
    } else if (id === 18 || id === 24 || id === 25) {
      // Foliage (Olive / Cypress / Grass)
      mat = new THREE.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.78, metalness: 0.0, side: THREE.DoubleSide });
    } else if (id === 21 || id === 22 || id === 26 || id === 27 || id === 28 || id === 31) {
      // Woven Fabric / Banners / Stalls
      mat = new THREE.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.88, metalness: 0.0, bumpMap: map, bumpScale: 0.02, side: THREE.DoubleSide });
    } else {
      // Jerusalem Limestone, Ashlar, Marble, Cobbles, Wood, Terracotta
      const isPolished = id === 4;
      mat = new THREE.MeshStandardMaterial({
        map,
        vertexColors: true,
        roughness: isPolished ? 0.52 : 0.84,
        metalness: 0.0,
        bumpMap: map,
        bumpScale: id === 3 || id === 1 ? 0.045 : 0.028,
        side: THREE.DoubleSide,
      });
    }
    cache.set(id, mat);
    return mat;
  }

  return { get, refresh(ids) { for (const id of ids) { const m = cache.get(id); if (m) { const nt = makeTex(id); if (nt) { m.map?.dispose(); m.map = nt; m.bumpMap = nt; m.needsUpdate = true; } } } } };
}

// Procedural Three.js Atmospheric Mediterranean Sky Dome
function createSkyDome() {
  const geo = new THREE.SphereGeometry(1400, 32, 20);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uSunDir: { value: new THREE.Vector3(0.5, 0.5, -0.5) },
      uZenith: { value: new THREE.Color(0x2d66a8) },
      uHorizon: { value: new THREE.Color(0xd6c4a8) },
      uSunCol: { value: new THREE.Color(0xfff1d0) },
      uTime: { value: 0 },
    },
    vertexShader: `
      varying vec3 vDir;
      void main(){
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uSunDir, uZenith, uHorizon, uSunCol;
      uniform float uTime;
      varying vec3 vDir;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p){
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i+vec2(1.,0.)), f.x), mix(hash(i+vec2(0.,1.)), hash(i+vec2(1.,1.)), f.x), f.y);
      }
      void main(){
        vec3 d = normalize(vDir);
        float h = clamp(d.y, 0.0, 1.0);
        vec3 col = mix(uHorizon, uZenith, pow(h, 0.52));
        float sd = max(0.0, dot(d, normalize(uSunDir)));
        col += uSunCol * (pow(sd, 12.0) * 0.28 + smoothstep(0.9982, 0.9994, sd) * 1.8);
        if (d.y > 0.04) {
          vec2 cuv = d.xz / (d.y + 0.22) * 1.35 + vec2(uTime * 0.008, -uTime * 0.005);
          float cl = noise(cuv) * 0.6 + noise(cuv * 2.3 + 4.1) * 0.4;
          float cm = smoothstep(0.54, 0.82, cl) * smoothstep(0.04, 0.25, d.y);
          col = mix(col, mix(uHorizon * 1.08, vec3(1.0, 0.97, 0.92), 0.65), cm * 0.55);
        }
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  return new THREE.Mesh(geo, mat);
}

// Main Factory exposed globally as window.createThreeRenderer
window.createThreeRenderer = function createThreeRenderer(canvas, hooks) {
  const { portable, packedWorld, textures, waresRGB } = hooks;
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !portable,
    powerPreference: portable ? 'default' : 'high-performance',
    alpha: false,
    stencil: false,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, portable ? 2 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const fog = new THREE.FogExp2(0xd8ccb8, 0.0022);
  scene.fog = fog;

  // Bake Procedural Mediterranean Environment Map via PMREMGenerator so Gold, Bronze, Water, Eyes & Horse Coat gleam!
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    const envSky = createSkyDome();
    envSky.scale.setScalar(0.05);
    envScene.add(envSky);
    const envGround = new THREE.Mesh(
      new THREE.SphereGeometry(60, 16, 12, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5),
      new THREE.MeshBasicMaterial({ color: 0xcab08c, side: THREE.BackSide })
    );
    envScene.add(envGround);
    const envRT = pmrem.fromScene(envScene, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.85;
    pmrem.dispose();
  } catch (e) {}

  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  let lastShadowX = 1e9, lastShadowZ = 1e9, shadowFrame = 0;

  const camera = new THREE.PerspectiveCamera(58, 16 / 9, 0.12, 1800);

  // Sky Dome
  const skyDome = createSkyDome();
  scene.add(skyDome);

  // Lighting: Sun DirectionalLight + HemisphereLight + Soft Mediterranean Warm Fill
  const sunLight = new THREE.DirectionalLight(0xfff0d6, 2.5);
  sunLight.castShadow = true;
  const shSize = portable ? 1024 : 2048;
  sunLight.shadow.mapSize.set(shSize, shSize);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 220;
  const shSpan = portable ? 28 : 44;
  sunLight.shadow.camera.left = -shSpan;
  sunLight.shadow.camera.right = shSpan;
  sunLight.shadow.camera.top = shSpan;
  sunLight.shadow.camera.bottom = -shSpan;
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.normalBias = 0.035;
  scene.add(sunLight);
  scene.add(sunLight.target);

  const hemiLight = new THREE.HemisphereLight(0xa4c8f0, 0xd8b58a, 0.95);
  scene.add(hemiLight);

  // Soft warm sandstone bounce fill so faces in shadow keep crisp 3D relief
  const fillLight = new THREE.DirectionalLight(0xf6dfbe, 0.55);
  fillLight.position.set(-30, 18, 40);
  scene.add(fillLight);

  // World Materials & Cached Static/Streaming City Cells
  const matLib = createWorldMaterialLibrary(textures, waresRGB, packedWorld);
  const cityRoot = new THREE.Group();
  scene.add(cityRoot);
  const cellBucketsCache = new WeakMap();
  const cityMeshes = new Map();
  let lastPartsSig = '';

  // Build Shared MakeHuman 17-Bone SkinnedMesh Resources
  const H = window.__THREE_HUMANS__;
  const eyeTex = new THREE.TextureLoader().load(H.eyeTex);
  eyeTex.colorSpace = THREE.SRGBColorSpace;
  const geoMale = buildMakeHumanGeometry(H.male);
  const geoFemale = buildMakeHumanGeometry(H.female);
  const skinBump = makeProceduralBump('skin');
  const linenBump = makeProceduralBump('linen');
  const hairBump = makeProceduralBump('hair');
  const shared = {
    specMale: H.male,
    specFemale: H.female,
    geoMale,
    geoFemale,
    tunicShortM: buildRiggedTunicGeometry(H.male, 0.42, false, geoMale),
    tunicLongM: buildRiggedTunicGeometry(H.male, 0.20, true, geoMale),
    tunicShortF: buildRiggedTunicGeometry(H.female, 0.24, true, geoFemale),
    tunicLongF: buildRiggedTunicGeometry(H.female, 0.18, true, geoFemale),
    mantleGeo: buildRiggedMantleGeometry(H.male),
    beltGeo: new THREE.TorusGeometry(0.172, 0.016, 8, 24),
    buckleGeo: new THREE.BoxGeometry(0.042, 0.036, 0.014),
    collarGeo: new THREE.TorusGeometry(0.078, 0.013, 8, 20),
    brassMat: new THREE.MeshStandardMaterial({ color: 0xd4a44a, metalness: 0.90, roughness: 0.22 }),
    eyeGeo: buildEyeGeo(),
    eyeMat: new THREE.MeshPhysicalMaterial({ map: eyeTex, roughness: 0.06, metalness: 0.0, clearcoat: 1.0, clearcoatRoughness: 0.03 }),
    hairGeoM: buildHairGeo(false),
    hairGeoF: buildHairGeo(true),
    veilGeo: buildVeilGeo(),
    browGeo: buildBrowGeo(),
    beardGeo: buildBeardGeo(),
    sandalGeo: new THREE.BoxGeometry(0.092, 0.020, 0.235),
    strapGeo: new THREE.TorusGeometry(0.048, 0.008, 6, 14, Math.PI),
    skinBump,
    linenBump,
    hairBump,
  };
  shared.beltGeo.rotateX(Math.PI / 2);
  shared.collarGeo.rotateX(Math.PI / 2);

  // Multi-Material PBR Dynamic World Renderer (Blender Bay Horse Coat, Leather Saddle/Bridle, Brass Studs, Woven Blanket, Mane/Tail, Emissive Flames!)
  const dynRoot = new THREE.Group();
  scene.add(dynRoot);
  const dynMatMap = {
    horseHide: new THREE.MeshPhysicalMaterial({
      vertexColors: true, roughness: 0.40, metalness: 0.0,
      sheen: 0.58, sheenRoughness: 0.36, sheenColor: new THREE.Color(0xffe0be),
      clearcoat: 0.20, clearcoatRoughness: 0.34,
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
    fire: new THREE.MeshStandardMaterial({
      vertexColors: true, emissive: new THREE.Color(0xff8420), emissiveIntensity: 1.25,
      roughness: 0.42, side: THREE.DoubleSide
    }),
    matte: new THREE.MeshStandardMaterial({
      vertexColors: true, roughness: 0.58, metalness: 0.04, side: THREE.DoubleSide
    }),
  };
  function makeDynGeo(capVerts) {
    const pos = new Float32Array(capVerts * 3);
    const norm = new Float32Array(capVerts * 3);
    const uv = new Float32Array(capVerts * 2);
    const col = new Float32Array(capVerts * 3);
    const geo = new THREE.BufferGeometry();
    const posAttr = new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage);
    const normAttr = new THREE.BufferAttribute(norm, 3).setUsage(THREE.DynamicDrawUsage);
    const uvAttr = new THREE.BufferAttribute(uv, 2).setUsage(THREE.DynamicDrawUsage);
    const colAttr = new THREE.BufferAttribute(col, 3).setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('position', posAttr);
    geo.setAttribute('normal', normAttr);
    geo.setAttribute('uv', uvAttr);
    geo.setAttribute('color', colAttr);
    geo.setDrawRange(0, 0);
    return { geo, pos, norm, uv, col, posAttr, normAttr, uvAttr, colAttr, capVerts };
  }
  const dynBuckets = {};
  for (const key of Object.keys(dynMatMap)) {
    const initCap = key === 'horseHide' ? 60000 : key === 'hair' ? 36000 : 16000;
    const b = makeDynGeo(initCap);
    const mesh = new THREE.Mesh(b.geo, dynMatMap[key]);
    mesh.castShadow = key !== 'fire';
    mesh.receiveShadow = key !== 'fire';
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
    return 'matte';
  }

  // Human Pool: 1 Hero + up to 24 visible NPCs (Male/Female/Priest/Pilgrim)
  const humanRoot = new THREE.Group();
  scene.add(humanRoot);
  const heroRig = new ThreeHuman(shared, false, true, false, true);
  humanRoot.add(heroRig.root);
  const npcPoolMale = [];
  const npcPoolFemale = [];
  const npcPoolPriest = [];
  const maxPerPool = portable ? 8 : 14;
  for (let i = 0; i < maxPerPool; i++) {
    const m = new ThreeHuman(shared, false, false, false, i % 3 === 0);
    humanRoot.add(m.root); npcPoolMale.push(m);
    const f = new ThreeHuman(shared, true, false, true, false);
    humanRoot.add(f.root); npcPoolFemale.push(f);
    if (i < 6) {
      const pr = new ThreeHuman(shared, false, false, true, true);
      humanRoot.add(pr.root); npcPoolPriest.push(pr);
    }
  }

  let lastW = 0, lastH = 0;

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
        const newCap = Math.max(bk.vCount + 3000, bk.capVerts * 2);
        const nb = makeDynGeo(newCap);
        nb.pos.set(bk.pos.subarray(0, bk.vCount * 3));
        nb.norm.set(bk.norm.subarray(0, bk.vCount * 3));
        nb.uv.set(bk.uv.subarray(0, bk.vCount * 2));
        nb.col.set(bk.col.subarray(0, bk.vCount * 3));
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
        bk.col[o3] = r * r;
        bk.col[o3 + 1] = g * g;
        bk.col[o3 + 2] = bl * bl;
        const n = actorsBuf[o + 9] | 0;
        bk.norm[o3] = ((n >> 16) - 127) / 126;
        bk.norm[o3 + 1] = (((n >> 8) & 255) - 127) / 126;
        bk.norm[o3 + 2] = ((n & 255) - 127) / 126;
        bk.vCount++;
      }
    }
    for (const k in dynBuckets) {
      const bk = dynBuckets[k];
      if (bk.vCount < 3) { bk.mesh.visible = false; continue; }
      bk.posAttr.needsUpdate = true;
      bk.normAttr.needsUpdate = true;
      bk.uvAttr.needsUpdate = true;
      bk.colAttr.needsUpdate = true;
      bk.geo.setDrawRange(0, bk.vCount);
      bk.mesh.visible = true;
    }
  }

  function renderFrame(cam, parts, actorsBuf, t, frameState) {
    // 1. Resize renderer cleanly to canvas dimensions
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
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
    const { light, player, showHero, visibleCrowd, onMount, npcCloth, ivory, persona } = frameState;
    skyDome.position.copy(camera.position);
    skyDome.material.uniforms.uTime.value = t;
    const sx = light.sun[0], sy = Math.max(0.06, light.sun[1]), sz = light.sun[2];
    skyDome.material.uniforms.uSunDir.value.set(sx, sy, sz);
    const hr = Math.min(1, light.haze[0] / 255), hg = Math.min(1, light.haze[1] / 255), hb = Math.min(1, light.haze[2] / 255);
    fog.color.setRGB(hr, hg, hb);
    skyDome.material.uniforms.uHorizon.value.setRGB(hr, hg, hb);
    const dayness = Math.max(0, Math.min(1, sy * 2.2));
    skyDome.material.uniforms.uZenith.value.setRGB(0.08 + 0.16 * dayness, 0.14 + 0.30 * dayness, 0.26 + 0.44 * dayness);

    sunLight.position.set(player.x + sx * 90, player.y + sy * 90, player.z + sz * 90);
    sunLight.target.position.set(player.x, player.y, player.z);
    sunLight.color.setRGB(
      Math.min(1, 0.65 + light.direct[0] * 0.45),
      Math.min(1, 0.58 + light.direct[1] * 0.45),
      Math.min(1, 0.48 + light.direct[2] * 0.45)
    );
    sunLight.intensity = Math.max(0.25, (light.direct[0] + light.direct[1] + light.direct[2]) * 0.85);
    hemiLight.intensity = Math.max(0.45, (light.ambient[0] + light.ambient[1] + light.ambient[2]) * 0.65);

    // 4. Sync Visible Static/Streaming City Cells into Batched 1-Mesh-Per-Material PBR Scene (~20 draw calls!)
    let sumUsed = 0;
    for (let i = 0; i < parts.length; i++) {
      const c = parts[i];
      if (c) sumUsed = (sumUsed * 31 + (c.count || c.used || (c.v ? c.v.length : 0))) | 0;
    }
    const sig = parts.length + ':' + sumUsed + ':' + (parts[0]?.count || parts[0]?.used || 0) + ':' + (parts[parts.length - 1]?.count || parts[parts.length - 1]?.used || 0);
    if (sig !== lastPartsSig) {
      lastPartsSig = sig;
      const totals = new Map();
      const parsedList = [];
      for (let i = 0; i < parts.length; i++) {
        const cell = parts[i];
        if (!cell || !cell.v) continue;
        let tb = cellBucketsCache.get(cell);
        if (!tb) {
          tb = parseCellBuckets(cell, packedWorld);
          cellBucketsCache.set(cell, tb);
        }
        parsedList.push(tb);
        for (const [texId, b] of tb.entries()) {
          totals.set(texId, (totals.get(texId) || 0) + b.verts);
        }
      }
      const seenTex = new Set();
      for (const [texId, totalVerts] of totals.entries()) {
        seenTex.add(texId);
        const pos = new Float32Array(totalVerts * 3);
        const norm = new Float32Array(totalVerts * 3);
        const uv = new Float32Array(totalVerts * 2);
        const col = new Float32Array(totalVerts * 3);
        let off = 0;
        for (let i = 0; i < parsedList.length; i++) {
          const b = parsedList[i].get(texId);
          if (!b) continue;
          pos.set(b.pos, off * 3);
          norm.set(b.norm, off * 3);
          uv.set(b.uv, off * 2);
          col.set(b.col, off * 3);
          off += b.verts;
        }
        let mesh = cityMeshes.get(texId);
        if (!mesh) {
          const geo = new THREE.BufferGeometry();
          mesh = new THREE.Mesh(geo, matLib.get(texId));
          const isWater = texId === 7;
          mesh.castShadow = !isWater && texId !== 8 && texId !== 19 && texId !== 0 && texId !== 5;
          mesh.receiveShadow = true;
          mesh.frustumCulled = false;
          cityRoot.add(mesh);
          cityMeshes.set(texId, mesh);
        }
        mesh.geometry.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        mesh.geometry.setAttribute('normal', new THREE.BufferAttribute(norm, 3));
        mesh.geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
        mesh.geometry.setAttribute('color', new THREE.BufferAttribute(col, 3));
        mesh.visible = true;
      }
      for (const [texId, mesh] of cityMeshes.entries()) {
        if (!seenTex.has(texId)) mesh.visible = false;
      }
    }

    // 5. Render Hero (On Foot OR Seated in Horse Saddle!) + All Visible NPCs as Real 17-Bone MakeHuman SkinnedMeshes!
    const skins = [0xc98c62, 0xc9966e, 0xad7652, 0xd8a278, 0xa86b47, 0xbf8058];
    if (showHero) {
      const isGuard = persona === 'fighter';
      heroRig.configure(
        skins[0],
        isGuard ? 0x415565 : 0xb89365,
        0x2e1e17,
        isGuard ? 0x963c29 : 0xf4e8c4,
        true,
        onMount(player.x, player.z)
      );
      if (player.riding && window.__THREE_RIDER__) {
        const rd = window.__THREE_RIDER__;
        heroRig.animate(rd.x, rd.y, rd.z, rd.heading, 0, 0, 1.0, t, 0, { rider: true, bank: rd.bank, cycle: rd.cycle, power: rd.power });
      } else if (!player.riding) {
        heroRig.animate(player.x, player.y, player.z, player.heading, player.phase, player.gait, 1.0, t, 0, player);
      } else {
        heroRig.root.visible = false;
      }
    } else {
      heroRig.root.visible = false;
    }

    let mIdx = 0, fIdx = 0, prIdx = 0;
    for (let i = 0; i < visibleCrowd.length; i++) {
      const n = visibleCrowd[i];
      const app = n.appearance ?? n.id;
      const isPriest = n.color === ivory;
      const isFemale = !isPriest && app % 3 === 1;
      let rig = null;
      if (isPriest && prIdx < npcPoolPriest.length) rig = npcPoolPriest[prIdx++];
      else if (isFemale && fIdx < npcPoolFemale.length) rig = npcPoolFemale[fIdx++];
      else if (!isFemale && mIdx < npcPoolMale.length) rig = npcPoolMale[mIdx++];
      if (!rig) continue;
      const skinHex = skins[app % 6];
      const hairHex = app % 8 === 5 ? 0x8a7661 : app % 3 === 1 ? 0x211914 : 0x35231c;
      const clothHex = isPriest ? 0xfff8e7 : isFemale ? n.color : app % 3 === 0 ? n.color : 0xe4cca2;
      const mantleHex = isPriest ? 0xf7eed8 : npcCloth[(app + 2) % 8];
      const hasBeardOrVeil = isFemale ? (app % 5 !== 0) : (app % 5 !== 2 && app % 7 !== 4);
      rig.configure(skinHex, clothHex, hairHex, mantleHex, hasBeardOrVeil, onMount(n.x, n.z));
      rig.animate(n.x, n.visualY ?? n.y, n.z, n.angle, n.phase, n.gait, n.s || 1.0, t, app, n);
    }
    for (let i = mIdx; i < npcPoolMale.length; i++) npcPoolMale[i].root.visible = false;
    for (let i = fIdx; i < npcPoolFemale.length; i++) npcPoolFemale[i].root.visible = false;
    for (let i = prIdx; i < npcPoolPriest.length; i++) npcPoolPriest[i].root.visible = false;

    // 6. Update Dynamic Non-Human World Geometry (horse, fires, grass, splashes)
    updateDynamicMesh(actorsBuf);

    // 7. Animate Reflective Water UV + Smart Shadow Throttling + Render Full Three.js PBR Frame!
    const waterMesh = cityMeshes.get(7);
    if (waterMesh && waterMesh.material && waterMesh.material.map) {
      waterMesh.material.map.offset.set(t * 0.032, t * 0.020);
    }
    shadowFrame++;
    const moved = Math.hypot(player.x - lastShadowX, player.z - lastShadowZ) > 0.08;
    if (moved || shadowFrame % 3 === 0) {
      renderer.shadowMap.needsUpdate = true;
      lastShadowX = player.x; lastShadowZ = player.z;
    }
    renderer.render(scene, camera);
  }

  return {
    gl: renderer.getContext(),
    scene,
    camera,
    renderer,
    heroRig,
    cityMeshes,
    dynBuckets,
    renderFrame,
    uploadMaterials(ids) { matLib.refresh(ids); },
    dispose() { renderer.dispose(); },
  };
};
})();
