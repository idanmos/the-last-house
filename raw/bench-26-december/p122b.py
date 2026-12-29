B='/root/lh/v122/src/'
def ed(f,subs):
    s=open(B+f,encoding='utf8').read()
    for a,b in subs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(B+f,'w',encoding='utf8').write(s); print(f,len(s.encode()))
ed('engine/frame.js',[("    if (!doorMesh && window.__doorways && window.__doorways.length && cityMeshes.size) window.__doorMesh = doorMesh = buildDoorways(window.__doorways);",
"""    if (window.__doorways && window.__doorways !== doorsOf && cityMeshes.size) { // the list grows shorter when a street or the town kit takes old houses out
      doorsOf = window.__doorways; if (doorMesh) { scene.remove(doorMesh); doorMesh.geometry.dispose(); doorMesh.material.dispose(); doorMesh.dispose(); }
      window.__doorMesh = doorMesh = doorsOf.length ? buildDoorways(doorsOf) : null; }""")])
ed('city/facades.js',[("const list = window.__doorways, THREE = window.THREE; if (!list || !list.length || !window.__scene) return;","const list = window.__doorways, THREE = window.THREE; if (!list || !list.length && !count || !window.__scene) return;")])
ed('life/life.js',[("""    const THREE = window.THREE, scene = window.__scene, list = window.__doorways;
    if (!THREE || !scene || !list || !list.length || !window.__doorMesh) return;""",
"""    const THREE = window.THREE, scene = window.__scene, kit = window.__villageKit && window.__villageKit.jerusalem; // the doors of the houses that stand today (city/houses.js), and the old ones that are left
    if (!THREE || !scene || !kit || !window.__doorways) return;
    const list = window.__doorways.concat(kit.doors.map((d) => [d.x, d.y, d.z, 0, 0, d.nx, d.nz, 1.46, 2.4])); if (!list.length) return;""")])
# the old fronts of the western shops
ed('city/houses.js',[
("|| y < height(road, z) + 0.12) return false; const s = Math.sign(road - b[5][0]), f = s > 0 ? b[2] : b[0], o = (x - f) * s;","|| y < height(road, z) - 4) return false; const s = Math.sign(road - b[5][0]), f = s > 0 ? b[2] : b[0], o = (x - f) * s, up = y - height(road, z); if (up < 0.12 && !(s > 0 && WALL.has(id))) return false;"),
("return o < 0.02 || o < 1.8 && y > height(road, z) + 4.2 || o < 1 && (id !== 5 && OLD.has(id) || id === 28 || id === 5 && !(z > -343 && z < -338 && y < b[4] + 2)); }); // west: the stalls and their cloth stay",
 "return o < 0.02 || o < 1.8 && up > 4.2 || o < 1 && (WALL.has(id) || id === 28 || id === 29 || z < -356 && id !== 25 || id === 5 && !(z > -343 && z < -338 && y < b[4] + 2)); }); // west: the stalls and their cloth stay, without the ironwork of the old doors and the cloth on their walls"),
("OLD = new Set([0, 2, 4, 5, 16]);","OLD = new Set([0, 2, 4, 5, 16]), WALL = new Set([0, 2, 4, 16]);"),
])
