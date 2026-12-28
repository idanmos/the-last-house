---
written: 2026-12-23
name: street-live
description: Stepped street inside the live game (avenue.js): package, state, traps
---
- Dec 23: the owner asked for the whole street trial in the main game ("אני רוצה את הכל במשחק הראשי") and will judge look and speed there. Live since v111 (1798038808-34a3). Code is now game/src/city/avenue.js; data in game/assets/street. How the data is built: raw/graphics-trial/siloam-street/live-package/ (README, build/). Before/after picture: live-before-after.jpg beside it.
- avenue.js draws the street, cuts the old one out of the city mesh, answers height()/valid() there, and draws ordinary walkers with baked cloth. ?avenue=0 turns it off. If a street file fails, the old street stays.
- Place: live X = s - 866.5, Z = x - 164.5 + bend, y = height - 732.2. Runs from the Siloam pool to just before the great bridge (X about -63).
- Lighter market, put into src/ for v112 (check that it went live): curtain() stops drawing land trees and ground hidden behind the houses; reach() shortens the raised stones of facades.js on phones. Triangles on the phone build, old street / v111 / now: uphill at -760 1430k / 1888k / 1286k, downhill 1522k / 1902k / 1714k.
- Why it worked: about a third of the frame was land trees, wild ground and wall stones that nobody can see from the street. The same check is worth doing in other closed streets of the city: hide a group, render twice in the same tick, count changed pixels.
- Graphics memory about 285 MB against 200 for the old street, not reduced yet. Idea not done: compressed textures (ETC2) for the street's two arrays. Real iPhone speed not measured. Detail follows window.__detail.
- Traps found: varyings need `centroid` under multisampling or thin stone edges sparkle white; interleaved buffers of different types each upload the full array, so split them; coarse stones show briefly after a jump.
- When testing, check __avenue.on: a missing file silently leaves the old street, and tests then pass on the wrong street.
