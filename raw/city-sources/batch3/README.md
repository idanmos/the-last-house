# Batch 3: houses, crafts and trade by the sources (Dec 27)
Base: GitHub idanmos/the-last-house, commit 6b5c323 (version 136). Nothing here is published.

## Install
1. In a clone at that commit: `git apply batch3.patch`, copy `files/*` over `game/`, `node make.mjs`.
2. The 43 files under `files/street` belong to the version itself. The files under `files/town` and `files/baked` are in the asset store: upload them and put their new ids and hashes in `store.json` (`sha256.txt` lists them).
3. Raise `data-version` yourself. The `?v=` of the pieces, of town, Masada, Caesarea and `sites.json` are already raised (`main.js` still asked for `sites.json?v=121`; now 137, as elsewhere).

## What changes
- **Mill**: `p_mill` is now a lever mill of basalt on a stone bench. The old hourglass mill is `p_donkey`, placed only behind shop fronts in houses of the `city` family.
- **Mezuzah**: on the right post as one enters, at the start of the upper third (Menachot 33a). Drawn by `town-kit.js` for every house with a door where the people are Jewish, Idumean or of Herod's house (`sites.json`, hamlets, Jerusalem), in every stone family. None in Samaritan and Greek places. No new data.
- **Baskets**: no etrogs, fresh grapes or fresh figs, since a basket stands there all year. They are now cheeses, dates and dried figs. Vines on pergolas keep their grapes. Done by colour in the baked files (`town-kit/fruit.py`), so shapes and light are as they were.
- **Black tips**: the point of every loaf, fruit, heap and jar had no direction and was drawn black. Repaired in all baked files by the same script, and at the root in `kit.py` (`lathe`).
- **Theatre of Caesarea**: nothing to do. `bowl()` in version 136 can be walked with the real town data: all six stairs, no blocked spot from the first row to the gallery.

## Guesses
Height of the bench, pole and peg of the mill; the form of the mezuzah case; cheese as what fills the etrog baskets. The stone sizes fit published lever mills.

## Checked
On the bench, with the full town data: link, phone and desk checks pass, 630 draw calls, no errors. One check fails with and without this batch: game heap under 400 MB (460 to 515 MB before, 494 to 518 MB after, and it moves that much between runs of one build); that limit was set with the small stand-in data. Not checked on a real phone.

## Seen, not touched
In Tekoa a stair to a roof runs across the door of a side room. In some court walls one can look past the dark sheet of a rear window into the hollow house (`part()` in town.py, the `rear` opening).

## Generator
`town-kit/` holds changed town.py, gen.py and kit.py; copy them over game-source/town-kit before the next bake. Only set `p` was baked again.
