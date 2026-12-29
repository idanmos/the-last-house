# Scripts of 26 and 27 December 2026

Working scripts of versions 122 to 134, kept as they were. Most were replaced by `bench/` and `make.mjs`; the paths in them (`/root/lh/...`) are of a machine that is gone, so change them before a run.

| file | what it did | now |
|---|---|---|
| `t1.js` `t2.js` `t3.js` | load the game, take a picture, count draws | `bench/bench.js`, `snap.js`, `tris.js` |
| `make.mjs` `make.sh` | the build | `make.mjs` at the top |
| `air.js` `mont.js` | pictures of places from the air, side by side | `raw/caesarea/build/air` |
| `comp.js` `c5.js` | find pieces of the old city that hang in the air | nothing: still of use |
| `sl.js` | a plan of where one can walk round a spot | nothing: still of use |
| `off.py` | from a place in the built file to the line in the source | nothing |
| `stand.py` `stand_caesarea.mjs` `gnd.mjs` | plain boxes for the big town files before they were here | the real files in `game/` |
| `p122.py` `p122b.py` `p122c.py` | the changes of version 122 | git |
| `fly.js` `turn.js` `late.js` `hang.js` | flight, steering, late errors, where a run hangs | `bench/eagle.js`, `flick.js` |
| `look.py` `map.js` `glt.js` `r.sh` | the wheel on a phone, the map, the graphics library, a call to the server | `bench/wheelt.js`, `srv.js` |
