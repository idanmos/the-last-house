---
written: 2026-12-22
name: aaa-houses-roofs
description: House walls, plaster, roofs, city chunks, phone testing (v95); read before city graphics
---
- v95 (1797928870-b371), wave 7:
  - three_engine.js weather(mat, plaster): plaster patches on ordinary houses (materials 2 and 100), rolled clay roofs, rain streaks on walls only. Before v95 the streaks were also drawn on floors as long dark lines (a bug since v91). The Temple Mount and the Xystus are left out of the plaster.
  - aRoof attribute: set by markRoofs() for level slabs more than 2.2 m over the street. window.__roofs = [x0, z0, x1, z1, y] feeds roofs.js: parapets (Deut 22:8), roller, drying figs, washing, booth, flax, herbs. window.__roofLife() is for tests.
  - The city is merged per material and per 260 m square (HEAVY set), so each pass draws only what it sees. Normals and colours are 4 bytes each. cityMeshes keys are 'texId@sq' or 'texId'.
  - terrain_regions.js has a third tree level (vegFar), and phones use shorter full-detail tree range (170 m).
  - People less than 1 m from the camera are not drawn.
- Testing phones locally:
  - Needs an iPhone user agent AND the packs: download regions/*.txt with read_file (4 MB per call) into the local copy. Without them the page falls back to building the whole city, which gave the wrong "496 MB" memory result in v89 to v94. With packs the memory check gives 214 MB (goal 400).
  - ft2.js (v95/tools) measures a phone with packs. One run can be off by 20%: repeat and alternate versions before claiming a speed change.
- hard links (cp -rl) share edits: copy real files for a baseline.
