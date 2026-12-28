# Yodfat and Magdala, laid stone by stone (Dec 24)
- `bash apply.sh <game tree>` puts both towns into a tree of v116 or later that already holds Gamla's shared engine (stone-town-*.js). Running it twice does no harm. It changes: stone-town-page.js (engine.py, five small corrections), src/story/north.js and sites.json (hook.py), src/engine/sites/{yodfat,magdala}.js, and adds assets/{yodfat,magdala}.txt (5.6 + 4.5 MB). Raise sites.json?v= in src/land/terrain.js with the release.
- Published files: two more (the .txt); the two .js replace the old ones.
- States: yodfat `siege` and `breach` through window.__siteState.yodfat; no rebuild, the town looks at it every frame.
- Build: yodfat.py / magdala.py (layout) -> bake.py (light, 8 to 15 min) -> pack.py. Common parts: lib.py, parts.py, models.py, life.py, retain.py. Checks: cliffs.py, dup.py, flood.sh (walk), local.sh, v.sh (picture).
- Facts: Yodfat finds (fresco house, mikvaot, cisterns, kilns, ramp on the north), Magdala finds (synagogue with the carved stone, second synagogue, paved streets, baths, harbour wall). Guesses: most houses and lanes, gates, heights of walls and buildings, street goods, how many people stand where, how far Magdala reached.

# apply2.sh (Dec 24, for v118): boats, trees, fields and surf, for the whole game
`bash apply2.sh <game tree of v117 or later>`; running it twice does no harm. No new published file; magdala.txt changes.
- src/shared/boat.js: the one boat. `__boat(THREE, sail)` meshes round the water line, `__boat.at(THREE, x, z, angle, sail)` on the water (nothing where it would not float), `__boat.afloat`, `__boat.floor` (height of the boards). Replaces __boatParts. Made by boatjs.py from models.py.
- src/shared/plant.js: `__root(x, z)` = foot of a plant, or null without ground or under water. Used by stone-town-page.js and stream.js.
- terrain.js: no tree in the water; life.js: no field in the sea (Dora); city-plan.js: harbour boats beside the mole where it is deep enough (Ptolemais had them on land); country.js: surf only along the shore line.
- Check: trees.js (paste in a page: trees off the ground), audit.py (all places).
