# test copy of the run-time stones engine for one town, until the shared engine is ready.  python3 mkjs.py yodfat
import sys,re
CF=dict(yodfat=dict(la=32.83227,lo=35.27762,arrive=[-20.5,-92,3.1],bits="({siege:2,breach:4})[s]||1",out=4,soil='vec3(0.40, 0.315, 0.225), vec3(0.33, 0.26, 0.185)'),magdala=dict(la=32.8253,lo=35.5163,arrive=[-2,-10,3.1],bits="({war:2})[s]||1",out=9,soil='vec3(0.33, 0.26, 0.19), vec3(0.27, 0.215, 0.16)'))
S='/mnt/project-files/game/src/engine/sites/'
def make(t):
    c=CF[t]; w=open(S+'gamla.js').read(); g=open(S+'gamla-page.js').read()
    def r(s,a,b): assert a in s,a; return s.replace(a,b)
    w=r(w,"on = (q) => !q.state || q.state === state","on = (q) => !q.state || (q.state & state)")
    g=r(g,"32.9019",str(c['la'])); g=r(g,"35.7406",str(c['lo']))
    g=r(g,"B[i + 5] !== state","!(B[i + 5] & state)"); g=r(g,"F[i + 12] !== state","!(F[i + 12] & state)"); g=r(g,"A[i + 9] !== state","!(A[i + 9] & state)")
    g=r(g,"mine = (x, z) => !dead && T && Math.abs(x - X0) < 270 && z > Z0 - 445 && z < Z0 + 220","mine = (x, z) => { if (dead || !T) return false; const g = T.head.grid, a = z - Z0 - g[0], b = x - X0 - g[1]; return a > 0 && b > 0 && a < g[3] * g[2] && b < g[4] * g[2]; }")
    g=r(g,"if (g === null || state !== 2) return g;","if (g === null || !r || !(r.state & state)) return g;"); g=r(g,"(t <= 0 ? 4.2 : 1.3)","(t <= 0 ? r.w[0] : r.w[1])")
    g=re.sub(r"for \(const \[k, v\] of Object\.entries\(T\.head\.kit\)\) kit\[k\] = \[X0 \+ v\[1\], Z0 \+ v\[0\]\]; kit\.folk = \{[^}]*\}; kit\.north = [^;]*;","const pl = (v) => Array.isArray(v[0]) ? v.map(pl) : v.length > 2 && k0 !== 'boats' ? [X0 + v[1], Z0 + v[0], v[2] + yOff] : v.length > 2 ? [X0 + v[1], Z0 + v[0], v[2]] : [X0 + v[1], Z0 + v[0]]; let k0; for (const [k, v] of Object.entries(T.head.kit)) { k0 = k; kit[k] = pl(v); } kit.comps = []; kit.doors = []; kit.wells ||= []; kit.folk = { x: kit.mid[0], z: kit.mid[1], r: 260, n: 90 };",g)
    assert "k0 !== 'boats'" in g
    g=r(g,"window.__siteState && window.__siteState.gamla === 'breached' ? 2 : 1","((s) => "+c['bits']+")((window.__siteState || {}).gamla)"); g=r(g,"st === 2 ? 0 : 90","st >= %d ? 0 : 90"%c['out']); g=r(g,"out = state === 2","out = state >= %d"%c['out'])
    g=re.sub(r"ARRIVE = \[[^\]]*\], SITE = \[[^;]*?94370\]","ARRIVE = %s, SITE = [X0, Z0]"%c['arrive'],g); assert "SITE = [X0, Z0]" in g
    g=r(g,"if (o.isMesh && o.geometry.attributes.aW && (!look || o.geometry.boundingSphere === null)) look = o;","if (!o.isMesh || !o.geometry.attributes.aW || o.geometry.attributes.color.array.constructor !== Float32Array) return; o.geometry.boundingBox || o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox; if (!look || X0 >= b.min.x && X0 <= b.max.x && Z0 >= b.min.z && Z0 <= b.max.z) look = o;") # the coarse tile the town stands on: the finer rings may still be empty
    g=r(g,"lc = look.geometry.attributes.color.array, m = Math.sqrt(lc.length / 4) | 0, cl = look.geometry.attributes.position.array[m * 3] - look.geometry.attributes.position.array[0], hf = cl * (m - 1) / 2, ox = X0 - look.position.x, oz = Z0 - look.position.z;","lc = look.geometry.attributes.color, avg = [0, 1, 2].map((k) => { let s = 0; for (let i = 0; i < lc.count; i++) s += lc.array[i * lc.itemSize + k]; return s / lc.count * 255; });")
    g=re.sub(r"const a = clamp\(Math\.round\(\(Nn \+ ox.*?C\[i \* 4 \+ 2\] = lc\[k \+ 2\];","C[i * 4] = avg[0]; C[i * 4 + 1] = avg[1]; C[i * 4 + 2] = avg[2];",g); assert 'avg[2]' in g
    g=r(g,"vec3(0.27, 0.20, 0.135), vec3(0.21, 0.16, 0.115)",c['soil'])
    g=r(g,"q[i * 3] = -N[v * 3 + 2]; q[i * 3 + 1] = N[v * 3 + 1]; q[i * 3 + 2] = N[v * 3];","{ const a = V[v * 3], b = V[v * 3 + 1], at = (u, w) => T.height[clamp(w, 0, nj - 1) * ni + clamp(u, 0, ni - 1)] / 50, sx = (at(a + 4, b) - at(a - 4, b)) / (8 * gs), sn = (at(a, b + 4) - at(a, b - 4)) / (8 * gs), L = Math.hypot(sx, 1, sn); q[i * 3] = -sn / L; q[i * 3 + 1] = 1 / L; q[i * 3 + 2] = -sx / L; }") # the slope itself: slivers of the thinned mesh would look like cliffs
    g=r(g,"if (!mine(gx, gz)) return 99; const g = T.head.grid, [a, b] = cell(gz - Z0, gx - X0)","if (!mine(gx, gz)) return 99; if (footAt(gz - Z0, gx - X0) > groundAt(gz - Z0, gx - X0) + .2) return -1; const g = T.head.grid, [a, b] = cell(gz - Z0, gx - X0)") # no grass on the fresh earth of the bank
    o=w.replace('//@include engine/sites/gamla-page.js',g).replace("'^col|","'^col|"); o=re.sub(r'__gamla\b','__'+t,o); o=re.sub(r"\.gamla\b",'.'+t,o); o=o.replace("'gamla'","'"+t+"'").replace('gamla.txt',t+'.txt').replace("'gamla ","'"+t+" ")
    return o
if __name__=='__main__':
    for t in sys.argv[1:]:
        o=make(t); open('/tmp/dist9/'+t+'.js','w').write(o); open('/tmp/dist9/'+t+'.txt','w').write(open(t+'/'+t+'.txt').read()); print(t,len(o))
