---
written: 2026-12-23
name: village-hens
description: Sculpted hens, cocks and chicks (country.js), tools, tests; read before animal work
---
- Dec 23: the owner asked for more realistic chickens (seen on the En Gedi trial page). Rebuilt; live since v110 (1798032218-4bf7). His view is open; real iPhone not measured.
- All inside country.js (no new file slot): window.__hens + packed data + two voice clips. Source and tools: raw/game-source/hens (tools: sculpt.py -> build.py -> <name>.json; hens.js + life.js -> pack.py -> country.js; studio.html + st.js for pictures alone). credits-add.txt must go into credits.txt (cock crow is CC BY-SA 3.0).
- Bird = distance-field sculpt from side photos + 700 or so real feather cards, 15 bones, 3 detail levels, 10 plumages, instanced, bones in a texture. Number of full-detail birds follows window.__detail.
- Behaviour: held head while walking, peck, scratch, preen, dust bath, flap, flee, crow, chicks follow mother. Villages only; Jerusalem has none (Mishnah Bava Kamma 7:7). Plumage choice (jungle-fowl colours, small landrace) is a reasoned guess; it was not checked against a source.
- Shadow casters need side: DoubleSide here: with the game's shadow bias, back faces of small things cast nothing.
- srv.js + job.sh keep one game page open and run jobs in it: far faster than reloading for every test. A test camera hook must be unshifted into __frameFX, before the birds are culled.
- Photo references: iNaturalist API works, photos from inaturalist-open-data.s3.amazonaws.com; its sounds and Commons thumbnails are blocked; Commons originals work, its API is often rate limited.
