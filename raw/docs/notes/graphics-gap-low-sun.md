---
written: 2026-12-22
name: graphics-gap-low-sun
description: Why the Low Sun game looks better than ours, and the order to close it
---
- Dec 23: the owner finds the graphics of "Low Sun" about 1000x better than ours. Someone else's work, no licence seen: learn techniques only, copy no code or assets.
- Read from its code (not run here: needs WebGPU): own WebGPU renderer; three separate roads, the coast one 1.2 km; fixed low sun; soft light traced offline into the ground, rocks and probes along the road; rider about 199k triangles, clothing folds simulated offline; scanned rocks, plants, ground; soft sun shadows from several 2048 maps; light shafts in haze, motion blur, glare. Draws about 1080p and builds up to about 5.4 MP from past frames; default pace 30 fps. Basic touch input exists, phone speed unknown.
- Ours (v97): Three.js WebGL, no traced bounce light (hemisphere + fill light), one near shadow map 1024 phone / 2048 desktop plus a far one, hero about 34k triangles, phone cap 0.94 MP, desktop about 2 MP, whole open world with changing time of day.
- Proposed to the owner (awaiting his go-ahead): one street (Siloam to Temple Mount) first. Order: baked bounce light for several hours of the day, real stone relief and clutter near the player, light art and haze, hero clothing, then temporal upscaling on desktop.
- Dec 23, full part-by-part comparison (the owner asked for "everything vs everything"). Ours seen in the live v97 run locally; pictures: raw/graphics-compare/our-game-now.jpg. Low Sun seen only in its 3 start pictures plus its code (cannot run here: files over the 4 MB read limit, no WebGPU browser).
- Weakest in ours, as seen: hills are smooth (heights every 30 m, no rock shapes or ledges); the Dead Sea has NO water, at En Gedi you see a yellow plain; one repeating ground texture; grass sparse, only near the player; far trees sparse; trail is a flat strip, pink or purple in places, with evenly spaced stones; Siloam pool water is near-black green; stones look faceted.
- We already own free scanned boulders, stones, shrubs and rock textures in raw/models that the land does not use (scans.js holds only rock_07, a stump, basket, fruit, pot).
- Baked light in ours (light-cache.js) is only corner darkening, and only in the desktop build; no bounced light.
