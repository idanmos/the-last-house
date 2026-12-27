# The Last House: everything an AI agent needs to go on with this game

This is the one status file of the project. Read it to the end before you change anything. It holds the rules, the state, the open list, the plans, and the decisions that are already made.

## 1. Rules for every agent (the owner's own)

1. **Keep this file true.** With every version you put live, whenever the open list changes, and whenever you stop midway: update sections 3, 4 and 16, and push them together with the matching source. If this file and the code disagree, the code is right; fix the file.
2. **Orderly commits, each one pushed.** One subject per commit, with a clear message. Never one big dump. Never rewrite history, never force push.
3. **Every commit names the AI agent that made it.** The message ends with a line of its own: `AI-Agent: Claude`, `AI-Agent: Gemini`, and so on.
4. **This is the only status file.** Do not start a second one. `README.md` is a short introduction, `GEMINI.md` only points here.
5. The repository is public. Keep out: secrets, keys, private links, personal details, and material whose licence does not allow it (section 12).
6. Work that is not finished goes on a branch of its own, and section 3 says so. `main` always holds exactly what is live.

## 2. The game and its goals

**הבית האחרון / The Last House**, by Idan Moshe. An open world in the browser: Jerusalem and the whole land in 66 CE, the year the great revolt began. It is built with Three.js r170 (WebGL 2) in plain JavaScript, with no framework, and runs on a phone, a tablet and a computer. The game is in Hebrew, right to left, with a full English layer.

What the owner wants, in his words or close to them:
- An open world as faithful to the period as possible, that looks and behaves realistically. The look of a big studio game, on phone, tablet and desktop.
- Every building and site is reconstructed as accurately as possible, from all the known sources. No shortcuts, no placeholders. Numbers of people, animals and villages as they probably were.
- **Every remark about one place is fixed everywhere** in the game, in the shared part.
- Nothing loads or changes in front of the player. A whole area is made ready behind a curtain.
- Quality is measured once at the start and then held. No constant self-tuning.
- Everything makes sense: nobody walks through things, nobody sinks into the ground, every person and animal has a will of its own.
- Build a part once, airtight, then use it everywhere.
- Motion is natural and beautiful. Nothing pops, jumps or cuts.
- The layout suits right-handed players. Controls stay simple.
- Direct links (`#name`) that open the game at the thing to look at.
- Simple code.
- The credit line on the opening screen, exactly: "הבית האחרון - מאת עידן משה".

The owner writes in Hebrew. Answer in Hebrew, short and without jargon.

## 3. State now

| | |
|---|---|
| Live | **version 134**, 27 December 2026 |
| Where | https://claude.ai/artifact/WgfgJgLeETfBJxJiCDE2SP (public page, published by Claude) |
| `main` | version 134, file for file what is live (checked by hash), except what section 12 lists |
| In work | branch **`eagle-v135`**: the vulture is rebuilt. Not finished, not live |

The version number is `data-version` in `src/index.html`.

## 4. Open list, in order

**1. The vulture must look real (branch `eagle-v135`).** The owner on version 133: the flight is really beautiful, but the bird is ugly and looks like a box.
- Where: `src/game/bird.js` (body and pose), `game/ui/feathers.webp` (made by `tools/feathers.py`), `src/game/flight.js` (when it shows).
- Done on the branch: a new body, ruff, head with hooked beak, feathered legs with talons, and wings whose feathers are laid one by one on the bones, so the wing folds as a real one. Compared with photographs of *Gyps fulvus* in standing, take-off, glide and landing (`node bench/still.js`). The player's belt and sandals now melt away with the rest at take-off (`melting()` in `src/people/human.js`). The way out at take-off no longer leads through a door (`way()` in `flight.js`).
- Left: run `bench/newp.js` and `bench/eagle.js` on it, make the wheel's picture of the bird again (`bench/snap.js eagle`, `bench/snap.py`, `tools/wheel-art.py`), publish as 135, merge into `main`.
- Done when: close pictures of all four poses stand beside the photographs without looking like a model of boxes, 18 of 18 landings pass, and the owner agrees on his iPhone.

