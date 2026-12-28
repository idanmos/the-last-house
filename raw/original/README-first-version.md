# הבית האחרון | The Last House

An original browser game set around Jerusalem in 66 CE. The temple exterior is the primary subject.

## Version 19 | טעינה הדרגתית

- The default start is the weavers' street. The browser preloads two compressed packs of approximately 2.04 MB together, in addition to the startup scripts, fonts and page. They contain the first materials, street, major silhouettes, routes and collision volumes. Terrain and the moving crowd run locally. The first frame precedes any district upgrades.
- The background queue prioritizes the current neighborhood and the direction of travel. It fetches one pack at a time, checks its contents before use and releases remote districts as space runs out. Extra geometry budgets are 15 MiB in compatibility mode, 33 MiB on other portable devices and 79 MiB on desktop. The menu meter shows active geometry in decimal MB. Textures, the rider, audio, transient buffers and graphics driver memory are additional costs.
- Use **שיפור פרטים ברקע** to pause and resume upgrades. If frames slow down, additional detail waits while necessary structural cells can load at a reduced rate. A severe sustained spike after an optional swap can roll it back. Three consecutive failures stop further requests until toggled off and on. A short-lived session marker lets a restored tab avoid a recently interrupted upgrade. Use `?lite=1` to enter compatibility mode with all background scenery downloads paused from the outset. Resume from the menu to populate distant streets. Browsers without gzip decompression streams and failed startup packs use the earlier procedural generation path.
- After changing scene data, regenerate the lighting and layout as needed, then run `node offline/stream.cjs`. After any change to startup scripts, run `node offline/bundle.cjs` to rebuild the single street.js entry. Use `node offline/bundle.cjs --check` and `node offline/regions-test.cjs` to check the bundle and every packed file.
- Run `node offline/stream-test.cjs` for first frame, walking, riding, fast travel, queue pressure, truncated files, HTTP errors and recovery. Run with `--gpu`, `--lite` and `--interrupted` separately for WebGL command checks, opt-in upgrades and interrupted-session recovery. These tests simulate a phone using local files. They cannot reproduce browser process termination on iOS.

### Riding and compatibility

- Chrome on iPhone starts with a CPU renderer. Use `?safe=1` to force that path on any browser, or `?gpu=1` to try full acceleration. The low-memory path reduces decoration and pixel count. On touch devices the first gesture starts audio. A recent interrupted GPU startup selects compatibility mode. Lost mobile graphics contexts switch renderers in place. There is no automatic page reload.
- Open `#pasture` for a mounted profile at the edge of the grazing field. Choose one of three coats in the menu. The horse and rider have new materials, hair, tack, clothing and secondary motion. The camera adjusts its side view to the width of a portrait screen.
- Open `#vineyards` for the guided ride beyond the Mount of Olives, or `#well` for the endpoint. The new vineyard watchtower, olive terraces and well are interpretive settings for exploration. They are not claims about the locations of specific ancient structures. Use the map to zoom in on the city, the Temple Mount or the eastern road.
- Run `node offline/layout.cjs` to update the memory allocation hints in `dist/layout.js` after editing static geometry. Run `node offline/mobile-test.cjs --chrome` to test the reduced launch, real CPU rasterization, walking, the map and mounted framing. Run without the flag to exercise mobile graphics buffer ranges, context loss and automated rides in both directions. These are simulations with a mocked DOM and a WebGL command recorder. Actual iOS hardware performance remains unverified.

## Getting started

To run the checked-in game locally from the extracted folder, use `python3 -m http.server 8000 --directory dist` and open `http://localhost:8000/`. Playback needs no build or third-party asset server. Use an HTTP origin for the meshes and modules. Sound is enabled by default. Browser autoplay restrictions may delay it until the first tap or key press.

- Start on the market street or press **G** for מסעות. The same chooser is available from the main menu and quest book. Choose walking or running for the six continuous foot routes. Drag to look around, steer to take over and use **R** or the route control to resume. The horse routes follow the eastern track in both directions. The Temple Mount is on foot only.
- `#ascent` follows the entire southern pilgrimage route. `#pilgrims` adds a lost basket, a choice of identifying signs, three encounters and an arrival reward. A local checkpoint records the last completed step when browser storage is available. `#voices` adds three conversations to the western approach. Both stories use a fictional festival morning. Visitors, dialogue, placement and personal histories are imagined. The entries available through the place names include written traditions later than the period represented.
- `#contours` shows the eastern slopes and a ride profile. `#trail` follows the track from the city, `#canter` selects a faster ride and `#ridge` looks back towards the city. Modern surface data inform the broad topography east of the wall. The route through the valley, grade, skyline and ancient buildings are interpretations. Distance and climb are in-game measurements.
- `#nikanor` shows the gate, with fixed side doors, and `#produce` visits the market stalls. The new close-up heads adapt a MakeHuman base. Six Poly Haven objects and four material studies were adapted for the streets and valley. The existing horse body remains. See CREDITS.md for sources, changes and attribution.
- Rebuild asset data only if needed. Run `python3 offline/relief.py /path/to/cache`, `python3 offline/scans.py /path/to/cache` and `python3 offline/portrait.py /path/to/base.obj dist/rider.glb` with NumPy, SciPy, Pillow and Blender available. Regenerate the light cache after static geometry changes.

