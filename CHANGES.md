# What changed, v122 to v127
**v122**
- `city/houses.js`: the last leftovers on the upper street are gone: ironwork of old doors, cloth and jambs that hung in the air, shards of the old recesses. The rail of the weaver's cloth and the shelf of the jars stay. The own shops have a fixed front (`front` in `engine/sites/town-lot.js`), so no door stands behind a stall.
- `engine/frame.js`: the dark door rooms (`__doorMesh`) are built again when `__doorways` changes. Before, rooms of removed houses stayed all over the city.
- `life/life.js`: lamplight and oven smoke come from the doors of the houses that stand today.
- `engine/sites/hill-fort.js`: the wall goes round the palace, the gate lies in front of the way out, `stair()` leads from the raised court to the ground, floors under the bath. Cypros could not be left on foot before.
- `engine/sites/hippodrome.js`: floors in front of the theatre and on the mound, steps at the south gate and up the mound, walls founded below the ground.
- `ui/map.js`: one arrives in front of the Machpelah wall, not inside it. `game/start.js`: a link to a place outside the terrain (Machaerus) does nothing.
- `engine/sites/town-kit.js`: a set that another place is waiting for is no longer dropped.

**v123**
- `game/flight.js` (new, own file, listed in `files.json` and `index.html`): the griffon's flight. Key Z, the journeys menu, or `#eagle`. Hooks: `core/motion.js` (move), `game/camera.js`, `game/loop.js` (hides the player), `game/save-and-settings.js` (saves the spot of the start), `story/journey.js`, `story/passages.js`, `ui/access.js`, `content/english.json`.
- `engine/city-cells.js`: faces stored without a direction get one. The landing at the top of the fifteen steps was black.

**v124**
- `engine/city-cells.js` + `city-mesh.js`: the open slopes inside the city's square use the land's own soil (number 108), so the straight colour line on the Mount of Olives is gone.
- `engine/post.js` + `land/terrain.js`: bark with fissures on every tree, and trunks in the shade are brown, not blue.

**v125**
- `engine/sky.js` + `engine/sky-dome.js`: the sky leaves the horizon gently. A straight line showed in it from high places and over the sea.

**v126**
- `people/throng.js`, `people/draw.js`: from the air a person is as far as the bird is high, so the flight draws less.

**v127** (a layout for right-handed players, and every person and animal an NPC)
- `ui/judean.js` (tables LAND, PORT, DESK): joystick alone at the bottom left, talk and the other actions in an arc under the right thumb, minimap top right with the quest beside it, vitals top left. `game/input.js`: the stick comes to where the thumb lands. `css/judean.css`, `css/ui2.css`: map tools, close button and the main button of the map card on the right. `story/missions.js`, `city/rooms.js`: the action button above the arc. `bench/layout.mjs` checks overlaps on 13 screen sizes; run it after any change of the tables.
- `life/npc.js` (new, in `files.json` and `index.html`): names, trades, homes, memory of the player, "what is your name / how are you" (`story/journey.js` calls `__npc.meet`). It wakes the standing people of `city/avenue.js` (`A.stood`, `q.woke`, `q.seen`) into `crowd` near the player and puts them back when nobody looks. `shared/way.js` skips the place of one who is awake.
- Animals: stroke or feed through `__room.extra`. `shared/mind-beasts.js`: calm steps do not scare, bold ones come to sniff, a stroked stray follows for four minutes. `land/country.js`: hens come to grain (`F.feed`).
- `people/throng.js`: far people go in and out of doors and stop to talk; nobody appears or vanishes in view.