**2. The theatre of Caesarea is hollow.** From the stage the seats float in the air. Under and behind the rows there is nothing but thin loose pillars, and one sees houses, sand and sky through it. The back wall behind the upper colonnade is torn into slanted triangles, and shards hang under the gallery.
- Where: the baked town, `game/baked/caesarea.js` (records, `seats()`, `sides()`) and `game/baked/caesarea*.txt` (the stones, **not in the repository**, see section 12). Drawn by `src/engine/sites/baked.js`. The model is made by `theatre()` in `gen.py`, which is not here either.
- What is known: each piece has three levels: near (`caesarea_nX`), middle (`caesarea_mX`), far (`caesarea.txt`). The middle one keeps about a sixth of the triangles, which probably tears the wall. On a phone the near level is drawn only within about 10 m, the middle one to about 50 m, the far one beyond (`stream()` in `baked.js`, `R0` and `R1`), so from the stage the seats are always middle or far. The space under the seats was probably never modelled. Neither is proved: nobody has looked at the real stones outside the live game yet.
- The way out without the model: close it in code, in `caesarea.js`, the way `sides()` already adds the side walls: the seating down to the ground, a curved outer wall with vaults, a whole back wall behind the gallery. Keep the real entrances (the passages at both sides, the stairs) open.
- Done when: from the stage and from outside no sky shows through, one can still walk from the stage up the seats and out, and the owner agrees.

**3. Sail from any ship or boat** (asked on 27 December). The player walks up to any vessel, the large sailing ships included, boards it and sails it, each with its own size, height and speed, and lands wherever it can.
- Where: `src/shared/sail.js`, `src/content/berths.js`. Today only the fishing boat sails, from the 12 places in `__sail.berths`. The big ships of Caesarea are only drawn, and `__sail.ships` lists them as things to avoid. Other drawn boats: `__boat.placed`, and `boats` in the kits of the towns.
- Mind: a ship that is baked into the stones of Caesarea would leave its picture behind when it sails away.
- Done when: every vessel one can reach on foot in the harbours, on the coast, on the Sea of Galilee and on the Dead Sea can be boarded, sailed and left, and nothing is doubled or left hanging.

**4. Sound of hobnails** under a soldier's sandals on stone. Where: `src/sound/synth.js` (steps), `src/people/crowd.js` (who walks). Found: hobnails of the period in excavations. Done when a patrol can be heard on paving and not on soil.

**5. A coloured hair net** under the veil of some women, by the finds of Masada. Where: `src/people/human.js` (`veilMesh`, `fringe`). Done when some women show its edge at the forehead.

**6. A shorter first arrival in Jerusalem.** 22.3 s on the owner's iPhone with version 127 (city 20.2, animals 9.4, houses 6.9). Version 128 already asks for the slow files earlier and fetches the map sheet once; it was not measured again. Where: `src/game/arrival.js`, `src/render/stream.js`. Done when a report from the iPhone shows a clearly shorter time.

**7. Left to the models** (need the raw materials, section 12):
   1. The mill in the courts: a lever mill of basalt on a stone bench (Olynthus type), not a donkey mill. Lower slab 0.62 x 0.56 x 0.12 m, upper stone 0.46 x 0.42 x 0.17 m with a slit hopper, a pole 1.2 m long on a peg. Donkey mills only in bakeries of the Greek cities. Same shape in code: `baker()` in `src/city/artisan-lane.js`. Source: Frankel, AJA 107 (2003).
   2. Mezuzah cases on the doors of houses outside Jerusalem: right post, start of the upper third, about 0.10 x 0.02 m.
   3. Etrogs and fresh grapes only in their season, not in every basket all year.
   4. Real low steps in the theatre of Caesarea. Then take `seats()` and the twelve added steps out of `caesarea.js`.

**8. Small open ideas from the sources**: the money changers' tables in the Temple by their dates (15 and 25 Adar), a glass workshop.

**Waits for the owner:** a performance report from the market of Jerusalem on his iPhone; how the wheel of the animals feels under a finger; sound and speed on a Mac.

## 5. Plans, and ideas that are not approved

**Planned, not started**
- The rest of the land at the level of Jerusalem's sample street, area by area.
- More stories in the far regions.
- Recorded motion for fighting.
- An ordered comparison with reference photographs, for light and materials.