### Rendering and checks

The streamed WebGL 2 path uses 28-byte vertices and on-demand uploads. The procedural desktop fallback can use indexed geometry. The optional desktop horse inspection uses Three.js. Mobile WebGL renders from a 28 MiB arena with on-demand uploads of visible geometry. The portable CPU renderer reads the same compact vertex layout. The performance meter shows the current renderer, FPS, drawing resolution, actor time and CPU submission time. WebGL also reports static geometry MB and triangles for the main city pass.

Run `node check.cjs` and the `offline/*-test.cjs` scripts from the root. The passage test exercises both speeds and story choices, moving bystanders, interruption, recovery and saved stages. The render test compares the CPU rasterizer with and without the occlusion shortcut at 776 × 533, alternating the execution order. It checks all pixels over six frames per view and prints median draw times after warm-up. Outdoor valley and ridge cameras leave that shortcut off. Timings vary with the machine. Run the game on the target device to evaluate GPU performance and thermal limits.

## Supported layouts and input

Maintain landscape and portrait on phone and iPad, browser play on desktop with keyboard and mouse, touch on hybrid devices, iOS safe areas and orientation changes in place. No installation. Verify both a 390 × 844 phone and an 820 × 1180 iPad with dimensions reversed. Do not lock orientation or destroy the world on resize.

## World

Distances are metres. +X points north, +Z east. Historic measurements, coordinates inferred for this model and invented details are distinguished in the in-game notes. Both interpretations of the temple use the same walking rules. Horses must never enter the entire Temple Mount including approaches. The live sky uses modern Jerusalem time. The in-world conversations are fictional.

Run node check.cjs to check key locations and gameplay. The static entry point is dist/index.html.

## Routes and controls

Open the root to start in the west market street facing the Temple, #sanctuary for the earlier temple view, #walk for the pilgrimage road, #house for the courtyard walk, #ride for free riding, #trail for guided riding, or #grove for the upper portion of the climb. On a guided ride, any steering takes over, and R stops or resumes guidance. One camera button or V cycles through five views. Touch the movement pad or use WASD. Run or gallop with Shift, or toggle the running figure on touch screens. The map and the journal use M and J. The menu also documents gamepad controls.

The renderer uses WebGL 2 with a depth pass, near-field shadows and a tiled ambient occlusion bake. If WebGL 2 cannot be used the fallback uses CPU rasterization. Terrain, footsteps and hooves query the same triangulation. Web Audio starts on load or with the first permitted gesture. The score and footfalls have separate mix sliders. No third-party runtime services are needed.

## Reproducibility

Keep precomputed assets checked in so playback requires no build or installation. Run these from the root after changing the relevant inputs.

- node offline/light.cjs regenerates dist/light-cache.js after changes to static geometry. Requires g++ with OpenMP.
- python offline/sculpt.py remeshes the original implicit surfaces into dist/sculpt.js with Python, NumPy, SciPy and VTK.
- python offline/score.py generates the original 96-second score, 8-second synchronized percussion part and 40 contact samples using Python, NumPy, SciPy and FFmpeg. The sampled instruments and melody are creative interpretations.
- node check.cjs checks both temple variants, route traversal, lighting and rendering. Test sound after a tap and check muting and resuming from the device controls.

The street uses the excavated alternating tread pattern. Its centreline, the track over the Kidron and its seasonal water, vegetation, market placement, traffic and household plan are interpretations. The in-game sources include excavation reports, the Herodian quarter, ritual texts and the market's measuring table. Historical access rules differ from the visitor experience.

## Workshop update

Daylight links include #jug for a close look at the pouring vessel, #market for the measuring table, #road for the pilgrimage street, #saddle for the mounted view and #canter for a guided gallop. Returning to live time is available from the clock. Pinch the scene to change the third-person camera distance.

Rebuild the jug with `blender -b -t 2 --factory-startup --python-exit-code 1 -P offline/ewer.py` from the project root, then bake the lighting. Blender 4.3 is used at authoring time only. The rendered jug is an artistic reconstruction. The horse, player and crowd use original meshes with procedural animation. The small meshes remain available while the detailed GLB is loaded.

The near shadow pass uses a separate dynamic texture in WebGL and a smaller raster height buffer on the CPU. If any geometry changes, regenerate the light map. The patterned textile, aged wood, metal, leather and pottery tiles are synthesized locally at startup.


## Version 10

Serve the prebuilt dist directory over HTTP with `python3 -m http.server 8080 --directory dist` and open http://localhost:8080/ on the same machine. All assets and browser dependencies are local. A file URL can prevent fetch, module, audio and WebAssembly loading.

