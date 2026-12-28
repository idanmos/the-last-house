# four corrections of the shared engine (stone-town-page.js) found with Yodfat and Magdala; run on a game tree
import sys,re
f=sys.argv[1]+'/src/engine/sites/stone-town-page.js'; s=open(f).read()
def r(a,b):
    global s
    if b in s: return
    assert s.count(a)==1,(a[:70],s.count(a)); s=s.replace(a,b)
# the slopes take their colour from the coarse tile under the town: the fine ring may still be empty, and then they turned black
r("if (o.isMesh && o.geometry.attributes.aW && (!look || o.geometry.boundingSphere === null)) look = o;","if (!o.isMesh || !o.geometry.attributes.aW || o.geometry.attributes.color.array.constructor !== Float32Array) return; o.geometry.boundingBox || o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox; if (!look || X0 >= b.min.x && X0 <= b.max.x && Z0 >= b.min.z && Z0 <= b.max.z) look = o;")
r("lc = look.geometry.attributes.color.array, m = Math.sqrt(lc.length / 4) | 0, cl = look.geometry.attributes.position.array[m * 3] - look.geometry.attributes.position.array[0], hf = cl * (m - 1) / 2, ox = X0 - look.position.x, oz = Z0 - look.position.z;","lc = look.geometry.attributes.color, avg = [0, 1, 2].map((k) => { let t = 0; for (let i = 0; i < lc.count; i++) t += lc.array[i * lc.itemSize + k]; return t / lc.count * 255; });")
if 'avg[2]' not in s: s,n=re.subn(r"const a = clamp\(Math\.round\(\(Nn \+ ox.*?C\[i \* 4 \+ 2\] = lc\[k \+ 2\];","C[i * 4] = avg[0]; C[i * 4 + 1] = avg[1]; C[i * 4 + 2] = avg[2];",s); assert n==1
# and their light from the height field: slivers of the thinned mesh looked like cliffs
r("q[i * 3] = -N[v * 3 + 2]; q[i * 3 + 1] = N[v * 3 + 1]; q[i * 3 + 2] = N[v * 3];","{ const a = V[v * 3], b = V[v * 3 + 1], at = (u, w) => T.height[clamp(w, 0, nj - 1) * ni + clamp(u, 0, ni - 1)] / 50, sx = (at(a + 4, b) - at(a - 4, b)) / (8 * gs), sn = (at(a, b + 4) - at(a, b - 4)) / (8 * gs), L = Math.hypot(sx, 1, sn); q[i * 3] = -sn / L; q[i * 3 + 1] = 1 / L; q[i * 3 + 2] = -sx / L; }")
# no grass on a ramp of fresh earth
r("if (!mine(gx, gz)) return 99; const g = T.head.grid, [a, b] = cell(gz - Z0, gx - X0)","if (!mine(gx, gz)) return 99; if (footAt(gz - Z0, gx - X0) > groundAt(gz - Z0, gx - X0) + .2) return -1; const g = T.head.grid, [a, b] = cell(gz - Z0, gx - X0)")
# a town may name its own north
r("kit.north = [X0 + ARRIVE[1] + 6, Z0 + ARRIVE[0]];","kit.north ||= [X0 + ARRIVE[1] + 6, Z0 + ARRIVE[0]];")
open(f,'w').write(s)
