---
written: 2026-12-24
name: arrival-loading
description: The curtain on every arrival, what preloads, the detailed report (v116)
---
- Dec 24, the owner: nothing may load in front of the player, at least a whole area is ready in advance. Built in v116 (1798084269-b45b).
- src/game/arrival.js: a leap of over 120 m between two frames, or the first load, closes the map curtain (#jVeil) and window.__arriving is true. It opens when every function in window.__areaBusy(px, pz) returns nothing for a few looks, shaders are built and the view was turned once round. Limit 90 s. The simulation and the t of __frameFX stand still meanwhile, and the frame rate is not measured.
- Anything new that loads by itself must push a function to window.__areaBusy.
- baked.js and avenue.js keep the middle level of the whole site in memory; the finest pieces are fetched 40 m before they are shown. stream.js builds places in slices.
- The report (access.js, __report()) says: nearest places and whether built, people walking and standing, what is still loading, failed files, time of each arrival by part, cause of each pause. "people 0" at Caesarea before v116 was a counting fault; at Gamla nobody stood at the arrival point (its thread fixes it).
- iPhone reports on v115: Gamla 60 fps but a 10 s pause; Caesarea middle 58, dips to 23, fell to detail 0.55 (probably because it measured while loading). The asset store works on his phone.
- v118 (1798112778-1e43, Dec 24): plants, fine ground and people load while the place is built; Masada's pictures and people start early. the owner's Mac on v117: Masada arrival 53 s, play 60 fps. Camera and freeze fix is in: detail and streaming are measured from window.__lodAt, never camera.position; shaders are made with drawing stopped (window.__making). Details: raw/camera-smooth/README.md. The long freezes are not yet confirmed fixed on a real Mac.
- Tests: game-source/v118/snap.js (arrive and look round), game-source/v116/arr.js (arrival, phone or pc), ride.js (out of a place and back), story.js.