**Depends on people, devices or money**
- Voice acting in Hebrew. Free voice banks need a licence check. Today people speak with the device's own voice.
- Tests with real players: five who finish a chapter without help, then 20 to 50. Balance of the fights was never checked by a real player; an autopilot finished the chapters.
- A historian or archaeologist to review it.
- A site of its own (section 11).

**Ideas the owner raised, not approved for work.** Ask before starting:
- The phone as a remote control for the game on a computer. Only floated. On the claude.ai page it could work through its live rooms, with the same account on both devices; the delay is unknown. On a site of its own it needs a small WebSocket or WebRTC server.
- Petra, Alexandria and Arabia (the incense road, Hegra) as a sequel.

## 6. Decisions already made, with the reason. Do not undo them

- **Stay on Three.js r170.** r188 was not faster in two measurements and breaks part of the drawing.
- **No WebGPU.** Walls, clothes and water are written in GLSL that it does not take; it would be a rewrite, and it could not be tested.
- **No Unreal, no paid video tools.** Unreal would replace the browser game.
- **Joystick on the right by default**, with a switch in the accessibility settings. The owner plays upright with one hand. Sideways, the actions sit under the left thumb.
- **One button for all animals.** It opens a wheel with horse, camel, donkey and eagle. The animal comes to the player. There are no separate buttons.
- **The stick flies the bird directly**: up climbs, down descends, sides turn, in proportion to the push. Let go, and it flies level.
- **Landing is always in a new place**, where the bird comes down. The player never returns to where the flight began.
- **Every way to Caesarea ends on the stage of the theatre.** A saved game keeps its own spot.
- **The small coin is the issar** (24 to a denarius). Loaf 2, sheep 96, a pair of doves 6, by the Mishnah. The perutah stays for alms.
- **Flat roofs in Sepphoris and Tiberias**, more people in the market on Monday and Thursday mornings: both by the sources.
- **The day keeps its pace, and quality is fixed at the start.** The owner disliked constant changes.
- **What is a guess is said to be one**: house plans of most towns, the lanes, 788 of the 830 hamlets, and the exact course of the roads.

## 7. Build, run, test

Needs Node 22 or newer. The build and the server need no packages.

```
git clone https://github.com/idanmos/the-last-house && cd the-last-house
node make.mjs        # src/ -> game/
node serve.mjs       # http://localhost:8080
```

`game/` is a complete static site: any web server can serve it. It has to be served; opening `index.html` as a file does not work.

**Edit**
- Code: only in `src/`. Then `node make.mjs`. Never edit the built files (the 46 names in `files.json`) in `game/`.
- Pictures, models, sounds, land data, `game/baked/*.js`: directly in `game/`. They have no other source here.
- A new script needs a line in `files.json` and a `<script>` line in `src/index.html`.
- New text on the screen is written in Hebrew in the code and needs its English in `src/content/english.json`.

**Release**
1. Raise `data-version` in `src/index.html`.
2. If you changed `game/land/sites.json`, raise its `?v=` in `src/index.html` and `src/land/terrain.js`. If you changed `english.json`, raise `lang_en.js?v=` in `src/core/lang.js`. If you changed `game/baked/caesarea.js`, raise its `?v=` in `game/land/sites.json`. All other `?v=` are made by the build.
3. Build, test, publish, compare what is live with what you built, commit, push, update this file.

**The bench** runs the built game in Node, with jsdom and a software WebGL. It is not a browser and not a phone: no page layout, no sound, no real speed. It proves logic, positions, errors and still pictures.

```
cd bench && npm ci
node layout.mjs                    # buttons on 15 screens, both hands: no overlaps. After any change in src/ui/judean.js
node --expose-gc tests.js phone    # loads, right to left, no errors, memory
node tests.js desk                 # saved spot, draw calls, still picture (then: python3 stillcmp.py)
node tests.js link                 # ?at=herodium
node wheelt.js                     # the wheel of the animals: finger, keys, gamepad
node mountc.js city|story          # calling and riding each animal
node newp.js market,upper,pool     # flights and landings: the player goes on from where the bird came down. Also hills, kinneret, theatre
node climb.js                      # the stick in the air
node eagle.js upper pics x         # a whole flight in pictures (bench/out/), then python3 sheet.py
node caes.js map|link|hash         # every way to Caesarea
node walk.js 0 1 herodium          # a visitor that covers all the ground of a place and reports where one is shut in
node walkcity.js 0 4               # the same for every place in Jerusalem (parts 0 to 3 of 4)
node still.js                      # the bird alone, close up
./up.sh 7001 '#market'             # keeps the game up; ./run.sh 7001 'return p.x' runs code in it; B.pic('name') takes a picture
```

