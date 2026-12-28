# Cities by the sources, batch 2 (made on v120, for v121)
`bash install.sh <game tree>`: runs once, stops if a place it edits has changed.
- src/engine/sites: city-plan.js (Mamre's enclosure, Hebron's great ritual bath), city-plans.json, city-grades.json, site.js (the old flat Mamre removed), stream.js (trees of every site in three levels of detail)
- src: json?v=120 -> 121 in main.js, terrain.js, life.js (the list of places changed)
- assets/land/sites.json: Mamre moved; cities.js?v=8
- assets/town: mt10.txt is NEW (0.4 MB); mt2.txt (basilica) and mt3.txt (gate arch) CHANGED: floors no longer under earth. All three go to the asset store.
- tools/city-grades.mjs: two sizes
Generator: ../town-kit (mon3.py: pool, gate; all.py: a hole in the ground for the light).