- The opening follows Jerusalem time. Use #street for morning light, #temple for the marked walking route or #sanctuary to view the façade.
- #studio opens the horse and rider in four gaits. The visitor can drag to orbit and choose either head for a closer look. The viewer tries Three.js WebGPU and WebGL 2. A software path runs the same poses in the city. The city has its own WebGL 2 renderer.
- #pools, #dam and #court visit the reconstructed north district. #north starts the signed walk around the baths. #artisans opens the trade lane. #ford starts on the bank of the seasonal stream.
- #letter opens the next step of the seven-part story. #quests opens the adventure book. B opens the pack. The merchants, prices and messages are inventions. Buying in advance and helping for supplies both work. The trip, inventory and site discoveries save independently in local storage. The player must ride through the ford. Finishing the quest leaves free exploration open.
- The optional performance readout counts rendered frames, elapsed JavaScript time building the actor stream and submitting draws. It does not measure GPU duration. After the static geometry upload, the WebGL path retains only the coordinates used for sun shadows on the CPU.

## Implementation and checks

Run `node check.cjs`, `node offline/stable-test.cjs`, `node offline/viewer-test.cjs` and `node offline/quest-test.cjs` with Node 24. The viewer test checks the Three.js scene graph without rendering a frame on the GPU. The world test compares shadow buffers before and after static mesh compaction. It exercises camera math at phone and tablet aspect ratios. It does not measure device frame rates.

Compile caravan.ts with TypeScript 7.0.2 using `tsc --ignoreConfig --target es2022 --module esnext --moduleDetection legacy --strict --skipLibCheck --outDir dist caravan.ts`. Build rider.glb with `blender -b -t 2 --factory-startup --python-exit-code 1 -P offline/charger.py`. The file holds the detailed horse and face meshes. Locomotion, garments and facial movement are driven in JavaScript.

The checked-in Three.js 0.187.0 subset was built from offline/three.mjs with esbuild 0.28.2 using `esbuild offline/three.mjs --bundle --format=esm --minify --target=es2022 --outfile=dist/vendor/three.js`. The flask uses @dimforge/rapier3d-compat 0.21.0, whose dist/rapier.mjs is shipped as dist/vendor/rapier.js. The game can animate the sling without WebAssembly. The city collision system and hoof placement remain in the terrain engine.

## Camera (version 16)
Tap the camera icon, press V, or use the left face button on a controller to cycle elevated follow, wide, high, first person, and manual. The menu selects each view directly. C switches between manual and your last automatic camera. Elevated follow is the default on every fresh load. Drag or use the right stick to look around independently. A held movement stroke has a fixed reference direction. Release the stick and tilt again for a new heading. The automatic camera is independent of horse trail navigation. Run node offline/camera-test.cjs to verify.

## Version 15

Serve the dist directory over HTTP. Local example from the project root

    python3 -m http.server 8000 --directory dist

The start is at the weavers’ street. #west starts the guided bridge route. #fountain visits the earlier fountain reconstruction, #roof guides visitors upstairs, and #festival adds a pilgrimage crowd. #summer opens by the vines. #ford and #canter use the wet-season ford. The two characters are available in the menu or via #pilgrim and #fighter. They share quest progress.

- B opens the quest book. F or the contextual action button interacts. The #mystery clues are independent, their state survives a reload, and solving the coffer unlocks a timed race. #courier starts a separate optional trailing challenge. #letter resumes the market adventure.
- Camera follow and audio default to enabled on every fresh load. The game loads the soundtrack while preparing geometry and tries to start it immediately. If the browser suspends its audio context, the first permitted gesture resumes it. A gold dot by the speaker means a tap is needed. The menu reports a positive output measurement only after nonzero Web Audio samples reach the master output. Physical speaker volume is independent of that measurement.
- In version 15 the 29 site entries linked to 42 references, including descriptions of excavated structures and later written traditions. The Jerusalem setting is a reconstruction, not a survey. The weavers, mission clues, relay flags and other narrative details are fictional. The fountain shows an earlier occupation phase. Dress and the ritual boundary are interpretations.
- Weather is selected, not live. Spring flowers, ripe grapes, and water after rain are separate seasonal layers. Global sun time follows Jerusalem on first load. The seasons affect the crossing, with a complete bank-to-bank ride required even in the dry season.

Additional checks

    node offline/adventure-test.cjs
    node offline/camera-test.cjs
    node offline/audio-test.cjs

The adventure test follows the walking physics to solve the mystery in both orders, runs the relay, tests interrupted runs and simulates both outcomes of the courier story. It also tests seasonal crossings. It uses a minimal UI adapter and does not measure device performance.


## Version 16

The camera collision check follows the boom's full diagonal. Range, height, tilt and field of view ease between exterior presets. Scripted first-person inspections remember the prior third-person lens. Keyboard A/D and arrow steering use a softer initial response over 150 ms, with unchanged movement speed and analog controls. Q/E turns are 9% slower.

The fighter wears a decorative, sheathed sword outside the Temple Mount. This is a costume interpretation, not a reconstruction of a specific archaeological artifact. The visual changes with gait and posture. There are no combat actions.