- The small files in `bench/stand/` stand in for town data that is missing. Houses are plain boxes then.
- Known and old: `tests.js phone` reports more than 400 MB, because the bench itself is counted. `tests.js desk` reports about 1220 draw calls against a wish of 900. Both were the same several versions ago.
- Each run loads the game in 10 to 40 s. Run independent ones side by side, but not more than there are cores.

## 8. The map of the code

| folder in `src/` | what is in it |
|---|---|
| `core` | maths, seeded random, movement (`motion.js`), routes, language, start |
| `engine` | the Three.js picture: materials, light, sky, post effects, the frame. `main.js` is the list of parts |
| `engine/sites` | sites outside the city: baked towns, stone towns, town kit, Masada, Herodium, Jericho, villages, tombs |
| `render` | the older drawing: city packs, and the fallback without Three.js |
| `temple`, `city`, `land` | the Temple; streets, houses, rooms; hills, plants, villages |
| `people`, `animals`, `life` | bodies and clothes; horses, herds; daily life, caravans, `npc.js` (names, trades, memory) |
| `game` | player, camera, input, loop, saving, fighting, gear, `flight.js`, `bird.js`, `mounts.js`, `arrival.js` |
| `story` | missions, regional stories, finds |
| `ui`, `css` | HUD (`judean.js`), wheel (`wheel.js`), map, compass, codex, settings (`access.js`) |
| `sound` | ambience, made sound, music, voice |
| `content` | English, sources, codex texts, berths |

- A line `//@include x/y.js` is replaced by that file. All scripts share one global scope. The order in `src/index.html` and in the include lists matters: a file may use at load time only what comes before it.
- `game/regions` city packs, `game/land` terrain, `game/street` the sample street, `game/town` and `game/baked` towns with light traced beforehand, `game/pbr` materials, `game/people` bodies, `game/ui` pictures.

**Shared parts. Look here before you write something new; a fault is fixed in the part, so it is fixed everywhere.**

| part | file | what it does |
|---|---|---|
| `__ground` | `shared/ground.js`, `shared/up.js` | the surface a body stands on. Hand over any low thing you draw with `skin(id).add` or `many(id, meshes)` |
| `__way` | `shared/way.js`, `land/roadways.js` | who may stand where, and a route round obstacles: `things(id, list)`, `people(id, list)`, `step(q, x, z, r)` |
| `__mind` | `shared/mind*.js` | what a person or an animal wants to do |
| `__lodAt` | `engine/frame.js` | the point from which every distance for detail is measured. Never the camera itself |
| shader gate | `engine/shader-gate.js` | new materials in play go through it, so nothing freezes |
| `__boat`, `__root` | `shared/boat.js`, `shared/plant.js` | a boat with a closed floor; the foot of a plant |
| sailing | `shared/sail.js`, `content/berths.js` | one line in `berths.js` adds a boat |
| `MOUNTS` | `core/motion.js`, `game/mounts.js` | one table of traits for horse, camel and donkey |
| `__areaBusy` | `game/arrival.js` | anything that loads adds a function here; the curtain waits for it |
| `__frameFX` | `engine/frame.js` | work to do once a frame |
| town houses | `engine/sites/town-kit.js`, `town-lot.js` | houses from parts, drawn many times |
| baked site | `engine/sites/baked.js` | a site whose light was traced beforehand |

**Units.** Metres. **x runs north, z runs east**, y up: `landGame(lat, lon)` gives `[6 + (lat - 31.7781) * 111000, 25 + (lon - 35.2354) * 94370]`. The Temple Mount is near the origin. A heading of 0 looks to -z.

**Links into the game:** `#market`, `#temple`, `#street`, `#caravan`, `#theatre` (stage), `#theatre-seats`, `#at-<site id>`, `#sail-<berth>`, `#eagle`, `#eagle-<place>`; `?at=<site id>`. The list is in `src/game/start.js`.

