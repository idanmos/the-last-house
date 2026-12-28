---
written: 2026-12-24
name: masada-site
description: Masada as a full site: files, how built, facts vs guesses, state
---
- Dec 23: the owner asked for Masada in full. Thread "לבנות את מצדה במשחק". Traced wall by wall from the excavation plan (Wikimedia, Kordas, CC BY-SA 3.0, needs a credit line), fitted to the height map.
- Uses the shared baked-sites toolkit (game-source/baked-sites/README.md). Site code: masadaBaked() at the top of src/engine/sites/masada.js; the old builder below it is the fallback (a paved court with free-standing columns means the fallback loaded). 5 data files in assets/baked/ plus the shared rock.txt.
- Date: Roman guard until 20 Tammuz, then rebels (districts.js siteControl).
- Link: #at-masada on the game artifact (?at=masada locally); lands on the Northern Palace balcony.
- Facts: casemate wall 1,290 m, 3 palace terraces, bath, stores, Western Palace, columbaria, pool, 12 cisterns, Snake Path. Palaces: stucco shaped like dressed blocks (Netzer); other walls rough dolomite. Guesses: doors marked "!" in plan.py, heights, tholos cone roof, exact line of paths and of the palace stairs, furnishings, numbers of people. Synagogue benches belong to the rebels.
- Package: raw/masada/ (README; build/ generator; pictures/). Rebuild takes about 5 minutes.
- Dec 24, the owner on iPhone (v115): it loads and looks nice, but there was no way down or out. Fixed in v116: stairs to the lower terraces, marked exit.
- Dec 24: the owner wants it at the sample street's quality. Done by run-time stones: `laid: true` in the site options, pattern layers 13 (field stones) and 14 (stucco blocks) in baked.js; a worker lays real stones near the player in 8 m tiles, plus pebbles. Any baked site can opt in. Code merged in game/src Dec 24; new data in masada/street-level/ (6 files, upload together: new data needs new code and new rock.txt). Live since v117 (1798098820-ea7d, Dec 24); the owner's verdict pending.
- Load in a phone-size test: up to about 0.92M triangles (before denser pebbles), desktop 2.02M. Not measured on a real iPhone.
- Dec 24, the owner's Mac report on v117 (Chrome): smooth 60 fps, but the arrival took 53 s (Masada's own part 18 s). Patch in masada/arrival/arrival.patch (baked.js, masada.js: early(site) hook, pieces chosen round the landing spot, stones laid by up to 4 workers), live since v118 (1798112778-1e43); the roadmap thread owns the rest of the arrival. Leaving and coming back without the curtain works. A new report from the owner's Mac is pending. Same folder: slow.js (slow server) and arrt.js (timed arrival). Measured here: Masada's part 22 to 14 s, whole arrival 90 to 75 s in software drawing.
- Trap: baked.js is also its own worker, so any file included in it must return at once when `document` is missing, or all unpacking falls back to the main thread.
- Traps: `bare` on a land patch shows saw teeth from afar, use `under(x,z)`. Several threads edit baked.js: compare with the shared copy right before writing, and merge.
- masada/build/repack-untested/: a smaller packing, made for the old data, never tested in the game.
