---
written: 2026-12-28
name: city-sources
description: Correcting the cities (then the whole game) by all sources; findings, tools, state
---
- Dec 24: the owner asked to find and reconstruct by ALL known sources, from every angle, Jewish and non-Jewish, each filling in what another leaves out; everything in the game, not only cities. Thread "לדייק את הערים לפי כל המקורות". Order: the 28 cities, then houses, clothes, trades, commerce.
- Sources doc (Hebrew, found / told / guessed per city): (private)
- Batch 1 is live since v119 (1798134027-fc88, Dec 24): Tiberias (was 1.3 km too far north) and Besara (Beit She'arim) moved to their real places; Hippos on its ridge; Sebaste at its true size; Sepphoris, Gadara, Dora, Antipatris, Japha, Chabulon, Capernaum, Thamna corrected; Machpelah's wall in Hebron; bath of Aphrodite in Ptolemais (place guessed); new kit parts theatre, basilica, gate arch, palace, bath, granary, round tower.
- Batch 2 is live since v121 (1798141287-4b3d, Dec 24): Mamre's enclosure of 65 x 49 m, moved 800 m to its real place (31.5567 N, 35.1053 E); Hebron's great ritual bath (Tel Rumeida); Scythopolis at some 20 hectares with a 12 m basalt street; trees of every site in three levels of detail (Sebaste 4.6M to 3.1M triangles a frame); stone floors of basilica and gate arch no longer under earth. Pella and Emmaus: no dated finds of the time, left as they are.
- Package and tools: raw/city-sources/ (README; install.sh = batch 1, batch2/install.sh = batch 2, both work on any tree; views.sh and lane.sh take pictures of a city in the game).
- A single building without a town: a plan with `"solo": 1` in city-plans.json (see mamre). A pit in the ground: see `pool` in city-plan.js, p.grade.
- Coordinates: check a place against geotagged pictures or excavation reports, not only the gazetteer.
- Rabbinic texts in bulk: the public bucket sefaria-export on storage.googleapis.com. Josephus: canonical-greekLit on GitHub. Wikimedia Commons' search limits us quickly (429): few calls.
- Open disputes kept as they are: Bethsaida at et-Tell (el-Araj lies at water level in our ground), Capernaum's basalt prayer house, Tiberias without a wall in summer 66, Mamre's wall (Herod or Hadrian; shown standing).
- Batch 3 (houses, crafts, trade): the 32 findings are in the second tab of the sources doc (main chat). Live since v141 (1798421946-a8c5, commit d566431, Dec 28); base new work on that commit or newer. Package: raw/city-sources/batch3/ (README). Lever mill in courts, mezuzot by who lives in the place (town-kit.js), baskets hold only year-round goods, black tips of round things repaired. Caesarea's theatre needs nothing. When live: update "מה נשאר לשנות במשחק" in the doc.
- fruit.py in batch3/town-kit changes tints and light inside baked files without a new bake (town, street, baked sites).
- Next: sources missed for Masada, Gamla, Caesarea, Yodfat, Magdala.