**Keys:** H opens the wheel (hold and choose with arrows, or 1 to 4), Z the eagle. Gamepad: Y the wheel.

## 9. Limits

- iPhone: 60 frames a second is the aim. Measured once, on version 127, iPhone with iOS 27.3 in Chrome, at Caesarea: middle 59.9, 2.6% uneven frames, script 4.7 ms a frame, 244 draws, 631 thousand triangles. The market of Jerusalem, the densest place, was never measured.
- The simulation runs 30 times a second on a phone, and the picture is interpolated between steps. Anything that moves must be interpolated too.
- Memory on a phone: aim under 400 MB.
- The current host: a version holds at most 512 files and 256 MiB.
- Players send a report from the settings, "דוח ביצועים ותקלות". It names frame times, slow files, arrival times and faults.

## 10. Traps that already cost time

- A `//` comment in the middle of a long line switches off the rest of that line. Comments go at the end of lines.
- `avenue.js`, `baked.js`, `gamla.js`, `yodfat.js` and `magdala.js` are also their own workers. What they include must not touch `window` or `document` while loading.
- `customProgramCacheKey` is needed whenever `onBeforeCompile` differs between materials, or one gets the other's shader.
- Materials in `RIG` (`people/human.js`) are shared by everyone. Changing one for the player changes it for the whole crowd; clone it first.
- A material built during play freezes the picture for a moment. Build it behind the curtain, through `__areaBusy`.
- A camel or donkey that is called needs a ground height before its first frame, or its feet become NaN and it vanishes.
- `freeSpot()` moves the player to open ground. It must not run for a spot that has a view of its own (`k.look`), or one is led out of the theatre.
- Measure distances for detail from `__lodAt`. From the camera, houses flicker when the view turns.
- Faces without a direction in the city packs turn black; `engine/city-cells.js` gives them one.
- `english.json` is large. Add single lines; do not reorder it.
- Pictures from the bench never showed the stones of Caesarea, Masada or Gamla. A clean picture there proves nothing about those towns. The owner's screenshots showed faults the bench could not.

## 11. What depends on Claude, and what replaces it elsewhere

The code uses **no** Claude or claude.ai programming interface: no `window.claude`, no database, no accounts. Progress is saved in the browser's `localStorage`. Two things tie the live copy to its host:

1. **Publishing to the link in section 3.** Only Claude, working for the owner, can change that page. Another agent cannot. Elsewhere: publish `game/` on any static host. GitHub Pages works in principle (public repository, folder under 1 GB): copy `game/` to a branch such as `gh-pages`, and the owner switches it on in the repository's settings. It was never tried.
2. **The asset store.** 59 big files live beside the page and are asked for as `/_blob/<id>`. `store.json` lists path, id and sha256; the page holds the list in `window.__store`, and `abs()` in `src/engine/sites/baked.js` uses it. The normal build writes an empty list, so every file is asked for at its plain path under `game/`. Elsewhere: put the files at those paths and nothing else is needed.

For Claude only: `node make.mjs --artifact` also writes `dist-artifact/index.html`, the page with the store's list. Publish that page as `index.html`, and of the other files only those whose hash differs from the live ones.

Saved games do not move from one address to another.

## 12. What is not in the repository

| missing | effect | where it is |
|---|---|---|
| **49 of the 59 big data files**: all of `baked/caesarea*.txt`, `baked/masada*.txt`, `gamla.txt`, `yodfat.txt`, `magdala.txt`, `town/lime.txt`, `bas.txt`, `mud.txt`, `city.txt`, `m.txt`, `mt2.txt`, `mt4.txt`. About 390 MB, none over 12 MB, so GitHub takes them | in a local copy these places do not load, and houses of the towns are missing | the live game, and the owner's game project at Claude. `node make.mjs` prints which are missing; `store.json` has their hashes |
| **Raw materials and generators**: `caesarea/build` (`gen.py`, `kit.py`, `parts.py`, `rich.py`, `tools/`), `game-source/town-kit` (`town.py`, `gen.py`, `bake4.py`, `mon*.py`), Masada, Gamla, `canaan66` (map data), `city-sources` (heights and plans of 30 towns), the land and city packs before packing | models of towns, houses and land cannot be made again, only used | the owner's game project at Claude |
| five background recordings `amb_birds`, `amb_cicadas`, `amb_night`, `amb_water`, `amb_wind` (`.mp3`) | the game runs, with less ambience | the live game. **Left out on purpose**: their source is not recorded, and this repository is public. Replace them with recordings of a known licence |

