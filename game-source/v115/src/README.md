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
