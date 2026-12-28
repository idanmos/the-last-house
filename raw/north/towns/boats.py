# one boat everywhere, and no tree without ground: run on a game tree of v117 or later (after boatjs.py)
import sys
R=sys.argv[1]
def ed(f,pairs):
    p=R+'/'+f; s=open(p).read()
    for a,b in pairs:
        if b in s: continue
        assert s.count(a)==1,(f,a[:70],s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)
import re
p=R+'/src/story/north.js'; s=open(p).read()
s=re.sub(r"for \(const \[geo, dx, dy, dz, c, cloth\] of window\.__boatParts\(THREE, true\)\) \{.*?g\.add\(m\); \} g\.position","g.add(...window.__boat(THREE, true)); g.position",s)
s=re.sub(r"n\.y = n\.visualY = g\.position\.y \+ (0\.25|window\.__boatFloor);","n.y = n.visualY = g.position.y + window.__boat.floor;",s).replace("window.__scene.remove(g); g.traverse((o) => o.geometry && o.geometry.dispose()); }","window.__scene.remove(g); }"); assert '__boatParts' not in s and '__boat.floor' in s; open(p,'w').write(s)
p=R+'/src/engine/sites/city-plan.js'; s=open(p).read()
if '__boat.at' not in s: s,n=re.subn(r"const \[bx, , bz\] = V\(len \* 0\.55.*?if \(window\.__boatParts\) for \(let k = 0; k < 4; k\+\+\) \{.*?grp\.add\(o\); \} \}",lambda _:"for (let t = len - 7, k = 0; t > 7 && k < 4; t -= 11) for (const s of [-1]) { const sail = k % 2 === 1, [x, , z] = V(t, s * (w / 2 + (sail ? 1.7 : 3)), 0), boat = k < 4 ? window.__boat.at(THREE, x, z, Math.atan2(-(B[2] - A[2]), B[0] - A[0]), sail) : []; if (boat.length) { grp.add(...boat); k++; } } /* from the deep end, on the side without rubble */",s); assert n==1
assert '__boatParts' not in s and '__boat.at' in s; open(p,'w').write(s)
ed('src/engine/sites/stone-town-page.js',[
 ("by.has(k) || by.set(k, []); by.get(k).push([E, (y ?? groundAt(E, N)) - .06, -N, s, R() * 6.28]); }","const g = y ?? (r => r === null ? null : r - yOff)(window.__root(X0 + N, Z0 + E)); if (g === null) continue; by.has(k) || by.set(k, []); by.get(k).push([E, g - .06, -N, s, R() * 6.28]); } // a pot or a bed on a floor names its height; a tree on the land asks for the ground"),
])
p=R+'/src/engine/sites/site-kit.js'; s=open(p).read()
if 'shared/boat.js' not in s: s,n=re.subn(r"  // A fishing boat after the hull found at Ginosar.*?\n    return O; \};",lambda _:"//@include shared/boat.js\n//@include shared/plant.js",s,flags=re.S); assert n==1; open(p,'w').write(s)
ed('src/engine/sites/stream.js',[("mm.compose(new THREE.Vector3(p[2], p[3] - 0.05, p[4])","const foot = window.__root(p[2], p[4]); mm.compose(new THREE.Vector3(p[2], (foot !== null && Math.abs(foot - p[3]) < 1.2 ? foot : p[3]) - 0.05, p[4])")]) # those in pots and on terraces keep their own height
p=R+'/src/life/life.js'; s=open(p).read()
if 'no field stands in the sea' not in s: s=s.replace("const flatAt = (x, z, y) => { const h = window.__regions.heightAt; return ","const flatAt = (x, z, y) => { const h = window.__regions.heightAt; return y > window.__seaAt(x, z) + 0.8 && ").replace("  const flatAt","  // no field stands in the sea\n  const flatAt",1); assert s.count('__seaAt(x, z) + 0.8')==1; open(p,'w').write(s)
ed('src/land/terrain.js',[("const [px, pz] = toGame(x + ox, z + oz); if (onRoad(px, pz, 8)) continue;","const [px, pz] = toGame(x + ox, z + oz); if (onRoad(px, pz, 8) || dem + yOff < seaAt(px, pz) + 0.5) continue; // not on the road, not in the water")])
# the surf breaks along the shore line only: over a flat shallow floor (a harbour) it used to lie in white blots
ed('src/land/country.js',[("float fo = smoothstep(0.75, 0.05, depth + 0.35 * nd(q * 0.9 + uT * 0.12).x + 0.2 * sin(uT * 0.7 + q.x * 0.05)) * smoothstep(0.35, 0.75, nd(q * 2.6 + uT * 0.2).x) * smoothstep(300.0, 60.0, dist) * uFoam;",
"""vec2 px = 1.0 / vec2(textureSize(tD, 0)); float gr = length(vec2(texture2D(tD, vUv + vec2(px.x, 0.0)).r - texture2D(tD, vUv - vec2(px.x, 0.0)).r, texture2D(tD, vUv + vec2(0.0, px.y)).r - texture2D(tD, vUv - vec2(0.0, px.y)).r)) * 31.875 / 120.0, shore = depth / max(gr, 0.002); // metres to the shore line, from the depth and the slope of the floor
        float fo = smoothstep(7.0, 0.5, shore + 3.0 * nd(q * 0.35 + uT * 0.1).x + 2.0 * sin(uT * 0.7 + q.x * 0.05)) * smoothstep(0.004, 0.012, gr) * smoothstep(0.3, 0.8, 0.6 * nd(q * 3.1 + uT * 0.25).x + 0.4 * nd(q * 7.3 - uT * 0.2).x) * smoothstep(300.0, 60.0, dist) * uFoam;""")])
