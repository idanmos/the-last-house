# lighter and quicker towns: run on a game tree
import sys
f=sys.argv[1]+'/src/engine/sites/stone-town-page.js'; s=open(f).read()
def r(a,b):
    global s
    if b in s: return
    assert s.count(a)==1,(a[:80],s.count(a)); s=s.replace(a,b)
# trees: full leaves near, lighter ones further off, as the city does (facades.js)
r("const by = new Map(), R = rng(66); for (const [t, E, N, y, s] of T.head.plants)","const by = new Map(), R = rng(66); woods.length = 0; for (const [t, E, N, y, s] of T.head.plants)")
i=s.index("    const q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), m4 = new THREE.Matrix4(); for (const [k, list] of by) {"); j=s.index("\n",i)
s=s[:i]+"""    const q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0); for (const [k, list] of by) { const ms = list.map((p) => ({ x: p[0], z: p[2], m: new THREE.Matrix4().compose(new THREE.Vector3(p[0], p[1], p[2]), q.setFromAxisAngle(up, p[4]), new THREE.Vector3(p[3], p[3], p[3])) }));
      [phone ? Tr.vegLow : Tr.vegGeo, Tr.vegLow, Tr.vegFar].forEach((S, lod) => { const geo = S[k / 3 | 0]?.[k % 3]; if (!geo || phone && !lod) return; const im = new THREE.InstancedMesh(geo, Tr.vegMats, list.length); im.castShadow = lod < 2; im.receiveShadow = true; im.frustumCulled = false; im.count = 0; im.name = TOWN.id + ' trees'; root.add(im); im.updateMatrixWorld(true); woods.push({ im, ms, lod }); }); } }
  const woods = []; function wood(x, z) { const d = window.__detail ?? (phone ? .6 : 1), near = phone ? 0 : 30 + 40 * d, mid = phone ? 30 + 60 * d : 220, band = [[0, near], [near, mid], [mid, 1e9]]; for (const w of woods) { let n = 0; for (const t of w.ms) { const q = Math.hypot(t.x - x, t.z - z); if (q >= band[w.lod][0] && q < band[w.lod][1]) w.im.setMatrixAt(n++, t.m); } w.im.count = n; w.im.visible = n > 0; w.im.instanceMatrix.needsUpdate = true; } }"""+s[j:]
r("lx = x; lz = z; place(x, z); }","lx = x; lz = z; place(x, z); wood(x, z); }")
# walls with a drawn pattern end nearer, and the things inside houses too
r("Rw = phone ? 30 + 60 * d : 150,","Rw = phone ? 30 + 60 * d : 60 + 50 * d,")
r("RN = phone ? 7 + 7 * d : 45;","RN = phone ? 7 + 7 * d : 12 + 14 * d;")
r("inside ? (phone ? 14 + 14 * d : 45)","inside ? (phone ? 14 + 14 * d : 34)")
# the data and the street's pictures are asked for at once, the land gets its new shape first, and the stones are laid while the pictures arrive
r("async function start() { const tm","let data = null; const early = () => data ||= unpack('open', { url: dataAt() }).catch((e) => { data = null; throw e; });\n  async function start() { const tm")
r("T = await unpack('open', { url: dataAt() }); mark('data'); await textures(); mark('textures');","let pictures = false; const tex = textures(); tex.catch(() => 0).then(() => { pictures = true; }); T = await early(); mark('data');\n    const under = () => { let ok = false; window.__regions.group.traverse((o) => { if (ok || !o.isMesh || !o.geometry.attributes.aW || o.geometry.attributes.color.array.constructor !== Float32Array) return; o.geometry.boundingBox || o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox; ok = X0 >= b.min.x && X0 <= b.max.x && Z0 >= b.min.z && Z0 <= b.max.z; }); return ok; };\n    for (let i = 0; i < 200 && !under(); i++) await new Promise((q) => setTimeout(q, 50)); mark('land there'); // the slopes take their colour from the land's own tile")
r("ground(); mark('ground'); await rest(); things();","root.visible = false; ground(); mark('ground'); shape(); mark('land'); await rest(); things();")
r("mark('cells'); root.visible = false; if (G.slopes) G.slopes.visible = false; const seeds","mark('cells'); { const pl = player(), at = pl && Math.hypot(pl.x - SITE[0], pl.z - SITE[1]) < 3 ? [ARRIVE[0], -ARRIVE[1]] : pl ? [pl.z - Z0, X0 - pl.x] : null; do { if (at && Math.hypot(...at) < 900) stream(...at); await new Promise((q) => setTimeout(q, 60)); } while (!pictures); await tex; } mark('textures'); const seeds")
i=s.index("    const P = window.__landPatches ||= [], g = T.head.grid"); j=s.index(" mark('land');\n",i); shape=s[i:j].strip(); s=s[:i]+s[j+len(" mark('land');\n"):]
r("  let data = null; const early","  function shape() { const L = window.__landPatches ||= []; for (let i = L.length - 1; i >= 0; i--) if (L[i].id === TOWN.id) L.splice(i, 1);\n    "+shape+" }\n  let data = null; const early")
r("(window.__frameFX || (window.__frameFX = [])).push((t, camera, pl, dayness, light) => { if (dead) return;","(window.__frameFX || (window.__frameFX = [])).push((t, camera, pl, dayness, light) => { if (dead) return; if (!data && !begun && Math.hypot(pl.x - X0, pl.z - Z0) < 6000) early().catch(() => 0);")
# on an arrival the curtain makes the shaders after us, so the samples must stay until it has opened
r("seeds.forEach((m) => root.remove(m)); clock = performance.now();","{ const off = () => window.__arriving ? setTimeout(off, 500) : seeds.forEach((m) => root.remove(m)); off(); } clock = performance.now();")
open(f,'w').write(s)
