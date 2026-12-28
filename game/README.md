> **Out of date (Dec 27). Do not build a release from this folder.** The live game is version 136 or later. Its source is
> https://github.com/idanmos/the-last-house (start with AGENTS.md there); it already holds everything from this folder.
> Before any publish: read the live version id and the newest commit, and work on top of them. This folder stays as an archive of version 122.

# The Last House: source

    node build.mjs            builds the published game into dist/
    node tests/game-tests.js  checks it in a browser (serve dist/ on port 8766 first)

- `src/` is the code, in folders by subject. Edit only here.
- `assets/` is everything copied as it is: pictures, sounds, land and city packs, libraries, baked data.
- `files.json` says which source file makes each published script or style. A new script needs a line here and a `<script>` line in `src/index.html`.
- `dist/` is made by the build. Never edit it.

| folder | what is in it |
|---|---|
| core | maths, seeded random, movement, routes, language, start-up |
| engine | the Three.js picture: materials, light, sky, post effects, the frame |
| engine/sites | each site outside the city: Masada, Herodium, Jericho, villages, tombs |
| render | the older drawing code: city packs and the fallback without Three.js |
| temple, city, land | what is built: the Temple, the streets and houses, hills and plants |
| people, animals, life | bodies, crowds, herds, daily life |
| game | player, camera, input, loop, saving, combat, gear |
| story | missions, regional stories, finds |
| ui, css | map, compass, panels, codex |
| sound | ambience, synthesized sound, music, voice |
| content | texts: English, sources, codex |

## Shared parts: build once, use everywhere
Look here before writing something new. A place gives data to a shared part; it does not carry its own copy of the code.

| part | file | what it does | state |
|---|---|---|---|
| ground | shared/ground.js, shared/up.js | `__ground`: the surface a body stands on. Whatever low thing you draw, hand it over with `skin(id).add` or `many(id, meshes)`; then nobody sinks into it. How to use and measure: /mnt/project-files/ground/README.md | in use |
| way | shared/way.js, land/roadways.js | `__way`: who may stand where and a route round obstacles. Hand in what is solid with `things(id, list)` or `people(id, list)`; move everybody with `step(q, x, z, r)`. The header of way.js lists the calls. Tests: /mnt/project-files/game-source/way-tests | in use |
| mind | shared/mind.js | what a person or an animal wants to do | in use (rules and tests: game-source/mind/README.md) |
| view | engine/frame.js, engine/shader-gate.js | `window.__lodAt`, set once a frame: the point from which every distance for detail and streaming is measured, never the camera itself. New materials in play go through shader-gate.js on their own | comes with v118 |
| boat, plant | shared/boat.js, shared/plant.js | `__boat`: a boat with a closed floor, only where the water is deep enough; `__root(x, z)`: the foot of a plant, or null where none can stand | in use |
| sailing | shared/sail.js, content/berths.js | a boat the player boards, steers and leaves; one line in berths.js adds a boat. Rules and tests: /mnt/project-files/sailing/README.md | in use |
| packed data | shared/unpack.js | opens packed pictures and pieces of stone, in a page or a worker | in use |
| traced light | shared/traced-light.js | worker pool, geometry and shader of stones whose light was traced beforehand; `tracedHour(sun)` | in use |
| town houses | engine/sites/town-kit.js | houses from parts, drawn many times | in use |
| stone town | engine/sites/stone-town-*.js | a whole town from short records (Gamla, Yodfat, Magdala) | in use |
| baked site | engine/sites/baked.js | a site with light traced beforehand (Masada, Caesarea) | in use |
| small pieces | engine/sites/site-kit.js | doors, yards, wells, baths | in use |

- One file per part, with a line at the top that says what it does and how to call it. It names no particular place.
- A part owns its subject: nobody else computes ground height, routes or detail levels.
- A fault is fixed in the part, so it is fixed everywhere.
- `avenue.js`, `baked.js`, `gamla.js`, `yodfat.js` and `magdala.js` are also their own workers: a file they include must not touch `window` or `document` when it loads.

## Rules
- One subject per file, about 400 lines at most.
- `people/person/` and `render/webgl/` hold the steps of one long function each (`person()`, `hardware()`). The steps share that function's variables.
- `//@include x/y.js` puts a file in place of the line. `street.js` and `engine/main.js` are lists of these. The order matters: a file may use at load time only what comes before it.
- The build stops on a syntax error and on more than 512 files, the host's limit.
- Versions in links (`?v=`) are made by the build from the file's content. Do not change them by hand.
- The version people see in the speed report is `data-version` on `<html>` in `src/index.html`. Raise it with every release.
- Land packs (`assets/land/packs`) are compressed by the build, and the game reads only that form: test from a build. When land data changes, raise `?v=` in `land/terrain.js`, `engine/main.js` and `life/life.js` together.
- A version may weigh 256 MiB at most (the build prints the weight). Big data goes to the artifact's asset store (1 GiB): upload the file, write its id and sha256 in `store.json`, and the build leaves it out. Code reads the id from `window.__store` (see `abs()` in `engine/sites/baked.js`). A changed file needs a new upload; the build stops if you forget.
- For a local copy with every file in place: `node build.mjs --all-files out`. To leave a site out: `--without=caesarea`.
- City packs (`assets/regions`) still have a hand-kept number: `PV` in `src/index.html`. Raise it after a re-bake.

## Publish
`node tools/changed.mjs <live-sha256.json>` lists the built files that differ from the live ones. Publish only those, never everything:
the shared folder changes the bytes of pictures and sounds. Save the hashes of the live files again after each publish.

`tools/import.cjs` and `tools/land-packs.mjs` made this tree from the flat published game. Do not run the import again: it deletes `src/` and `assets/`.
