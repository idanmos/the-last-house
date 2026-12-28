# Gamla, 66-67 CE (second version, at the level of the sample street)
Put it into a game tree of v116 or later: `node apply.mjs <game folder>`. It copies four files, removes `gamla-page.js`, and makes three small edits (`city/avenue.js`: textures loaded once and shared; `land/wild.js`: far terrace lines on the Golan are dark; `land/sites.json`: `gamla.js?v=2`). Published files: still two, `gamla.js` and `gamla.txt`. After a change, raise `?v=` in sites.json (gamla.js) and in the `data` field of gamla.js (gamla.txt).

## The engine is shared
`src/engine/sites/gamla.js` holds only what is Gamla's own, the object `TOWN` (its comment explains every field), and includes `stone-town-worker.js` (unpacks the data and lays the stones; runs as a worker) and `stone-town-page.js` (ground, meshes, people, walking). Yodfat and Magdala use the same two files.

## How it works
- The town is stored as short records: rectangles of masonry with openings, flat sheets, placed models, and a coarse grid of traced light on each. The worker lays single stones only near the player, in four steps: round stones, flat stones, a wall with a drawn pattern, a plain far wall. Radii follow `window.__detail`; each step is laid several metres before it is needed. Placed models have a light far form.
- Light: Embree, sky + sun thrown back for four places of the sun + first and last sun of the day, the same scheme as the street (`avenue.js`), so the material uses the game's own light.
- Ground: `window.__landPatches` gets two patches, the wide ridge (5 m) and the town (0.5 m). Trodden earth, pebbles, sunk stones and weeds along the walls are drawn near the player.
- People: about a thousand standing people (`life.py`) drawn with the street's baked cloth through `__avenue.guests`, and walkers on the streets and on the path to the gate, there from the first moment.
- Arrival: `window.__areaBusy` names the town until ground, stones, things and people round the player are ready.
- Walking: heights from the 0.5 m grid; walls through a wrapper on `__siteHit`; roofs, stairs and wall walks through `__siteFloor` for the player only.
- `window.__siteState = {gamla:'breached'}` shows the siege: the broken wall, the fallen round tower, ramp and ram, and no townspeople. Anything else shows the whole wall.
- Named places: `window.__villageKit.gamla`. Link: `#at-gamla`.

## Build (`build/`)
`gen.py` (town; runs special.py, citywall.py, life.py, retain.py; uses ground.py, terrain.py) -> `models.py` -> `bake.py` (about 15 min; `flat` = stand-in light, `fast` = fewer rays) -> `pack.py` (writes gamla.txt; needs `npm i meshoptimizer` in ../nm). `cliffs.py` lists bare steps in the ground and `dup.py` lists doubled faces: run both before a bake. `town.pkl` and `light.pkl` are the finished town and light. The height tile is Copernicus GLO-30 N32 E035.

## Checked (Dec 24, software drawing, not a real phone)
On a build of the v116 tree with this package: game-tests.js 10 of 10 (run just before the last small change to the wall stairs and loose stones); all 24 named places reached on foot, in peace and in the siege state; all 406 open doors can be walked through; no script errors. On a phone in the street at detail 1: 1.2 to 1.9 million triangles and 380 to 490 draw calls in most frames, single frames up to 3.3 million when shadows and levels are redrawn. gamla.txt grew from 8.3 to 9.25 MB. Not measured: a real iPhone. The cause of the 10 second pause in the report from v115 was not proven; Gamla's own steps on the main thread took 80 ms at most here, and the town's shaders are now made before it is shown.

## Open
Small jagged bits of earth remain at a few steps in the ground, for example above the street by the basilica (`cliffs.py` lists 138 cells).

## From the excavations (IAA Reports 44 Gamla II, 56 Gamla III; 'Atiqot 50; Josephus, War 4.1-83)
Course, height above the sea (290 to 194 m) and widths of the city wall; the filled rooms by the synagogue; the breach (3.5 m) and its place; the round tower on the crest; the narrow passage (1.3 m) between twin towers; the water gate; the synagogue: hall, four rows of benches, columns and their heart-shaped corner ones, study room, stairs, ritual bath; the street beside it; the basilica (three aisles, about 16 x 15 m); the oil press with two arches and stone roof and its bath; the dressed mansion front; steep terraces with houses whose roofs touch the street above; local basalt, unpaved streets, flat mud roofs with stone rollers; the quarter left empty since about 10 BCE.

## Guesses
Plans of the ordinary houses and lines of most streets (only a small part was dug); all heights above what survives; the synagogue's roof (gable with high windows, after the excavators; Netzer thought it flat); the height of the round tower; roof and entrance of the basilica; exact position of the western buildings (tens of metres); use of the gates; the form of the Roman ramp and ram; colours of plaster; number of people (about 3,000 to 4,000 by estimate; Josephus gives 9,000 with refugees). The whole plan may be off by some tens of metres against the real ground. The street stalls, awnings, benches, goods, laundry and tools, their number and places, the colours of the clothes and how many people stand in each street are guesses from what is known of the period, not finds from these streets; the retaining walls on steps in the ground stand where the ground asks for them. Chapter 8 of Gamla II (ritual baths) and pages 63-112 were not available to me.
