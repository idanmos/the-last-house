---
written: 2026-12-24
name: land-cities
description: The 28 cities and towns outside Jerusalem (v115-v116), builder and state
---
- v115 (Dec 24): Sebaste, Scythopolis, Tiberias, Sepphoris, Hippos, Gadara, Pella, Abila, Ptolemais, Dora, Antipatris, Gaba, Sycaminum. v116 (1798084269-b45b, 471 files, Dec 24): 15 towns with bent lanes and courts: Hebron, Lydda, Jericho, Emmaus, Japha, Gischala, Gabara, Chabulon, Capernaum, Bethsaida, Gophna, Thamna, Acraba, Ginae, Besara. Source and hashes: game-source/v116.
- One builder, engine/sites/city-plan.js (published as cities.js; raise `?v=` on the 28 rows of assets/land/sites.json by hand when it changes). Plans: city-plans.json ("town":1 = no paved streets, bent lanes). Ground levels: city-grades.json, made by tools/city-grades.mjs from heights measured with tools/city-heights.js; run it again after moving a square or a city. No main street climbs more than about one in five.
- build() is a generator: stream.js raises a place about 4 ms a frame in play, so it needs a `yield` between houses.
- The header of city-plan.js says what is found, what Josephus tells and what is guessed. Housing blocks are guesses, and most cities are about half their true size. For v119 places, sizes and monuments were corrected by the sources (city-sources.md), Sebaste at full size with its stadium. Heights are now read by tools/city-heights.mjs, without a browser.
- A front (b < 0) must face the street: turn 0 when v > 0, turn 2 when v < 0.
- People: kit.walks (life/town-life.js, townFolk) puts walkers near the player only. kit.arrive is where the map and #at-<id> links bring the player.
- House walls and field stones turn to basalt where window.__basalt > 0.5.
- The stories tithe, fifty, balsam and road (Gophna, Lydda, Jericho, Hebron) ran to their end by autopilot on v116 (game-source/v116/story.js).
- the owner wants every place at the level of the sample street (Dec 24). v117 (1798098820-ea7d, 470 files) rebuilt all 28 with the town kit (town-kit.md) and carries the upgraded Masada, Gamla, Yodfat and Magdala. Backup: game-source/v117. Next: Caesarea (v118), then the rest of Jerusalem and the villages.
