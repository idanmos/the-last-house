# Baked sites (Masada, Caesarea; Gamla for carved pieces)
Offline: `gen` (yours) writes mesh.npz + site.json, then
`python3 view.py out.jpg ex,ey,ez tx,ty,tz` quick look, `python3 bake.py` light, `python3 walk.py` walking grid, `python3 raw.py`, `for i in 0 1 2 3; do node pack.mjs $i/4 & done; wait`, `python3 join.py` -> out/baked/<id>*.txt.
site.json: {id, gx, gz, cell, levels?, near, grid, seeds:[[x,z,(y)]..], base?, area?, tile?}. extra.json, art.webp, art5.webp are optional.
Layers: street's 0-9, ROCK 10, GRAVEL 11 (baked/rock.txt), ART 12 (the site's own picture sheet). far: 0 near only, 1 also far, 2 only casts shade in the bake.
arch.py: walls with openings, roofs, floors, columns, stairs, jars on top of kit.py.
Run-time: baked.js. `__baked.add(id,{gx,gz,reach,ready,gone})`. Collider {t:'g',floor,hit} in __siteCols needs two lines in main.js (__siteHit: `if(k.t==='g'){if(k.hit(x,z,m))return true;continue}`, __siteFloor: `if(f.t==='g'){const q=f.floor(x,z);...}`).
State (Dec 23): the whole chain runs, and Caesarea stands in the real game with it (test copy, desktop and phone view).
far codes: 0 near only, 1 all levels, 2 never drawn (casts shade), 3 near and middle, 4 only the farthest level (flat stand-in, casts none).
site.json also takes: mid, near (number of files per level, neighbours share a file), levels [[ratio, error m] x3], weights [x3] (how much colour and light may change), lock (levels whose piece borders stay fixed).
Walking grid: height*50, 32767 blocked, -32768 not ours (the game's own ground). Slope limit normal.y > .62.
raw.py: coarse levels average small stones only; a wall or painted panel above about .7 sq m keeps its own colour. The dark chamfer takes the look of its face, or it smears over the stone.
extra.json: {people:[[x,y,z,yaw,talk 0/1,job 0 local 1 seller 2 sailor 3 soldier],..]} in site metres. They are drawn by `__avenue.guests(id, list)` (cloth people of the street; in the avenue.js of /mnt/project-files/caesarea/hooks/).
`__baked.add(id,{..., sea: metres})`: nobody walks into the sea within that distance (needs __seaAt).
All hooks in the game, as patches: /mnt/project-files/caesarea/hooks/.
Trap: changing out/baked files while a page is open mixes two versions (wild coloured triangles). Reload.
Needs: pip embreex scipy opencv-python-headless shapely; npm i (meshoptimizer).
Borders of pieces (28 December): pack.mjs leaves every point that two pieces share where it is, at all levels, so neighbours at different levels meet without a hole. KEEP=<main file> packs only the middle and the farthest level anew; put.py puts them into the live files (third argument: list of pieces whose middle changes, [] = far only, as done for Masada).
A level may carry its own org and sc in its row; baked.js, holes.py and fruit.py read them.
holes.py <baked> <site>: neighbours at different levels like a chessboard, seen from above and four sides, and how many square metres are open. top.py <baked> <site>: each level alone from above, as a picture. tight.py: the same lines packed 10 percent smaller.
