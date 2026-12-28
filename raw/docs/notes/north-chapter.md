---
written: 2026-12-24
name: north-chapter
description: "The Revolt in the North" chapter - northern land, Yodfat, Magdala; read before touching land/ or these sites
---
- the owner approved (Dec 23): research, then build the chapter: Caesarea (opening, Iyar 66), Yodfat, Magdala, Gamla (67). Research doc (Hebrew): (private)
- Northern land (32.40 to 33.05 N, coast to Golan): raw/north/ (README, land/, src/, north.patch, tools/). It replaces assets/land as a whole; 59 packs instead of 84. Water: Kinneret -209 m, sea 0 (waters.json, window.__seaAt).
- places.py must run on the ORIGINAL land folder; run on its own output it adds every village and road twice (this happened once).
- Site hooks: window.__landPatches (own ground), window.__siteBuild[id] (one script per site, `file` field on the sites.json row, fetched within 9 km), window.__siteState[id] + window.__siteRebuild(id).
- Yodfat: plan.py makes the layout from the real heights (55 dunams, wall 1,012 m, 228 houses); yodfat.js builds it. Gates, wall height and most lanes are guesses.
- Colliders are 2D: a wall one can walk on needs thin strips on both faces and a sloping floor between them.
- Chapter: src/story/north.js, six missions: lane (Caesarea), wall, ram, mist (Yodfat), boats (Magdala), tower (Gamla). They run through stories.js as group 'north'; a mission is listed only when its town is in the build. Direct links ?story=<id>, ?at=yodfat, ?at=magdala. window.__mist = fog density, window.__year = 67 during a mission.
- Dec 23: all six ran to their end by autopilot (north/tools/auto.js, play.sh) with Caesarea and Gamla merged; 481 files with all three packages. Autopilot goes to rate 1 while a "hold and let go" bar is on, or it overshoots at low fps.
- Live in full since v114 (Dec 23, 1798067930-1c46), Caesarea included; all six missions ran to their end by autopilot on that code. Not checked: a real iPhone. the owner has not given a verdict yet.
- Links that work on claude.ai: #at-yodfat, #at-magdala, #at-gamla, #story-lane, #story-wall, #story-ram, #story-mist, #story-boats, #story-tower. The ?story= form does not get through claude.ai.
- Dec 24: Yodfat and Magdala rebuilt to the sample street's level (the owner's order) on Gamla's shared engine: raw/north/towns/ (README, apply.sh, build scripts, files/). Live since v117 (1798098820-ea7d); missions wall, ram, mist, boats ran to their end by autopilot on that code. the owner has not judged it yet. The old plan.py and the old yodfat.js/magdala.js are replaced. Yodfat 258 houses and gardens, 384 standing people; Magdala 259 and 319. Not measured on a real iPhone.
- Yodfat's states are now `siege` and `breach` in window.__siteState.yodfat, without a rebuild; mission mist uses `breach`.
- Traps: steps need a rise under .20 m to be walkable; undouble() must skip the painted panels (FIXED in retain.py); test pages need window.__siteState ||= {}.
- Dec 24: the owner on Magdala v117: floating trees, water inside boats ("the boats are nice"). Fixed for the whole game in north/towns/apply2.sh, live since v119 (1798134027-fc88). Left: at Ptolemais the sea sheet is drawn too low near the eye, so a moored boat can look aground; the sailing thread's country.js fix (v120) is for that: shared/boat.js (__boat, closed floor, only where it floats), shared/plant.js (__root), no fields in the sea, surf only at the shore line. Check for all places: north/towns/trees.js + audit.py.
- Cause to remember: groundAt() is null outside a town's fine grid, and null - 0.06 is 0 in JavaScript, 200 m over the lake. Phones show the light form of a model even near: look at it too (it had lost the boat's mast).
- Local test build: `node build.mjs <out> --all-files` (needs store.json beside it; the size warning is expected).
