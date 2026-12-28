# Far crowd and working animals as real NPCs

Base: GitHub idanmos/the-last-house, commit e1b41a5 (version 137). Written and measured on 136, moved to 137 and tested again there. Apply: `git apply npc-far.patch`, then `node make.mjs`. Only `src/` is in the patch. `data-version` is not raised; `lang_en.js?v=` is (138).

What changed
- `people/throng.js`: people beyond 11 to 13 m think with `shared/mind.js` (well, stall, neighbour, home, alms, prayer) and keep that errand when the player comes near or leaves. Families follow in at the door. Within 60 m they answer a galloping horse, a blade and a horn.
- `shared/way.js`: `ask` / `think`: ways through the streets, sought a little in every step (aim 1.2 ms, 0.7 on a phone; a single slice reached 6 ms at worst), with one shared memory of the ground. `lost` uses it too, so it no longer costs up to 25 ms at once. `vain`: sliding to and fro without coming nearer counts as stuck.
- `shared/mind.js`: `go` waits for the way; a door nobody could reach twice is left alone (`lost`).
- `shared/mind-people.js`: `abroad`, `keeps`, `bound` (a traveller says where the road leads).
- `shared/mind-beasts.js`, `life/town-life.js`: `tread`: the donkey of the threshing floor and oil press works in spells, stands at night, on the Sabbath and in rain, stops for whoever stands in its way, shies at a fast horse.

Measured on the bench, market of Jerusalem, 60 s (136 -> this)
- without any purpose: 141 of 499 -> 24 of 518. Phone mode: 93 of 286 -> 14 of 332.
- crowd script, 99th percentile: 8.4 -> 7.2 ms; phone mode 4.6 -> 4.8 ms. Phone mode mean, crowd and walkers together: about 1 ms a step more.
- doors reached by a way round corners: 4 to 5 of 60 -> about 3 of 4 (separate tries of the search alone).

On 137: 34 of 529 without purpose, 99th percentile 8.9 ms.

Checked: bench tests link and desk pass (desk draw calls jump to 932 to 953 in some runs, 2 of 5 with this and 3 of 12 on a clean 137: frames that redraw the shadows); phone passes except the known memory line (472 MB, the bench is counted). On 136 only: chapter 1 to its end and English in Chromium. No page errors except files missing from the repository.
Not checked: a real iPhone; towns whose data is not in the repository; the other chapters.
Known: standing soldiers of the towns are still posts and do not wake; about 1 in 10 of the far crowd wanders between errands.

Tests (bench/run.sh <port> "$(cat file)"): far.js (replace __SEC__), scen.js (HOURS), hov.js, arr.js.
