# Sailing from the quays

Asked for on Dec 24: "near a quay, an option to sail". Beside a waiting boat the button "הפלגה בסירה" appears. The player walks to the stern and steers, two men row, the sail opens when the wind comes from behind, and beside any quay or beach the button "ירידה לחוף" lets the player off.

## Files
- `apply.py <game tree>`: puts the two new files in and makes small edits in existing files. It may be run twice. It stops when a place it edits has changed. Order: after north/towns/apply2.sh and the ground patch.
- `src/shared/sail.js`: the shared part. It names no place.
- `src/content/berths.js`: where boats wait, and what stands in the water that nothing else knows of (ships and statues at Caesarea, the breakwater of Magdala). Made by `tools/mk.py`. Published as `sail.js`.
- `tools/`: tests. `srv.js` keeps a browser open, `ev.js` runs a script in it, `tour.sh` goes from place to place: boards, sails 70 seconds, comes back, lands, walks away.

## How it behaves
- Links: `#sail-<id>` opens the game beside the boat. Ids: caesarea, ptolemais, dora, sycaminum, magdala, tiberias, capernaum, bethsaida, gergesa, hippos, feshkha, engedi.
- To add a boat: one line in `__sail.berths`: [id, x, z, heading, 1 if its men rest on the Sabbath]. Find a free spot with `tools/find.js`, then run `tour.sh` on it.
- A boat put down with `__boat.at` is an obstacle by itself. Anything else that stands in the water goes into `__sail.ships`.
- A boat touches nothing: `free()` checks ground, quays, walls, ships and other boats. The men push off sideways first, and the oars trail where there is no room.
- One may land only where one can walk on from (`standBy`).
- On the Sabbath the boats of Jewish places stay tied up.
- While aboard the game saves the place on shore where one boarded.

## Also fixed here, for the whole game
- `land/country.js`: the water sheet was two triangles 70 to 85 km long, and its height near the eye came out wrong by up to a metre, differently from every side. It is now cut finer round the player.
- `game/save-and-settings.js`: places north of the 60th kilometre, or lower than 500 m under the Temple, were never saved.
- `game/camera.js`: standing on a quay with the back to the sea the camera no longer jumps into the player's head.

## Facts and guesses
Harbours are known at Caesarea, Dora, Ptolemais, Magdala, Capernaum, Tiberias, Gergesa and below Hippos, and Josephus speaks of boats on the Dead Sea (War 4.439, 4.481). The boat follows the hull found at Ginosar. Guesses: the exact spots, boats at Sycaminum, En Gedi, Ein Feshkha and the shore below Bethsaida, and the speeds (1.6 m/s rowing, 2.3 hard, at most 3.5 under sail).
