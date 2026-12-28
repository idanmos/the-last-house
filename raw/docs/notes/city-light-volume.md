---
written: 2026-12-23
name: city-light-volume
description: Traced city light, far city, Temple Mount east wall (v105-v106), rollout
---
- Rollout order set by the owner (Dec 23): all of Jerusalem, then its surroundings, then the whole land. The publisher publishes the live game; other threads send it patches.
- v105 (1798009088-d916): light traced offline for the whole city in a 3D volume (every 3 m, 8 heights, 4 sun positions), box x -938..325, z -980..1552. Code: lightVolume / window.__lv in three_engine.js, patches THREE.ShaderChunk, so every Standard/Physical material gets it. Data: regions/light.bin.txt.
- To rebuild after changing the city or its ground (about 4 min), from game-source/v106/tools in a folder vol/ beside gnew/: node dump.js, bake.py, enc.py, then far.py (far city, 43,606 triangles, same file). Then bump PV in index.html.
- On phones the terrain (landscape()) is built in the browser, but houses and trees come from regions packs. If the ground moves, the packs must be moved too: shift.py did this for the slope east of the Temple Mount.
- v106 (1798012290-c0c6, 509 of 512 files): the eastern retaining wall of the Temple Mount was missing (a sand ramp stood there and the portico roof seemed to float). hillFormula lowered, ashlar wall added in landscape(). blend() in terrain_regions.js keeps the coarse grid below it.
- v106 also: sim.js merged into life.js; roofs.js and flames.js into facades.js. One free slot is promised to gear.js (player gear thread), one to wild.js (land package).
- v107 (1798014467-0ea5): real stones on every city wall (end of facades.js, window.__stones=false turns off), placed on the stones of the wall photos, amount follows __detail. Temple Mount uses 1.08 m courses.
- v108 (1798015359-e396, 509 files): player gear and the new map and opening screens merged. Sources and shared extra.json: game-source/v108. If ready-made packs change, bump PV in index.html.
- v109 (1798021423-2cf3): paving. pbr/paving.webp is baked by v109/tools/paving.py (slabs above for material 1, jointless worn stone below for material 4). The eye opens under deep roofs from lightVolume.openAt (play.js eyeTick). Kidron bed and near trees are the weakest spots left in Jerusalem.
- v109.1: heightAt in terrain_regions.js must use the same two triangles per 30 m cell as tileMesh, or the player sinks up to about 1 m (the owner saw it at Beth Horon). Check with v109.1/sink.js. v109.2 (1798026210-a967): drag the figure on the map.
- v110 (1798032218-4bf7, 511 files): land package, hens, 439 city trees, Kidron road and slope, credit line. v110.2 (1798035592-0dac, 430 files): joined land packs (land/packs, not land/chunks), desktop speed patch, saving. Exact live copy: game-source/v110.2/game.tgz. One publish call: at most 256 paths, files and removals together.
- Publishing reloads every open page within seconds: it cut the owner's play on Dec 23 (he took it for a crash). Bundle releases, avoid publishing while he tests. v110.1 (play.js) also saves the place to local storage, since the database failed on his iPhone ("לא נשמר"), and the report tells about the run before.
- v111 (1798038808-34a3, 487 files): the full stepped street (avenue.js + street/, ?avenue=0 shows the old one). Exact copy: game-source/v111/game.tgz (487 files, each checked against live-sha256.json; older backups have stale ui pictures and sounds, never publish those from them). Real iPhone speed not measured yet; market about 30% slower in software drawing. From v112 on see game-architecture.md.
- the owner's remarks (Dec 23): the street trial looks out of this world, but hand movements seemed involuntary. v106 softens the recorded clips (calm() in three_people.js). "קודקס" does not sound Jewish enough: it is "מגילות" now.
