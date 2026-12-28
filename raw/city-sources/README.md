# Cities by the sources, batch 1 (last put on the shared v119 tree of Dec 24, 15:43Z)

What it is: positions, sizes and buildings of the 28 cities corrected by excavations, Josephus and the rabbinic texts. The reasons per city are in the sources doc: (a private document of the owner)

## To take it into the game
`bash install.sh <game tree>` does everything below on the tree as it is now, and stops with an error if a place it edits has changed. Running it twice does no harm.
- src/engine/sites: city-plan.js, city-plans.json, city-grades.json; site.js (only the Machpelah branch); town-kit.js (only the `q.big =` test); baked.js (one line in the shader: stones tinted dark for basalt lose their yellow)
- assets/land/sites.json (Tiberias, Besara, Sebaste moved, the lake road runs through Tiberias, `cities.js?v=6`)
- assets/town/mt1.txt ... mt8.txt: eight NEW files, 22 MB together, for the asset store (upload_asset + store.json). The old town files did not change, so VERSION stays 1. A place fetches only the files its buildings need.
- tools/city-heights.mjs, city-grades.mjs (city-heights.mjs replaces city-heights.js: it reads the land packs without a browser, in a second)

The generator (`town-kit/*`) belongs in `/mnt/project-files/game-source/town-kit/`: mon2.py theatre, basilica, gate arch, palace, bath, granary; mon3.py Machpelah's wall and the round tower without brown patches (`mt8_k2`, takes the place of `m_k2`); `bash run.sh mt4` makes one set again.

## New words in city-plans.json
- `cv`: middle of the built ellipse across the street. `core` [u, v, hu, hv]: dense houses inside it, gardens and orchards outside. `wall` may be a list of ellipses.
- New buildings: `temenos` (a temple in its court), `track` (a stadium with covered walks), `store` (granaries).

## Pictures of a place
`tools/lane.sh <port> <city>` opens a local copy (port 8767, or BASE=...) and takes the views listed in `tools/views/<city>`.
