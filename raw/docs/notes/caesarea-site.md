---
written: 2026-12-24
name: caesarea-site
description: Caesarea (66 CE) as a full site and the shared baked-sites tools; files, traps
---
- Dec 23: the owner asked for Caesarea as a full site (with Gamla and Masada). Built by the thread "לבנות את קיסריה במשחק": harbour, temple of Rome and Augustus, governor's palace, hippodrome, theatre, market, about 790 houses, synagogue with the narrow passage, walls and gates. Direct link on claude.ai: `#at-caesarea` (lands on the quay; `?at=` works only on local copies). Live since v114 (1798067930-1c46); its data is in the artifact's asset store. Loads on claude.ai: the owner's iPhone report from there on v115 (Dec 24) shows it, with dips to 23 fps near 80335,-32450. The game's frame answers 403 to the container's browser, so only the owner can check the live page.
- Dec 24: upgrade to the sample street's level is live since v118 (1798112778-1e43), with the quay speed patch below. Package: raw/caesarea/street-level/ (README there; 34 data files, 267 MB, for the asset store). build/rich.py: stones under broken plaster, goods, awnings; tools/see.py leaves out what cannot be seen; tours.py and stroll() in avenue.js: walking people. Real iPhone speed not measured; the quay is no faster than before.
- Quay speed (Dec 24): the 23 fps dips on v115 were most likely loading in view (inferred; ask for a new iPhone report from the quay). Patch handed over: caesarea/quay-speed/ (ground drawn after what stands on it, far Jerusalem hidden beyond 12 km); check that it went live. quay.js, quay3.js there show what a phone view costs part by part.
- baked.js: `ahead` on a site = metres round the player whose middle level is kept (Caesarea 280, for phone memory); changes of detail dissolve over half a second.
- Everything is in raw/caesarea/: README.md (facts, guesses, sources, handover), game/assets/baked (data), hooks/ (patch against game/ + north/), build/ (generator). The live game is published only by the AAA roadmap thread.
- Needs the northern land (raw/north/) first: landPatches, __seaAt, `file` on a sites.json row.
- Story places: `__villageKit.caesarea` (quay, bema, passage, plot, synagogue_door, birds, market, gate_n/e/s...).
- Shared tools for baked sites (Caesarea, Masada): raw/game-source/baked-sites/ (README there). Light is traced offline; three levels of detail; walking grid; standing people through `__avenue.guests`.
- Traps: the shadow pass draws back faces, so a roof needs a ceiling sheet in the middle level or the sun shines into rooms. Dark halls: `__baked.openAt` feeds the eye in save-and-settings.js, and lvU[4] darkens people near the player. Changing data files while a page is open gives wild coloured triangles; reload.
- In software drawing a frame takes seconds here, so test scripts must wait by frames, not by seconds.
