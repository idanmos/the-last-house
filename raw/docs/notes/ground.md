---
written: 2026-12-24
name: ground
description: People sinking into the ground: the shared ground part, how to use and measure it
---
- Dec 24, the owner: whatever the ground is, it must really be the top layer; fix it everywhere. Thread "לתקן דמויות ששוקעות בקרקע". Live since v119 (1798134027-fc88, Dec 24); the owner's verdict pending.
- Cause: walking heights were written by hand beside the drawing, so kerbs, stones, sacks, ovens and steps had none. Now what is drawn IS the ground: src/shared/ground.js (`window.__ground`) and shared/up.js (also inside the workers of baked.js and avenue.js).
- Rule for builders: anything low that is drawn must be handed over with `__ground.skin(id,...).add(...)`, or `__ground.many(id, [InstancedMesh])` each time it is laid out. Not water, leaves, animals or people.
- `height(x, z, y)` = where a body at height y stands, drawn things included, up to 0.54 m above it. `height(x, z)` = bare land and floors, for builders.
- Things taller than 0.54 m must block the way: that belongs to shared/way.js, not to the ground.
- In the shared src since Dec 24, about 16:20 UTC. After: no point sunk more than 15 cm at Beth Shean (279 before), Sebaste, Caesarea, Masada, Temple Mount side; Gamla 1 (48 before). Yodfat shows 30 of 3,888: the 6 checked are the upright edge of a step or wall, not sinking.
- Package, README, measuring tool and the src from before it: raw/ground/.
- Traps when measuring: wait until __areaBusy is quiet; the probe draws baked sites at the middle level of detail (about 4 cm of error); a low probe view cuts through walls and looks like sinking.
- Trap: never build where assets is a link. The build then writes into the linked folder and packs the land twice (no terrain outside Jerusalem).
