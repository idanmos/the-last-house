# The stepped street trial: how it is made, and how to carry the look to the rest of the city

Order of work: `build/full.sh` = gen.py (stones) -> bake.py (light) -> raw.py -> pack.sh (pieces, ground map). People: hum/ex.html -> people.py (cloth) -> raw.py -> pack.mjs. The page is in web/.

## What makes the difference
1. Every stone is geometry with its own tint and its own place in the texture. `kit.py stone()`.
2. Light traced once, offline, into every vertex (E = colour arriving, G = direction it leans, S = sun seen). Three bounces, Embree. 4.3 million points take about 5 minutes on 4 cores.
3. No post-processing at all. Tone mapping is inside the material. That leaves the graphics chip free for more pixels and 4x MSAA.
4. Sun shadow maps are redrawn only after the player has moved (4 m near, 14 m far), people have a small map of their own each frame.
5. Exposure follows the light where the camera stands.
6. Far versions of the mesh carry area-averaged colour and light (raw.py, last block). Without this they turn dark.
7. People are played back from textures: walk, idle, talk, run, with cloth computed offline. 0.45 ms of script a frame for about 100 people here.

## Carrying it to the live game, in order of value for cost
- E and G per vertex for the existing city mesh: 7 more bytes a vertex. Only bake.py is needed; it takes any triangle mesh (P, N, F, T, L). The material adds E * albedo / pi in place of the hemisphere light.
- The light in this trial is for one hour of the day. The live game has a moving sun, so store two parts: sky light (scaled by the sky colour of the hour) and sun bounce for 3 or 4 sun positions, blended.
- Stone-by-stone walls only on the streets the player walks; LODs as in pack.mjs.
- The crowd player (people.js) can replace skinned people one for one: it needs position, yaw, clip and phase.

## Known guesses
Street heights, house fronts, step height (about 17 cm), podium place and size, pool outline and water level, pilaster spacing, stoa roofs.