The game project was asked, with the owner's yes, to upload the first two here after Monday 28 December 2026, 01:00 (Israel).

Credits and licences of others' work: `game/credits.txt`, `licenses/`.

## 13. What the owner said after playing (iPhone)

- **v127, Caesarea:** smooth. "Joystick on the right side, think about it": done in 128. The hint covered the player, and the place line could not be read on the stone: done.
- **v128:** "In Caesarea I am not on the stage": done in 129, and for every way there in 131.
- **v130:** moving right and left is a little aggressive: gentler in 131.
- **v131, v132:** taking off, flying and landing must be natural and beautiful: rebuilt in 133.
- **v133, with two screenshots.** Words: "See the empty space in Caesarea? The bird's flight is really beautiful. Make the eagle real. It is ugly and looks like a box. Pulling the joystick up does not make it climb accordingly." And: landing takes you to the new place, realistic, not back to where the person was.
  - Screenshot 1, from the stage towards the seats: the rows of seats hang in the air on thin loose pillars. Behind and under them one sees houses, sand and sky. The wall behind the upper colonnade is torn into slanted triangles with sky between them. Loose shards hang under the gallery.
  - Screenshot 2, on the stage: the bird beside the player is a flat angular body with a white stick for a neck and thin sheets for wings, without legs.
  - Climb and landing: done in 134. The bird and the theatre: items 1 and 2 of section 4.
- **v134:** no word yet.

## 14. Versions

- **89 to 100**: seven chapters of the revolt, faces and recorded motion, light, music, English, accessibility, 830 hamlets.
- **101 to 112**: animals off the main thread, caravans, light that bounces in Jerusalem, stones with depth, gear, new map and opening, the new land, the sample street from Siloam to the Temple Mount, clothes by the period, the new code tree.
- **113 to 121**: the north (Yodfat, Magdala, Gamla), Caesarea and Masada, 28 towns, loading behind a curtain, a smooth camera, stone houses in all Jerusalem, people and animals that decide for themselves, sailing, the mansion of the Upper City.
- **122**: leftovers of old houses removed; places one could not leave on foot opened (Cypros, the hippodrome, Machpelah).
- **123 to 126**: the first eagle flight; black faces, colour lines on the Mount of Olives and in the sky fixed; lighter crowds from the air.
- **127**: every person and animal an NPC with name, trade and memory (`life/npc.js`); layout for the right hand.
- **128**: joystick on the right; the theatre can be walked; faster first load; the report no longer counts time away from the page as a pause.
- **129, 130**: on the stage; `#eagle-<place>`; prices, coin, mills, roofs and market days by the sources.
- **131**: eagle button, take-off and landing anywhere; gentler sideways movement; Caesarea always starts on the stage.
- **132**: walls with arched gates at both sides of the theatre.
- **133**: natural take-off, flight and landing; the caravan's materials are made behind the curtain.
- **134**: the wheel of animals, riding a camel and a donkey, direct climb, landing in a new place.

## 15. How the work was checked, and what never was

A fresh clone was built, served and tested by section 7 alone on 27 December: the build, the server, the layout, the phone and link tests, the wheel and the ways to Caesarea passed. The page itself was not opened in a real browser from the clone.

Checked on the bench only: everything since 122. Never checked: a real browser run of the full test list, sound, a Mac, an Android phone, the wheel under a real finger, taking off from a boat, sailing all the way from Caesarea to the open sea, the device's voice in Hebrew.

## 16. Log

| date | agent | what | commit |
|---|---|---|---|
| 2026-12-26 | Claude | version 127: source, game, tests | 0968819 |
| 2026-12-27 | Claude | versions 128 to 130 | 7de525d |
| 2026-12-27 | Claude | version 134 as it is live, build that works from a clone, bench, 10 big files | 8d42630 to 88dae85 |
| 2026-12-27 | Claude | unfinished vulture, branch `eagle-v135` | 94ca9a7 |
| 2026-12-27 | Claude | this file | see `git log AGENTS.md` |
