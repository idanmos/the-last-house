---
written: 2026-12-22
name: canaan-map-66
description: Whole-land map of 66 CE, its data files, method and what is estimated
---
- the owner asked (2026-12-21) for the full map of "the land of Canaan" in the game's period, as accurate and detailed as possible. Read as: whole land, both sides of the Jordan, Berytus/Damascus to Aila, 66 CE.
- Map artifact: (private) (Hebrew, Leaflet; not yet reviewed by the owner).
- Data for the game: raw/canaan66/ (README.md, data/*.json + sites.csv, src/ scripts). 332 curated sites with certainty A/B/C, 58 territories, 35 roads, 31 rivers, 196 unchecked Pleiades extras.
- Verified against original texts: Josephus, Pliny, Strabo, NT and Mishnah refs. NOT verified one by one: Bible, Talmud, Ptolemy, Eusebius, inscription and archaeology notes.
- Estimated: borders and road lines (modelled on terrain), Dead Sea level (-395 m; Bookman 2004 gives a 390-415 m range), Hula outline (hand drawn; rerunning hydro.py loses it, copy in src/water.npz).
- Dec 22: the owner approved making it the game's world map. Live in v88 (1797911153-f507):
  - ui/map_world.webp is a 200 m/px parchment relief over 33.70–37.00 E, 29.30–34.00 N, from Copernicus GLO-90 (AWS bucket copernicus-dem-90m).
  - ui/map_land.webp and ui/land tiles were re-rendered from GLO-30 in the same style.
  - Render script: /tmp/wide/rend.py (lost on restart). It uses canaan66 src/water.npz for sea and lakes and the RAIN table from tiles.py for green.
  - land66/map66.json holds the simplified layers. ui2.js draw66 draws them.
  - Sites within 2.5 km of a game place are skipped; tiers show by zoom.
  - Cards: jShowCard(name, la, lo, info).
