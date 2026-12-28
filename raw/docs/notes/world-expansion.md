---
written: 2026-12-17
name: world-expansion
description: Plan to grow the game world region by region across Judea and Samaria
---
- the owner asked (2026-12-16) to grow the world gradually, region by region, across Judea and Samaria. Cares about historical/biblical accuracy and real topography. Game year 66 CE.
- Plan doc (Claude Doc): (private)
- Proposed order: 1 Beth Horon ascent + Gibeon, 2 Mt of Olives/Bethany/Jericho road, 3 Bethlehem/Solomon's Pools/Herodium, 4 Hebron, 5 Benjamin/Gophna/Bethel/Shiloh, 6 Samaria (Shechem, Gerizim, Sebaste), 7 Judean desert/Dead Sea, 8 Jordan Valley. First region not yet confirmed by the owner.
- Data: Copernicus GLO-30 DEM (AWS s3://copernicus-dem-30m, commercial-use terms unchecked), PEF 1880 Survey maps to remove modern cuts, Itiner-e roads (CC BY 4.0), Pleiades for site coordinates.
- 2026-12-17: the owner asked to build regions 1-3 together. Built: explorer artifact (private) and game handoff in raw/regions/ (terrain_regions.js, chunks, sites.json, relief_judea_samaria.jpg for the big map, build/ scripts). Game axes: +X north, +Z east, 1 m; Temple at game (6,25); city box -980..1550. Game thread integrates; city layout is not exactly geographic.
- 2026-12-17 later: the owner asked for ALL Judea and Samaria, as many places as possible, all peoples of the period (Samaritans, Idumeans, Greek cities, Herodian, Romans). Terrain now N32.40-S31.25, W34.85-E35.58 (2412 tiles, 170 chunks, 28 MB); sites.json has 71 sites with people field and houses count. Game thread builds the actual villages from sites.json. All Josephus refs checked against Whiston/Niese on lexundria.com (works via web-fetch); 30 site positions set from Wikipedia coords (pos_src field), 41 still estimates.
- the owner wants a final self-review (bugs, perf, memory) on every delivery, without hurting quality or gameplay.
- Accuracy notes: most paved Roman roads came after 70 CE, so 66 CE roads are tracks; Neapolis founded 72 CE; Gerizim temple already ruined.
