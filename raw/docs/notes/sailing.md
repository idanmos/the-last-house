---
written: 2026-12-27
name: sailing
description: Boarding and sailing a boat from any quay (sail.js); state, links, traps
---
- Dec 24 (14:36 local): the owner asked: "קרוב לרציף אפשרות להפליג" (near a quay, an option to sail). Built for every harbour by the thread that holds this request. Package and README: raw/sailing/ (apply.py, src/, tools/).
- Live since v120 (Dec 24). Fixes of Dec 24 evening (steering back to land, clothes that vanished after walking away, white faces) are in the live v136 (compared file by file, Dec 27). The live source is github.com/idanmos/the-last-house (AGENTS.md there is its status file), not game/src. Not checked: a real iPhone. People who sit in a moving thing need `rider: true`, or crowd.js moves them out of "walls" once a second.
- Links: #sail-<id>: caesarea, ptolemais, dora, sycaminum, magdala, tiberias, capernaum, bethsaida, gergesa, hippos, feshkha, engedi.
- src/shared/sail.js is the shared part (no place names); src/content/berths.js holds places and obstacles in the water. __boat.at registers its boats as obstacles by itself (__boat.placed).
- Also in the package, for the whole game: the height of all seas near the eye was wrong by up to 1 m (two triangles 70 km long; cut finer now in land/country.js); places north of 60 km were never saved; the camera went into the head with one's back to the sea.
- Traps: `W` keeps its direction while held (aimFromStick), so a test must release it before a new yaw. Three pages at once need 3 to 5 minutes to arrive here. appearance % 3 === 1 makes a woman.
