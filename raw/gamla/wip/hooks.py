# small edits outside the town's own files; run on a game tree
import sys
R=sys.argv[1]
def ed(f,pairs):
    p=R+'/src/'+f; s=open(p).read()
    for a,b in pairs:
        if b in s: continue
        assert s.count(a)==1,(f,a[:70],s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)
ed('city/avenue.js',[
 ("  async function textures() {","  let surf = null; const textures = () => surf ||= loadTextures().catch((e) => { surf = null; throw e; }); // once, also for towns that lay their own stones (stone-town-page.js)\n  A.surfaces = () => { THREE = window.THREE; return textures().then(() => U); };\n  async function loadTextures() {"),
])
ed('land/wild.js',[
 ("{ float yy = (P.y +","{ float gol = smoothstep(36000.0, 38500.0, P.z) * smoothstep(101500.0, 103500.0, P.x), yy = (P.y +"),
 ("base = mix(base, vec3(0.40, 0.355, 0.27) * (0.75 + 0.5 * sm), k * 0.75 *","base = mix(base, mix(vec3(0.40, 0.355, 0.27), vec3(0.15, 0.135, 0.118), gol) * (0.75 + 0.5 * sm), k * mix(0.75, 0.55, gol) *"),
])
import json,os
p=R+'/assets/land/sites.json'; s=open(p).read(); s=s.replace('gamla.js?v=1"','gamla.js?v=2"'); assert 'gamla.js?v=2"' in s; open(p,'w').write(s)
p=R+'/src/engine/sites/gamla-page.js'; os.path.exists(p) and os.remove(p)          # its text is now stone-town-page.js
