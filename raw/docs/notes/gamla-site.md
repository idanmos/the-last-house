---
written: 2026-12-24
name: gamla-site
description: Gamla as a full site in the game: files, method, shared town engine, state
---
- Thread "לבנות את גמלא במשחק". First version live since v113. Version 2 (Dec 24, raised to the sample street's level on the owner's order) is live since v117 (1798098820-ea7d). gamla.txt is now in the asset store; stone-town-page.js finds it through dataAt(). Change it only on top of game/src, not from the package. the owner has not judged it yet.
- raw/gamla/: README.md, apply.mjs (puts it into a v116+ tree), files/, build/ (scripts, town.pkl, light.pkl), pictures/ (v2-*), wip/ (copy for the north thread). Two published files: gamla.js + gamla.txt (9.25 MB). Link #at-gamla.
- Shared engine for towns laid at run time: engine/sites/stone-town-worker.js + stone-town-page.js; a town's own file is only a TOWN object (see gamla.js). Yodfat and Magdala are to use it too.
- Method: walls are short records (size, openings, style, seed) with a small grid of traced light; a worker lays single stones near the player, four levels of detail. A town of ~785 houses fits one data file.
- What closed the gap to the sample street: the stones were already equal, the streets were empty. life.py adds stalls, awnings, goods, jars, looms, laundry and about 1,000 standing people in baked cloth (__avenue.guests); street textures are shared through __avenue.surfaces().
- Before a bake run cliffs.py (bare earth steps, fixed by retain.py) and dup.py (two faces in one plane flicker). Ground with small noise lies up to 2 m under the smooth height: anything standing on it must use Gat(), not natural(p, False).
- Anchor 32.9019 N 35.7406 E; town metres E,N; game X = X0+N, Z = Z0+E. Siege state: window.__siteState.gamla = 'breached'. Places: window.__villageKit.gamla.
- Lessons: a site that draws its own ground needs fine.cut() on every ring move and its own heightAt. The bake takes 8 to 15 minutes. Store sky light as square root, or dark rooms turn black. Shaders are cached by customProgramCacheKey.
- Phone-size test, street, detail 1: 1.2 to 1.9M triangles in most frames. the owner's iPhone gave 60 fps on version 1 (v115) with one 10 s pause, cause not proven; version 2 not measured on it.
- Dec 24: the owner on v117 (Mac): "הגרפיקה מדהימה אין ספק", but it froze for 31 s and 18 s (a real freeze, the owner confirmed, not a background tab) and arrival took 172 s. Round 3 (lighter trees and walls, 15 to 25% fewer triangles on desktop; quicker load order) is in gamla/light/ (light.py patches the shared stone-town-page.js), live since v119 (1798134027-fc88). Whether the freezes are gone on the owner's Mac is not known yet; asked for a new report.
- Late shaders found on the way: the curtain drew full frames between shader batches and ran out of time (fixed by the camera thread), and the town's sample meshes were removed before the curtain compiled them. Not proven to be the cause of the freezes.
- Most of what is still drawn around Gamla is shared land: field walls, near trees (terrain.js NEAR 320 on desktop), bushes.
- Guesses are listed in README.md (house plans, heights, synagogue roof, basilica entrance, Roman ramp, street goods, number of people).
