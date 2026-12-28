# Caesarea at the level of the sample street (Dec 24)

For the version after v117. It replaces today's Caesarea data; nothing else of the site moves (same place, same story points, same sites.json row).

## Put in
1. src/engine/sites/baked.js: already in the shared tree since Dec 24 (merged on the v117 file, which was the same as the one I worked on). baked-engine.patch shows the change.
2. Copy `baked/` (caesarea.js and 34 caesarea*.txt, 267 MB) over assets/baked/. caesarea_n0..n5 and caesarea_m0..m2 have new content under old names.
3. Upload the 34 .txt to the asset store and put the new ids and sha256 in store.json. The 10 old Caesarea assets are not needed once this is live.
4. src/city/avenue.js already holds stroll() (live since v116, silent until this data arrives).

## What the engine change does
- `ahead` in a site's entry: metres round the player for which the middle level is kept (Caesarea 280). Left out: whole site, as before.
- When a piece changes its level of detail, both versions are drawn for half a second, each on its share of the pixels, so nothing sharpens with a jump. This holds for every baked site.

## Measured (software drawing, so compare, do not read as real speed)
| place | old ms / triangles / mesh memory | new |
|---|---|---|
| phone, quay | 542 / 407 k / 48 MB | 556 / 381 k / 68 MB |
| phone, market | 682 / 473 k / 52 MB | 744 / 877 k / 84 MB |
| desktop, quay | 1510 / 756 k / 82 MB | 2127 / 1562 k / 137 MB |
| desktop, market | 1542 / 1163 k / 82 MB | 2316 / 2146 k / 147 MB |
- The quay on the phone is not faster than before. The dips to 23 fps in Idan's v115 report are not explained by this package.
- Middle level in memory: 30 to 44 MB within 280 m, up to about 50 MB while walking (pieces are dropped at 330 m). Near level up to 25 MB, far level 17 MB.

## Checked
- Ten story walks with the game's floor and wall rules: 11,296 steps, none blocked.
- Phone view, walk of 190 m: 67 changes of detail, no step at which a piece was missing.
- Arrival with the curtain on phone view: Caesarea, a jump to the east gate, Masada: everything in place when the curtain opens, no errors.
- game-tests.js: 10 of 10 on a copy of the v117 tree with this package.
- Not checked: a real iPhone; the seven chapters of the revolt.

## Facts and guesses
As in ../README.md. New guesses: which plaster has fallen, awnings, goods, plants, the 70 walks and the number of people in the streets.

## Rebuild
../build/ (gen.py, rich.py, tours.py, extra2.py) and ../build/tools/ (full.sh runs all: about 40 minutes; paths at its head point to the scratch folder it was made in).
