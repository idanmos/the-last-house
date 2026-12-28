---
written: 2026-12-27
name: town-kit
description: The parts kit that builds towns, villages and Jerusalem's houses; read before editing
---
- Live since v117 (1798098820-ea7d, Dec 24). About 80 parts made offline with traced light, in the sample street's method: houses in limestone, basalt and mudbrick, city houses, goods and awnings, and monuments (temple, stoa, column, city wall, towers, prayer house, ritual bath, oil press, well).
- Generator: raw/game-source/town-kit/ (town.py, mon.py for monuments, run.sh runs it all in about 5 min). Look at a part: `python3 town.py look <family>`, then view.py; magenta means a reversed face.
- In the game: src/engine/sites/town-kit.js (four levels by distance, instanced; it is loaded with baked.js), town-parts.json. city-plan.js places the parts in the 28 towns. Data: assets/town/*.txt, served from the asset store. Raise VERSION in town-kit.js by hand when the data changes.
- v118 (1798112778-1e43, Dec 24): every land village (village.js) is built from the kit. Family by place: Greek towns `city`, basalt land `bas`, plains and Jordan valley `mud`, else `lime`.
- v119 (1798134027-fc88, 470 files, Dec 24): city/houses.js replaces 1,118 plain blocks of Jerusalem with kit houses round courts, using the shared lot builder engine/sites/town-lot.js (`__townKit.lot`). The old block colliders and `mapped` records stay; old upper floors stood out up to 0.9 m, so the cut is wider above 2.4 m. 1,066 doors open into rooms. Use lot() for any new row of houses. Still old style: special houses along the upper street and the 9 m houses near the south pools. v119 also carries ground.js, way.js, boat.js, plant.js, the code join and the corrected cities (kit files mt1 to mt8 in the asset store). Backup: game-source/v119.
- Traps: stand-in neighbours blocked light at street corners (removed); in basalt places limestone monuments are tinted dark; a `//` comment in city-plan.js swallows code in the build, use /* */; a file inside baked.js must stop when `document` is missing (it is its own worker).
- Build trap: never give build.mjs an output that is a link into game/assets. On Dec 24 this overwrote the shared assets for 15 minutes (restored and checked by hash). build.mjs now refuses it.
- Checked on software drawing only. No real iPhone measurement yet.
- For v119: sets mt1 to mt8, one file per big building, so a place fetches only what it uses: theatre, basilica, gate arch, palace, bath, granary, Machpelah wall (mt7_t1 bay, mt7_t2 corner), round tower (mt8_k2, replaces m_k2, whose core showed as brown patches). Generator changes: raw/city-sources/town-kit/ (mon2.py, mon3.py).
- In basalt towns a tint under 0.25 turns limestone parts grey in the shader; plastered buildings get a light tint instead. A test camera must also set `__lodAt`, or parts are drawn at the player's distance and look broken.
- Set names are shared by all threads: mt9 is the great house of the Upper City (roadmap thread), mt10 is Hebron's ritual bath and Mamre's gate (cities thread). List assets/town before taking a new name.
- `worn` in kit.stone is in metres: .3 sank paving slabs under the earth (fixed Dec 24; use about .006).
- v121: mt9_q0 (mon4.py) is a house one walks through. Its colliders are written by mon4.py (mansion-solids.json) and pasted into greatHouse in city/quarter.js; keep the two in step. Oil lamps: `lamps` in a part's META, traced by bake4.py.
- Traps for rooms: put a `core` sheet inside hollow walls (daylight shows through hair cracks) and a downward sheet under every roof (the shadow pass sees only faces turned from the sun). In all.py a part must fit its 90 m cell: the palace had lost its back 7 m until v121.
- The brown opening above house windows is fixed in gen.py `wall()` (stones fill a course above and below a hole); sets lime, bas, mud, city baked with it are live since the versions after v121. Newest gen.py: game-source/town-kit.
- Still in the older flat style: stadium.
