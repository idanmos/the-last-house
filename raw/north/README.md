# The Revolt in the North: land north of 32.40 N, Yodfat, Magdala and the chapter
Made for `game/src` as it was on Dec 23, 20:23 UTC (v112 and the porticoes).

## How to merge
1. Replace `game/assets/land/` as a whole with `land/` (59 packs instead of 84, so fewer files: 466 in the whole build).
2. In `game/`: `patch -p1 < north.patch`. It touches src/ and files.json. `files/` holds the same files, whole.
3. `node build.mjs`. Do Gamla and Caesarea after this one, with their own patches.

## What is in it
- Land: `src/land`. The Great Sea and the Sea of Galilee are sheets of water in `country.js`; `window.__seaAt(gx, gz)` gives the level.
- Yodfat and Magdala: `src/engine/sites/yodfat.js`, `magdala.js`, on the shared kit `site-kit.js`. They load on the way there.
- The chapter: `src/story/north.js`, six missions. `lane` needs Caesarea and `tower` needs Gamla. Each stays out of the list until its town is in the build.
- Direct links: `?at=yodfat`, `?at=magdala`, `?story=lane|wall|ram|mist|boats|tower`.

## Hooks
`window.__landPatches`, `window.__siteBuild[id]`, `file` on a sites.json row, `window.__siteState[id]` with `window.__siteRebuild(id)`, `window.__villageKit[id]`.

## Tools
`tools/yodfat`, `tools/magdala`: plan.py lays the town out, make.py puts the script together. land.py and places.py make the land; always run them against the ORIGINAL land folder, or villages are added twice. walk.js and walkm.js walk through the towns.

## Checked
All six missions ran to their end by autopilot: lane with Caesarea, tower with Caesarea and Gamla together. With all three packages the build has 481 files. auto.js and play.sh in tools/ are the autopilot. Not measured: a real iPhone. The seven revolt chapters ran to their end on it, and game-tests.js passed 10 of 10. After that run only Yodfat changed (the bank reaches the wall, the great ram and its crew); the ram mission and the walk through the town were run again.
