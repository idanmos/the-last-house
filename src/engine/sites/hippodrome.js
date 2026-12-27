  // Judean village of the 1st century, after excavated rural sites (Qiryat Sefer, Khirbet Badd Isa, Gamla, Kefar Hananya):
  // family compounds of fieldstone rooms round a shared courtyard, flat beam-and-earth roofs with a parapet (Deut. 22:8),
  // an outside stair to the roof, a bread oven (tabun) and a cistern in the yard; lanes between compounds follow the contour;
  // at the edge a threshing floor and an olive press. Each compound holds about three households.
  // Greek and Roman towns (Sebaste, Antipatris, Lydda's gentile quarter...) use the same compounds with tiled gable roofs
  // and lime-washed walls, a market square with a stoa, and, for a town, a circuit wall with towers.
  // Jericho, Tell es-Samarat (Netzer): a 315 x 85 m race course running north-south, closed by walls, with a theatre at its
  // north end whose cavea faces the track, and behind it on an artificial mound a large peristyle building (70 x 70 m).
  function buildHippodrome(grp, add, ring, H, cx, cz) {
    const lowAt = (pts) => { let hi = -1e9; for (const [x, z] of pts) { const y = H(x, z); if (y == null) return null; hi = Math.max(hi, y); } return hi; }; // levelled at its highest ground
    const sx = cx - 13 - 157.5, pts = []; for (let i = 0; i <= 6; i++) for (const v of [-42, 0, 42]) pts.push([sx - 157 + i * 52, cz + v]);
    const y0 = lowAt(pts); if (y0 == null) return null;
    const SAND = [0.58, 0.48, 0.34], WALL = C.ashlar, LIME = C.lime;
    const fl = add(stoneBox(315, 1.2, 85), sx, y0 - 0.3, cz, SAND); fl.userData.soil = true; // the track
    curFloors.push({ t: 'q', x: sx, z: cz, hw: 157.5, hd: 42.5, c: 1, s: 0, y: y0 + 0.3 });
    const front = add(stoneBox(15, 1.2, 85), cx - 6, y0 - 0.3, cz, SAND); front.userData.soil = true; // between the track and the theatre
    curFloors.push({ t: 'q', x: cx - 6, z: cz, hw: 7.5, hd: 42.5, c: 1, s: 0, y: y0 + 0.3 }, { t: 'd', x: cx + 0.5, z: cz, r: 13.5, y: y0 + 0.3 });
    stair(add, H, sx - 157.5, cz, y0 + 0.3, -1, 0, 11, WALL); // out through the south gate
    for (const sd of [-1, 1]) add(stoneBox(315, 4, 1.6), sx, y0 + 2, cz + sd * 43.3, WALL); // long walls
    for (const sd of [-1, 1]) add(stoneBox(1.6, 4, 37), sx - 158.3, y0 + 2, cz + sd * 24.5, WALL); // south wall with the gate
    add(stoneBox(1.4, 0.9, 200), sx, y0 + 0.75, cz, LIME); // the spina down the middle
    for (const u of [-100, 100]) add(new THREE.CylinderGeometry(0.9, 1.1, 4.5, 12), sx + u, y0 + 2.6, cz, LIME); // turning posts
    for (let k = 0; k < 12; k++) ring(13 + k * 2.1, 13 + (k + 1) * 2.1, -Math.PI / 2, Math.PI / 2, y0 - 4, 0.75 * (k + 1) + 4, LIME); // the cavea, founded below the lowest ground
    ring(13 + 12 * 2.1, 13 + 12 * 2.1 + 1.4, -Math.PI / 2, Math.PI / 2, y0 - 4, 13 + 2.2, WALL); // back wall of the cavea
    const orch = add(stoneBox(26, 0.4, 26), cx + 0.5, y0 + 0.12, cz, [0.82, 0.78, 0.7]); orch.geometry.userData.box = null;
    // the artificial mound and the building on it
    const mx = cx + 13 + 27 + 2 + 38, top = y0 + 8;
    const mound = add(stoneBox(78, 8.4, 78), mx, y0 + 3.8, cz, C.earth); mound.userData.soil = true; curCols.pop(); // one walks on it
    curFloors.push({ t: 'q', x: mx, z: cz, hw: 39, hd: 39, c: 1, s: 0, y: top }); stair(add, H, mx - 36.8, cz + 39, top, 0, 1, 3, WALL);
    for (const [u, v, w, d] of [[0, -34, 70, 1.4], [0, 34, 70, 1.4], [34, 0, 1.4, 66.6], [-34, -21, 1.4, 25], [-34, 21, 1.4, 25]]) add(stoneBox(w, 6, d), mx + u, top + 3, cz + v, WALL, 0, C.earth);
    for (const [u, v, w, d] of [[0, -27, 54, 12], [0, 27, 54, 12], [27, 0, 12, 42]]) { const r = add(stoneBox(w, 0.35, d), mx + u, top + 6, cz + v, C.earth); r.geometry.userData.box = null; } // roofed wings
    for (let k = -4; k <= 4; k++) for (const [u, v] of [[k * 4.2, -19], [k * 4.2, 19], [-19, k * 4.2], [19, k * 4.2]]) { add(new THREE.CylinderGeometry(0.4, 0.46, 5.4, 10), mx + u, top + 2.7, cz + v, LIME); curCols.push({ t: 'c', x: mx + u, z: cz + v, r: 0.46 }); } // peristyle
    return grp;
  }
