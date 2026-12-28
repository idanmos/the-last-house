---
written: 2026-12-23
name: graphics-trial-land
description: The land graphics trial (wild.js): links, state, techniques, merge notes
---
- State Dec 23: version 2 of the private trial, on v109 (hooks-v109.patch): (private). Sources, the patch, bake scripts, tools, before/after pictures: raw/graphics-trial/land. Handed to the roadmap thread to merge as v109.
- Order set by the owner: all of Jerusalem, then its surroundings, then the rest of the land. This is stages 2 and 3. He liked v1 ("הנוף החדש גם ממש מגניב"), said "לך על זה" to street-level treatment, and asked for it on the ground at Bethany (desktop). His view of v2 is open.
- Measured in software drawing only, v108 against v2 at Bethany: phone 316 to 335 ms, desktop about 650 to 1000. Real iPhone and real desktop not measured. Missions and rain not tested.
- wild.js + wild.pack.txt (10.75 MB, one pack because of the 512-file limit). For the trial wild.js rides in terrain_regions.js and access.css in ui2.css. Hooks in terrain_regions, country, three_engine, sky, three_post, life.
- v2: stones carry traced light per vertex (kit.py, Embree); hill shadow from a horizon map of the whole land every 90 m in 8 directions (horizon.py); terrace walls laid along the 2.6 m contours; road verges, pebble patches, near bushes with real leaves; contact shade painted into a texture round the player; small layers also inside villages.
- Terrace walls do not block walking: with collision, 43 of 48 test directions were stopped. The player passes through the stones. Keep walls, verges and bushes off roadEast (onCityRoad) and the caravan camp.
- Height: rounded 30 m data plus ledges by altitude bands, off on roads, in built places and at the sea. heightAt includes it.
- Kidron slopes (x>216) and fields south of the walls (z>163) belong to the city's own mesh, material 8: patched in antiTile; plants placed with window.height and window.valid.
- Ground shader: five scanned layers normalised to grey so the game's tints decide the colour. Never multiply world coordinates by noise in a texture lookup. The near ground is the main desktop cost: textureGrad only within 45 m.
- Shrinking an image with transparency on a canvas turns its edges black: ship a small copy. Normal maps need their colour spread under transparent edges (pn.py).
- Rocks and plants: Poly Haven CC0 scans, simplified with meshoptimizer, placed by a fixed hash per square.
- Dec 23 fixes for v110 (graphics-trial/land/v110-patch, handed to the roadmap thread; the trial page does not have them): walking height reads the drawn triangles; boxes "down to the ground" are 6 cm narrower because parapet fills lay in the house wall's plane and flickered (the owner saw jumping bricks); site, ring and plant meshes are measured from their own centre (4 mm rounding 35 km out); plants, stones and walls shrink away at their rim (aFar, aCell.w) so nothing pops; terrace walls are packed behind and double sided. Tools: popm.js counts pops on a 40 m walk, zf2.js finds walls in one plane, gap.js compares feet and ground.
- v110 with the land is live (Dec 23). Next patch, on v110.1, handed over: graphics-trial/land/desktop-cost-patch. The pool reflection drew the world 6 more times in one frame every 90 frames; now one cube side per 15 frames. spike.js lists triangles per object per frame.
- An error inside a material hook silently drops the game to the old flat renderer. Check the console for "postfx" first.
- Tools: v.js (views), perf.js PORT 1|0 x z (1 = phone, 0 = desktop; a word there means desktop), cmpd.js (desktop parts), walk.js, dl.js (links). Run one browser at a time. bake/patch2.py makes wild.js from v1; it is the record of what v2 changed.
