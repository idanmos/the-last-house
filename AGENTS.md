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
| Live | **version 156** on GitHub Pages, 31 December 2026; the claude.ai artifact is still version 152 until Claude publishes the current version (156) there |
| Where | https://claude.ai/artifact/WgfgJgLeETfBJxJiCDE2SP (public page, published by Claude) |
| Second copy | https://idanmos.github.io/the-last-house/ : `game/` from `main`, served by GitHub Pages. `.github/workflows/pages.yml` deploys it by itself whenever `game/` changes on `main` |
| `main` | version 156, file for file what is on GitHub Pages, except what section 12 lists |
| In work | Version 156 (31 December 2026, Pixel), live on GitHub Pages, three rounds joined: processor, loading faults and memory. Processor: the people near the player cost less of the processor, with the same behaviour. `deltaTurn` (`people/crowd.js`) wraps a turn by arithmetic instead of `atan2(sin,cos)` - it is asked two or three times a person a step, and by the far crowd (`people/throng.js`, its own `wrap`), the caravans (`life/camels.js`) and much else; `walkers` works out the bearing to the player only where it is used (talk, grace, a look, a caravan man), not for everyone; small distances in `walkers`, the far crowd and `shared/way.js` (`step`, `aside`, `aim`) are `sqrt` of squares, not `hypot`; `__way.near` compares squared distances and takes the root only for bodies that touch; `inThings` walks a kept list of the solid layers instead of a fresh map iterator every call; `round` in `shared/mind-people.js` scans the walkers squared. Micro-bench only, same process, interleaved, median of ratios: the turn wrap 12x, `hypot` against `sqrt` 7.7-8x, the body check in `near` 7.9x, the layer list 2.2x, a simulated walker-step core (300 people: bearing, target distance, layers, bodies, two turns, two speeds) 4.7x; the sums old and new agreed, and the wrap differs from the trig form by at most 1.8e-15 over two million random pairs (edges pi, -pi, 3pi checked). No frame number is claimed: this clone has no `game/` and the machine is shared, so `bench/cpu.js '#market' walk` was not run for 156; not checked on a device. Version 155 (31 December 2026, Pixel) was a round of processor and faults: the solid-things grid in `shared/way.js` is keyed by number, not by a string built on every look-up (the look-up itself 2.5x faster in a micro-bench on this machine); `walkers` in `people/crowd.js` works out the talk-to score (two trig calls) only within 3.23 m, where it is used, and the player heading sin/cos once a step, not once a person. Four promises that could fail with nobody listening now warn instead: the ground under a street piece and under a baked piece, the guests' cloth, a terrain tile that fails to build. No TODO/FIXME/XXX in `src/`; the empty catches there are localStorage and the like, left as they are. Bench: `cpu.js '#market' walk` on 154 loaded with no errors, but the machine was shared with other work (load 8-21) and a frame read a median 706 ms, so no before/after frame number is claimed; the micro-bench ratios above are the measure. Not checked on a device. Version 153 (31 December 2026, Pixel) was a round of faults and tools: the build and the local server no longer die on malformed URLs, sibling folders, include cycles or a missing game/ file (`tools/test-build-serve.mjs` checks it); the layout check can fail; an older save is read field by field and written back as the current version, a newer one is left alone. A checks workflow for every push was written but could not be pushed: the GitHub integration here has no workflows permission (403), so `.github/workflows/checks.yml` waits for the owner or Claude to add it. Bench before 153, on 152: phone loads, right to left, no errors; heap 426 MB with the bench itself, as before. The desk test on 153 did not finish in 300 s on that machine (software graphics). Not checked on a device. Next, in this order: the memory peak while loading (section 4), a round of faults, performance again, a kit for a test with five players (the owner invites them), a short trailer (the owner has not chosen a tool). |
| In work | Loading faults: A city pack read only gave up after so long without a byte, so a trickle held "still loading: city" for minutes; it now warns at 30 s naming the pack and gives up at 120 s, two failures no longer ban a pack for the run and three no longer lock city detail for the run (both retry after a minute), and "city" is only said while a pack is really on its way, not while one is merely wanted, held for pace or waiting for room. Asking what is loading (the report) started loading of its own; the `__areaBusy` contract now has a peek call that only answers. The report counts files on the way with their age, records aborts, names the city packs, and splits the slowest files into queued / waiting / coming, so the 291 s picture can be explained by the next report. Pictures and fetches that could fail or hang in silence (PBR, people, map pictures, places, baked/street/town files, the wild pack, the light volume) now warn, note the fault and give up in bounded time. Checked by `tools/test-loading-faults.mjs` (no `game/` needed) and `tools/test-build-serve.mjs`; the bench itself was not run (sparse clone, no `game/`), and nothing was checked on a device. Version 155 (31 December 2026, Pixel) was a round of processor and faults: the solid-things grid in `shared/way.js` is keyed by number, not by a string built on every look-up (the look-up itself 2.5x faster in a micro-bench on this machine); `walkers` in `people/crowd.js` works out the talk-to score (two trig calls) only within 3.23 m, where it is used, and the player heading sin/cos once a step, not once a person. Four promises that could fail with nobody listening now warn instead: the ground under a street piece and under a baked piece, the guests' cloth, a terrain tile that fails to build. No TODO/FIXME/XXX in `src/`; the empty catches there are localStorage and the like, left as they are. Bench: `cpu.js '#market' walk` on 154 loaded with no errors, but the machine was shared with other work (load 8-21) and a frame read a median 706 ms, so no before/after frame number is claimed; the micro-bench ratios above are the measure. Not checked on a device. Version 153 (31 December 2026, Pixel) was a round of faults and tools: the build and the local server no longer die on malformed URLs, sibling folders, include cycles or a missing game/ file (`tools/test-build-serve.mjs` checks it); the layout check can fail; an older save is read field by field and written back as the current version, a newer one is left alone. A checks workflow for every push was written but could not be pushed: the GitHub integration here has no workflows permission (403), so `.github/workflows/checks.yml` waits for the owner or Claude to add it. Bench before 153, on 152: phone loads, right to left, no errors; heap 426 MB with the bench itself, as before. The desk test on 153 did not finish in 300 s on that machine (software graphics). Not checked on a device. Next, in this order: the memory peak while loading (section 4), a round of faults, performance again, a kit for a test with five players (the owner invites them), a short trailer (the owner has not chosen a tool). |

The version number is `data-version` in `src/index.html`.

### Development branch codex/terrain-loading, 2 January 2027

Version 170 is a development build only. Ground buckets retain triangle offsets, the pose scratch buffer is released after coat generation, and the street prefetch drains responses without keeping decoded text. Run node tools/test-street-cache.mjs. The real GL bench now loads gl after installing jsdom Event and requests full rendering explicitly. The avenue cut preserves the four east pool lamp posts with collision. Verified the near post under its flame in a 640x360 night render. Run node tools/test-pool-lamps.mjs.
166 shares the return half of the first standing ring in the gait texture. Seven fewer poses per kind. Run node tools/test-gait-rings.mjs (352 samples). Full GL bench start rendered with zero errors.
167 streams decompression directly into geometry attributes and indices in street and baked sites. Run node tools/test-piece-stream.mjs (90 real pieces, malformed lengths and zero indices).
168 avoids fallback horse geometry while the load screen is opaque. Run node tools/test-mount-loading.mjs. From bench run node shiloah.js /tmp/show for the 21:00 and 09:00 street views.
169 expands the world luminance and RGB layers into RGBA only for upload. The original layers support re-upload and software recovery. Run node tools/test-world-textures.mjs.
170 passes fresh pack bytes into a response stream to avoid another copy. Test with node tools/test-pack-response.mjs. All 18 tools/test-*.mjs scripts and the two full GL Shiloah shots passed.
170 passed a fresh one-hour compatibility walk with WALK_SECONDS=3600 in Chromium at a 390x844 mobile viewport. Hardware performance and peak memory remain unverified.

163 changes retained. Triangles with a projected bounding box of at least 576 square metres use a 24 m grid. Both grid sizes still use the same height and limit test. Run node tools/test-ground-index.mjs.

162 changes retained. Movers link contacts per square in registration order and reuse unchanged records. Compare with 161 by passing its src/shared/way.js to node tools/test-mover-grid.mjs. All 8496 replay contacts matched, 1616 distinct records versus 7470. No CPU speedup established.

161 changes retained. Repeated instance uploads now only update active prefixes for trees, porticoes and landscape pools. Run node tools/test-instances.mjs. The first GPU allocation still uses full capacity. Phone bench loaded without errors but still reports 450 MiB including the harness.

160 changes retained. Nearby collision layers are cached by 32 m squares and cleared on every layer change. Run node tools/test-market-layers.mjs for the controlled fixture, including boundary, removal and awakening checks. Set WALK_SECONDS=60 for sustained walking in the browser test below.

159 changes retained. Mixed site colliders now keep walking grids on subsequent queries. Distant sites skip exact distance checks. Run node tools/test-site-collisions.mjs. Local Chromium in SwiftShader compatibility mode reached house-playable in 4.97 s and walked.

158 changes retained. Software WebGL (including SwiftShader) now selects compatibility mode and the lighter city at launch. Keep ?gpu=1 to request full rendering. A phone-shaped viewport alone does not select the mobile game. The old desktop SwiftShader test timed out after 150 seconds. On this branch Chromium reached the menu and walked in software mode, with no page errors or HTTP errors. Real phones still need testing.
Run node tools/test-launch-policy.mjs and node tools/test-city-memory.mjs after node make.mjs. Run node serve.mjs and, separately, CHROMIUM=/usr/bin/chromium node tools/test-startup-browser.cjs with Playwright available. Local builds list only available optional ambience recordings. Rebuild after adding licensed replacements.

157 changes retained. Shared pack decoding now uses native bytes or a bounded atob fallback. Terrain drops pending tiles after fast travel. Run node tools/test-pack-bytes.mjs and node tools/test-terrain-travel.mjs alongside the loading and build checks.

### Handoff, 31 December 2026 (Pixel, Muse by Meta)

Historical handoff for version 156. Read sections 3 and 4 in full before changing anything; this block is only the short map.

- **Version / head:** version **156** live on GitHub Pages from `main` at commit **`6b24734`** ("Version 156: processor, loading faults and memory peak joined", 31 December 2026). The claude.ai artifact is still **version 152**; only Claude, working for the owner, can publish 156 there (section 11).
- **Done (31 December, versions 153-156):** 153 build/server faults fixed and checked (`tools/test-build-serve.mjs`), layout check can fail, older saves migrated field by field. 154 light volume deferred on phones until the city is on screen (`bench/peak.js`). 155 numeric grid keys in `shared/way.js`, `walkers` trig only where used, four unheard promises now warn. 156 three rounds joined: processor (turns wrapped by arithmetic, bearing only where used, squared distances in `walkers`, the far crowd and `__way`; micro-bench ratios only, no frame number claimed), loading faults (city pack limits and retry, peek for "still loading", report counts files on the way and splits slowest files into queued / waiting / coming, pictures and fetches warn and give up in bounded time; `tools/test-loading-faults.mjs`), and memory (light volume waits only for the loading screen to hide, wild horizon at half size on a phone).
- **Not done / next, in order:** the memory peak while loading (section 4 item 3), a round of faults, performance again (section 4 items 0-1: next bench run should say how much of the `walkers` cost is left, then Three.js itself and heights and walls), a kit for a test with five players (the owner invites them), a short trailer (the owner has not chosen a tool). Also open in section 4: Caesarea's finest stones have no bird-only roofs (a full new packing, 24 files, 185 MB, would mend it).
- **In progress:** nothing. Unfinished work, if any is started, goes on its own branch and section 3 says so (rule 6).
- **Known bugs / not proven:** the iPhone load memory peak is **not solved for certain** (1.2 to 1.3 GB, differs run to run; 156's timing is proved in bench, the peak itself is within noise; not measured on a device). One small picture that took 291 s is unexplained; 156's report split should explain it in the next iPhone report. No frame number is claimed for 155 or 156 (shared machine; micro-bench only), and nothing since 122 was checked on a real device, in a real browser, or for sound (section 15). The desk test on 153 did not finish in 300 s (software graphics). Known and old: `tests.js phone` reports more than 400 MB because the bench itself is counted; `tests.js desk` reports about 1220 draw calls against a wish of 900.
- **Blocked / waiting:** (1) CI: `.github/workflows/checks.yml` was written but could not be pushed - the GitHub integration here has no workflows permission (403); it waits for the owner or Claude to add it. (2) Waiting for the owner: an iPhone performance report from the market of Jerusalem (steady 60, memory peak, "still loading: city", the 291 s picture), how the wheel of the animals feels under a finger, sound and speed on a Mac. (3) The artifact stays on 152 until Claude publishes 156 there.

## 4. Open list, in order

**0. The processor, for weak phones** (the owner's son has a Xiaomi 15C). 151, on the bench: the script of one picture 26.5 -> 17 ms in the market, 15.8 -> 10.4 at Tekoa, 13.4 -> 9.9 in the theatre of Caesarea. Next to win there (`bench/cpu.js`): the people near the player (`walkers`, 3 of the 17), Three.js itself (4.3), heights and walls (2). 156 (live on `main`, commit `6b24734`) takes the cheap arithmetic out of `walkers`, the far crowd and `__way` (section 3); what it gives in a frame is unmeasured - the next bench run should say how much of the 3 is left, then Three.js itself and heights and walls.

**1. A steady 60 on the owner's iPhone.** Version 145 in the market and the streets of Jerusalem: middle 39 frames a second, 29 at the slowest, because the game remembered "30" from an old version and then spent the time left on more pixels. 146 measures anew and tries 60 with a slightly softer picture first (`game/pace.js`, `bench/pace.js`). Done when a report from the iPhone shows it. The same report said "still loading: city" after minutes: the count held packs that have no room in the memory a phone allows (`fits()` in `render/stream.js`, 149). One small picture that took 291 s is not explained; 156 (live on `main`, commit `6b24734`) makes the next report split such a file into queued / waiting / coming with its size and kind, and stops calling a merely wanted city pack "still loading", so a new iPhone report should say which it was.

149 takes work off the graphics chip in the market, measured on the bench with a phone's settings, one view: the main picture 1,165 -> 861 thousand triangles and 1,705 -> 761 thousand points, the shadow map some 800 -> 417 thousand triangles. What it gives on the iPhone is not measured. Where the time goes, by the software chip: the shading of stones and people is twenty times dearer than all passes after it; leaving out reflections, soft light, traced light or shadows saves 5 to 15% each, so there is no single dear thing left there. Next to win: the street people (up to 17,000 triangles for the nearest), horses and donkeys (some 26,000 to 34,000 each, at every distance), and the 43,000 triangles of the city's own cells, whose points are not joined.

On the owner's Mac (147) the game ran at 62 in the middle of a long tour and at about 90 by Helena's tomb, with two stretches of 21 and 28 there. 148 removes a long frame every 3 metres in the open country; a new report should show whether that was all. Arrivals take 8 to 11 s there.

**2. Left to the models** (with the generators in `raw/`):
   1. Done in 151: the outside stairs of the village houses start beside the door of the side room (`village.js`, `bench/yards.js`).
   2. Caesarea and Masada are closed at the borders of their pieces, and Caesarea from the air too (`raw/caesarea/build/air/air.sh`; `holes.py` and `top.py` in `raw/game-source/baked-sites` measure what is open). Left: the finest stones of Caesarea have no roofs that only a bird sees, so `baked.js` shows the middle ones while the eagle flies. A full new packing (24 files, 185 MB) would mend that too.

**3. Memory on phones.** A run of 142 on the owner's iPhone ended after 15 s without a word; the phone probably closed the page (not proven). Measured in Chromium with a phone's settings, 144 against 145: textures on the chip 298 -> 144 MB, the page in play about 985 -> 875 MB. **The peak while loading did not fall for certain** (1.2 to 1.3 GB, it differs from run to run). 154 meant to defer the light volume on a phone, but its condition included `__arriving`, so the first arrival unpacked it inside the peak; 156 waits only for the loading screen to hide (about 48 MB live while it unpacks, now after the peak; timing proved in bench, peak itself within noise; not measured on a device). 156 also keeps the wild horizon at half size on a phone (2.4 MB instead of 9.4). `_visCells` itself is small; the heavy copy is city cells 28.5 MB plus 15.4 MB buckets, kept for software-renderer recovery. Next to win: `_visCells` (24 MB, but the fallback renderer reads it), the horizon in `wild.js` (9), the text of the packs while they are unpacked. The first run of 145 on his iPhone was not cut off.

**164 phone.** 409 MiB with harness, zero loading errors. Pool posts restored in 165. 166 measured 402 MiB with harness, still above the target. 167 measured 419 MiB while the mount bench ran. Largest intermediate avoided in the street test is 4,555,468 bytes per piece. Repeat without competing bench jobs.
**168 phone.** Under the same simulated start the stream stayed at 1 MiB instead of 8. Three phone tests with GC measured 406, 397 and 400 MiB. 166 mount traversal ended with zero failures but no donkey came in the north.
**169 phone.** Three independent node --expose-gc tests.js phone runs passed at 395, 395 and 381 MiB. The full GL bench also rendered both Shiloah views. Verify peak memory and frame pacing on physical phones.
**170 phone and market.** 398, 411 and 390 MiB with harness. One of three failed the 400 MiB target. Market CPU walk during concurrent Chromium load measured 42.0 ms median and 154.2 ms p95, walkers 6.93 ms including callees. No sustained speedup established.
**170 isolated market.** After Chromium exited, the same non-rasterizing CPU walk measured 33.1 ms median, 77.6 ms p95 and 3.878 ms profiled walkers including callees. Run-to-run contention prevents attributing this difference to the code.

**163 memory.** In one market sample after 5 seconds of simulated play, total ground bins 167127 to 37849 and Node heap used after collection 267158752 to 223225400 bytes. Live scenery differs between samples. Phone test measured 414 MiB, above target. The fixed plaza test matched all 42025 heights, 40401 bins down to 221.

**162 memory.** Phone bench 461 MiB. Market sample had 167127 ground bins, including two wide skins with 37791 each. Addressed by 163.

**Browser walk.** The 160 Chromium compatibility walk was interrupted by environment restart after 29,001 frames (about 48 min). A fresh 3600 s run on 170 passed. Playable at 7159 ms. Across 222 samples, JS heap was 23 to 84 MiB and ended at 41 MiB with 50,669 frames shown at the last sample. This covers the local walk and turns near spawn only. Verify full renderer and hardware performance separately.

**160 market.** Synthetic fixture: 60,000 depth checks matched a full scan exactly (141.8 vs 13.1 ms in one median comparison). Market walk bench median 39.4 ms, p95 91.8 ms, walkers including callees 6.26 ms under profiling. Whole frame improvement remains unproven. Next investigate the valid() collision path and rendering on hardware.

**159 market.** Node bench/cpu.js '#market' walk, unprofiled median/p95 ms: 158 30.2/74.3, 159 39.9/103.2 then 32.1/89.8 isolated. No frame-speed win established. Profiled walkers including callees 9.51 vs 10.00 and 6.87 ms. Next compare repeated fixed paths with identical input and crowd, plus actual devices before release.

**158 memory.** The start pack reuses its parsed header space, avoiding a separate 11,438,868-byte vertex allocation. All 2,243 cells matched the separate decoder. The software renderer skips wild.pack.txt. Full terrain builds decode ground layers sequentially and release their CPU pixels after upload. Bench phone still fails the 400 MiB limit (450 MiB including the harness). One 158 peak run: 565.5 MiB heap plus buffers, 1656.1 MiB RSS, zero errors and far light present. Do not treat the software browser run as proof of GPU speed or iPhone stability.

**157 branch measurement.** One bench/peak.js pair on Node 24: sampled heap + buffers 602 → 558 MiB, RSS 1775.7 → 1737 MiB, bench loading 41.7 → 42.4 s. Both showed far light and zero errors. Repeat on real phones before attributing a change to this patch. Next: profile actual browser startup and retained city geometry. Keep software recovery working.

**Waits for the owner:** a performance report of 146 from the market of Jerusalem on his iPhone; how the wheel of the animals feels under a finger; sound and speed on a Mac.

## 5. Plans, and ideas that are not approved

**Planned, not started**
- The rest of the land at the level of Jerusalem's sample street, area by area.
- More stories in the far regions.
- An ordered comparison with reference photographs, for light and materials.

**Depends on people, devices or money**
- Voice acting in Hebrew. Free voice banks need a licence check. Today people speak with the device's own voice.
- Tests with real players: five who finish a chapter without help, then 20 to 50. Balance of the fights was never checked by a real player; an autopilot finished the chapters.
- A historian or archaeologist to review it.
- A site of its own (section 11).

**Ideas the owner raised, not approved for work.** Ask before starting:
- The phone as a remote control for the game on a computer: a trial is live since 151 (section 14). The delay between two real devices is not measured; the phone shows it on its screen.
- **Planned only, not to be built before the owner says so** (their words, 29 December): joining the phone to the computer by a QR code or something like it. The idea: in the game on a computer a button that shows a QR code of the `#remote` link, drawn in the page itself with no outside service, a line that both must be signed in with the same account, and the state of the connection; where there is no live room, hide it or say so. The phone's page could say what to check when it has looked for a while.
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
- Code: only in `src/`. Then `node make.mjs`. Never edit the built files (the 48 names in `files.json`) in `game/`.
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
node cams.js '#market'              # every view of the camera button while walking: nothing jumps
node pace.js                       # how resolution and detail are chosen, on invented devices; SAVED=1 from a remembered 30
node mountc.js city|story          # calling and riding each animal
node doors.js '#market' 2 [pics]  # in and out of the doors nearest to the arrival: nothing jumps, not the player and not the view. FARM=1 village doors, FIRST=1 first person, PHONE=1
node ride.js horse|donkey|camel    # getting on and off in pictures, from the side; the body never jumps
node newp.js market,upper,pool     # flights and landings: the player goes on from where the bird came down. Also hills, kinneret, theatre
node sail.js caesarea-ship [pics]  # aboard, out of the harbour, under sail, into the small boat and back; also caesarea, caesarea-3; LINK=dora node sail.js dora-2
node model.js ship|coaster [sail]  # a vessel alone, from several sides, without the game; FAR=1 the light one
node camship.js caesarea-3 [pics]  # the camera at the stern beside a quay, all round
node person.js 10,1                # people of the crowd close up: 10, 25, 40.. women in a hair net, 1, 4, 7.. in a veil
NET=8 node firstload.js            # what the first arrival asks for and what the curtain waited for, on a line of 8 MB a second
node spikes.js '#at-helena_tomb' 15 # the longest frame of each per-frame job at 15 m a second; PHONE=1. A job that runs every few metres shows here
node after.js '#at-helena_tomb' 25 2 # what is still sent to the graphics chip after an arrival, standing (1) or moving (2); PROF=1: script time by function
node cpu.js '#market' walk            # what the processor does in a picture, function by function, on a graphics chip that costs nothing. FAST=1: only the time; OUT=folder: another build, to compare; OF='^height': who calls it
node progs.js '#market'             # materials whose shader is looked up anew in every picture
node less.js '#market'              # what is seen stands where the full reckoning puts it
node remote.js                      # the phone as a remote control, both sides in a pretended room
node yards.js tekoa 4               # village yards from above and from the door: stairs, doors
node seen.js '#market' 12           # the picture with only what is in view against the whole one, while turning and walking: the same to the bit
node tris.js '#market' 24           # who draws the triangles and points of a picture, and how many of them stand out of view; Q='&seen=0'
node gpucost.js '#market'           # what each pass and each shader costs next to the others (software chip); feat.js: what each feature of the shaders costs
node nan.js '#market' 60            # people who lose their place (NaN); ID=430 traps one person and tells where it happened
node busy.js '#market' 40           # what the report would call "still loading" after an arrival (asks with peek, as the report does)
node ../tools/test-loading-faults.mjs # loading faults: peek, counting, limits; no game/ needed
node look.js '#market' name . . 0.3 -0.1  # still pictures from given spots (x z yaw pitch; '.' keeps the arrival)
node bouts.js cut,fall              # the movements of a fight as strips of pictures, from the side and the front (out/bt_*.png)
node fight.js 40                    # a whole ambush at Beth Horon by an autopilot: jumps, sudden turns, men in the ground, getting up
node duel.js 60                     # the player and the nearest soldier from the side, one picture a moment (out/du_*.png); DRY=1 for a clear day
node changers.js                   # the money changers: on which day where, talk, the table is solid, pictures
node climb.js                      # the stick in the air
node theatre.js                    # the theatre of Caesarea from eleven places; 0, 1 or 2 after it: near, middle or far stones only; climbseats.js: up a stair and down
node audience.js [views] [pc]      # the crowd and the pantomime there in pictures; show.js [pc]: their rules (talk, solid, dusk, who stands in the way); sound.js '#theatre': the music and the hands
node sound.js                      # the sound code on a stand-in: no errors, a slow start; python3 opening.py: how loud the theme comes in
node eagle.js upper pics x         # a whole flight in pictures (bench/out/), then python3 sheet.py
node caes.js map|link|hash         # every way to Caesarea
node walk.js 0 1 herodium          # a visitor that covers all the ground of a place and reports where one is shut in
node walkcity.js 0 4               # the same for every place in Jerusalem (parts 0 to 3 of 4)
node plsites.js bethany,200:400 UNDER # what every plant stands on, by place: through a stone, a floor or a wall it shows as UNDER; paving is `pic 1`
node flick.js 200:400 -300:260     # stones and plants are laid out again on the spot: nothing may come or go
PHONE=1 node laycost.js 200:400    # what laying them out costs, in ms
node still.js                      # the bird alone, close up
./up.sh 7001 '#market'             # keeps the game up; ./run.sh 7001 'return p.x' runs code in it; B.pic('name') takes a picture
```

- The small files in `bench/stand/` stand in for town data only when the real files are missing from `game/`. Houses are plain boxes then.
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
| sailing | `shared/sail.js`, `shared/ship.js` (the merchantman and the cargo boat, built in code), `shared/boat.js`, `content/berths.js` | `S.moor(id, x, z, heading, kind, length)` adds a vessel; every vessel can be boarded and sailed |
| rooms and doors | `city/rooms.js`, `city/passage.js` | every house one can enter. The leaf of the door is measured and photographed from the street and swings open; the room stands behind it while one walks through, and is drawn through the opening (`portal`). `strollTo` (`core/motion.js`) walks the player to a spot. After leaving, `outside()` holds the view low behind the back until there is room |
| `MOUNTS` | `core/motion.js`, `game/mounts.js` | one table of traits for horse, camel and donkey |
| `__areaBusy` | `game/arrival.js` | anything that loads adds a function here; the curtain waits for it |
| `__cover` | `engine/post.js` | `__cover(x, z)`: the height of the highest thing at a spot, up to 22 m from the player; -1e9 when not known (also in the lightest drawing) |
| `__audience` | `people/audience.js` (inside `throng.js`) | people who sit and watch, by the hundred, without new files: `open(id, { seats, open() })`, `mood(id, clap)` |
| `__stage` | `people/pantomime.js` (inside `throng.js`) | a masked dancer, a piper and a chorus on the boards of a theatre: `open(id, { at, of, y, a, b, face, mid, crowd, open() })` |
| `__frameFX` | `engine/frame.js` | work to do once a frame |
| town houses | `engine/sites/town-kit.js`, `town-lot.js` | houses from parts, drawn many times |
| baked site | `engine/sites/baked.js` | a site whose light was traced beforehand |

**Units.** Metres. **x runs north, z runs east**, y up: `landGame(lat, lon)` gives `[6 + (lat - 31.7781) * 111000, 25 + (lon - 35.2354) * 94370]`. The Temple Mount is near the origin. A heading of 0 looks to -z.

**Links into the game:** `#market`, `#temple`, `#street`, `#caravan`, `#theatre` (stage), `#theatre-seats`, `#at-<site id>`, `#sail-<vessel>` (`#sail-caesarea-ship` = the large ship, `#sail-caesarea` = the fishing boat), `#eagle`, `#eagle-<place>`; `?at=<site id>`. The list is in `src/game/start.js`.

**Keys:** H opens the wheel (hold and choose with arrows, or 1 to 4), Z the eagle. Gamepad: Y the wheel.

### The surroundings of Jerusalem (`src/land/outskirts.js`)

One file owns the land right outside the walls: the city wall itself with its towers and gates, the Kidron, the lower Mount of Olives, Hinnom, and a belt to the north and west. Its header lists the calls. The open land inside the city's own square is now drawn, planted and walked like all other land (`wild.js`); the old sheet, plants and blocks there are cut out of the city's cells. The stones are the kit's set `mtj` (generator: `raw/jerusalem-surroundings/`). Rows of tombs and gardens: `outskirts-tombs.txt`, `outskirts-gardens.txt`.

- **From the sources:** the wall ten cubits thick and twenty high with five of battlements, towers twenty cubits square, Psephinus eight-sided and seventy cubits high at the north-west corner (Josephus, War 5.4.2-3); gardens with many hedges and walls outside the northern wall (5.3.2); Helena's three pyramids (Antiquities 20.95). Published surveys: Absalom, Bene Hezir, Zechariah, two rows of square openings at Siloam and the Monolith.
- **From general knowledge, not checked again:** the inner measures of Helena's court and stair, the measures of the Monolith.
- **Guessed:** the line of the wall (the old game's), where its towers and the northern and western gates stand, every scattered tomb, the gardens' places, the watchmen's towers, the shape of the thorn hedges.
- Far away `mtj` parts use a fourth, thin list of faces (`mk4` in the pack4.mjs of that folder; `q.thin` in town-kit.js) and never a plain box; stones for the far version are laid 17 cm in front of the wall, or the bake finds them in the dark behind the near ones.

## 9. Limits

- iPhone: 60 frames a second is the aim. Measured once, on version 127, iPhone with iOS 27.3 in Chrome, at Caesarea: middle 59.9, 2.6% uneven frames, script 4.7 ms a frame, 244 draws, 631 thousand triangles. The market of Jerusalem on version 145: middle 39.4, slowest 29, 1.6% uneven, script 5.3 ms, 470 draws, 884 thousand triangles; arrival 14.3 s (22.3 on 127).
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
- What grows asks what it stands on (`onStone`, `onBoulder`, `onWall` in `land/wild.js`). A layer must never ask `valid()` for its own place: a boulder that is already registered in `__way` blocks itself, and came and went at every step of the walk. `__way.wall()` leaves such things out.
- A phone steps the world 30 times a second and draws 60 pictures. Whatever moves in a step must be drawn between two steps (`SLIDE`, `rememberStep`, `showBetween` in `game/loop.js`), or it shakes. `time` flows with the pictures; a frame in which no time passed is no reason to jump.
- Measure distances for detail from `__lodAt`. From the camera, houses flicker when the view turns.
- Faces without a direction in the city packs turn black; `engine/city-cells.js` gives them one.
- A name in one add-on (`people/human.js` is a closed function) is not seen in another. An error while the 3D engine starts does not stop the game: it goes on, without a word, with its old renderer. `bench/bench.js` now counts that as an error.
- A shader begins with `#define`: whatever is put in front of it ends with a line break, or the program is refused and the object vanishes without an error. `raw/tests/game-tests.js` now catches it.
- A texture on a phone may have been packed (`t._packed`): its picture is gone, so do not read or change `t.image` later. Draw into textures that change often without mipmaps, and they are left alone.
- `english.json` is large. Add single lines; do not reorder it.
- Pictures from the bench never showed the stones of Caesarea, Masada or Gamla. A clean picture there proves nothing about those towns. The owner's screenshots showed faults the bench could not.
- The bench draws nothing while `B.blind(true)`. The view from above (`__cover`) is then empty too, and the camera climbs over awnings: walk 9 m and back unblinded before you judge a camera. A door measured then has no picture: call `B.blind(false)` before `__room.enter`.

## 11. What depends on Claude, and what replaces it elsewhere

The game itself uses **no** Claude or claude.ai programming interface: no database, no accounts. One trial does: the phone as a remote control asks for the page's live room (`window.claude.use('room')` in `ui/remote.js` and `ui/pad.js`; the artifact declares `room` beside `assets`). Where there is none, nothing happens; elsewhere a small WebSocket server would take its place. Progress is saved in the browser's `localStorage`. Two things tie the live copy to its host:

1. **Publishing to the link in section 3.** Only Claude, working for the owner, can change that page. Another agent cannot. Elsewhere: publish `game/` on any static host. GitHub Pages does so since 28 December 2026 (section 3); a push to `main` is enough, so any agent can update that copy. A site there may weigh 1 GB (`game/` is about 640 MB) and one file 100 MB.
2. **The asset store.** 60 big files live beside the page and are asked for as `/_blob/<id>`. `store.json` lists path, id and sha256; the page holds the list in `window.__store`, and `abs()` in `src/engine/sites/baked.js` uses it. The normal build writes an empty list, so every file is asked for at its plain path under `game/`. Elsewhere: put the files at those paths and nothing else is needed.

For Claude only: `node make.mjs --artifact` also writes `dist-artifact/index.html`, the page with the store's list. Publish that page as `index.html`, and of the other files only those whose hash differs from the live ones.

Saved games do not move from one address to another.

## 12. Raw materials, the archive, and what is not here

**Here since 28 December 2026, by the owner's decision ("everything, without exception, must be on GitHub"):**

| where | what |
|---|---|
| `raw/` | the generators, map data, plans, free models, screen designs, trials, research, working notes, and the first version with its full-size pictures (`raw/original`). Start with `raw/README.md`. The build never reads this folder |
| `raw/motion`, `raw/wheel`, `raw/pictures/versions`, `raw/patches`, `raw/bench-26-december` | since 29 December: the recordings the fight is made from, the pictures the wheel is made from, pictures of versions 135 to 152, the changes from 121 to 130, and the first test scripts |
| `tools/release/` | `changed.py` lists the built files that differ from what is live, `compare.py` checks the live files after publishing |
| branch `archive` | old versions of the game (19 to 28, 88 to 122), live copies of 109 and 111, older baked data. Fetch it only when needed |
| `game/baked`, `game/town`, `game/*.txt` | all 60 big data files, about 400 MB, so a clone holds every town |

The generators run from a clone: `bash raw/workshop.sh` lays out a working folder for a place, and `raw/README.md` has the times and how close each result came to the live file.

**Not here:**

| missing | why |
|---|---|
| five background recordings `amb_birds`, `amb_cicadas`, `amb_night`, `amb_water`, `amb_wind` (`.mp3`) | their source is not recorded, and this repository is public. They are in the live game; a clone runs with less ambience. Replace them with recordings of a known licence |
| the owner's phone screenshots and screen recordings | personal |
| three photographs of griffon vultures looked at for version 135 | other people's pictures |
| `motion.py`, which made the walking and talking | not found anywhere; its table is in `src/people/human.js` |

Credits and licences of others' work: `game/credits.txt`, `licenses/`, `raw/models/manifest.json`, `raw/canaan66/README.md`.

## 13. What the owner said after playing (iPhone)

- **v127, Caesarea:** smooth. "Joystick on the right side, think about it": done in 128. The hint covered the player, and the place line could not be read on the stone: done.
- **v128:** "In Caesarea I am not on the stage": done in 129, and for every way there in 131.
- **v130:** moving right and left is a little aggressive: gentler in 131.
- **v131, v132:** taking off, flying and landing must be natural and beautiful: rebuilt in 133.
- **v133, with two screenshots.** Words: "See the empty space in Caesarea? The bird's flight is really beautiful. Make the eagle real. It is ugly and looks like a box. Pulling the joystick up does not make it climb accordingly." And: landing takes you to the new place, realistic, not back to where the person was.
  - Screenshot 1, from the stage towards the seats: the rows of seats hang in the air on thin loose pillars. Behind and under them one sees houses, sand and sky. The wall behind the upper colonnade is torn into slanted triangles with sky between them. Loose shards hang under the gallery.
  - Screenshot 2, on the stage: the bird beside the player is a flat angular body with a white stick for a neck and thin sheets for wings, without legs.
  - Climb and landing: done in 134. The bird: rebuilt in 135. The theatre: rebuilt in 136.
- **v134:** "When the game opens there is some loud, annoying sound." It was the recorded theme (`ascent.mp3`): full volume from the first touch, and some 9 dB louder than all the other music. In 135 it is brought down to the rest and comes up over about ten seconds (`THEME` in `sound/score.js`, `applyMix()` in `sound/ambience.js`; `bench/opening.py`, `bench/sound.js`). Only his ear can say whether that is enough.
- **v135:** "The eagle is amazing." Nothing yet about the opening sound.
- **v136 to v141:** no word yet.
- **v142:** the game refreshed by itself; plants grow out of the stones; things shake in place when the camera moves. All three in 143.
- **Before 144:** getting on and off a donkey, a horse or a camel must be natural.
- **v145:** "Everything is really, really excellent." Only: the focus button should change the camera, as in FIFA, something else every time; he saw everything through the eyes; perhaps a camera instead of an eye. Done in 146.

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
- **135**: a real griffon vulture (`game/bird.js`): body, ruff, hooked beak, legs, and wings whose feathers fold on the bones; it takes off from open ground and never through the passage of a house; the opening music is soft and rises slowly.
- **136**: the seats of the theatre at Caesarea are whole. `bowl()` in `game/baked/caesarea.js` builds the half circle with the measures of the baked model: rows, stairs with half steps, gallery, roof, end walls, and an outer wall with two rows of arches. The baked stones there are left out while they are unpacked (`cut` in `engine/sites/baked.js`), because their lighter versions were torn.
- **137**: every ship and boat can be sailed. The 22 vessels in the harbour of Caesarea, the boats at the moles of Dora and Ptolemais and those of Magdala belong to `sail.js` now, which draws all that lie still in a few draws. The ones baked into the stones of Caesarea are left out (`hulls` in `engine/sites/baked.js`), those of Magdala are taken out of the town (`moor` in `stone-town-page.js`). A large ship lowers its own small boat to reach a beach.
- **138**: soldiers' hobnails ring on paving, softly, within 15 m (`sound/hobnails.js`, made in code); a woman without a veil gathers her hair in a coloured sprang net, near and far (`netGeo` in `people/human.js`, the fifth kind in `people/throng.js`); from the deck of a ship the camera no longer jumps straight overhead beside a quay (`S.open` in `shared/sail.js`).
- **139**: a shorter first arrival: `fetchAhead()` in `render/stream.js` fetches the next packs of the city together while the curtain is down, and a pack is given up only after a long silence, not on a slow line.
- **140**: the money changers sit at their tables (`life/changers.js`): two at the market below Robinson's arch all year, more from 15 Adar, and in the Royal Stoa from 25 Adar to the end of Passover (Mishnah Shekalim 1:3; John 2:14). To see them in the Temple, set the date in the game's settings.
- **141**: the far crowd has errands of its own (well, stall, neighbour, home, alms, prayer) and keeps them when the player comes near or leaves; people find ways round corners (`__way.ask`, a little in every step); the donkey of the threshing floor and the oil press works in spells and rests at night, on the Sabbath and in rain. A lever mill of basalt in the courts (`p_mill`), the hourglass mill only behind shops of Greek cities (`p_donkey`); mezuzot on the doors of Jewish, Idumean and Herodian places (`town-kit.js`); no etrogs, fresh grapes or fresh figs in baskets that stand all year; no more black tips on loaves, fruit and jars.
- **142**: soldiers on guard are characters: they stand at their places and look outward, walk to one another and change places, stop whoever runs, is armed or comes at night, and send on whoever lingers; at a clash two go and the others watch (`guard`, `patrol` in `shared/mind-people.js`; a post is one line in `garrisonPosts`, `city/districts.js`). The theatre of Caesarea is whole in the model itself, at all three distances, so `bowl()`, `sides()` and the ring in `cut` are gone. A glass blower's workshop in the Upper City (`#at-glass`).
- **143**: after a cut-off the game goes on by itself at the same spot (`restarted` in `game/save-and-settings.js`; not twice in three minutes); one slow moment no longer halves the pixels for the rest of the run (`cooling()` in `render/stream.js`); the camera, people and animals are drawn between two steps, so nothing shakes on phones; plants never grow out of paving, floors, walls or boulders; the surroundings of Jerusalem (walls, valleys, tombs, gardens) are at the level of the sample street (`land/outskirts.js`, set `mtj`).
- **144**: one gets on and off a horse, a donkey and a camel with the whole body, and the camel kneels for it (`vault()` in `people/human.js`, `game/mounts.js`); every house is entered and left through its own door in one walk, with no black screen (`city/passage.js`, `city/rooms.js`); the roofs and paving of Caesarea and Masada are closed; the garden of the Northern Palace; Magdala, Yodfat and Gamla by the excavations, with what the siege of Gamla left behind (seen in the siege only).
- **145**: phones pack their pictures for the graphics chip at a quarter of the size (`shared/astc.js`, `engine/squeeze.js`; `&astc=0` switches it off to compare); the street and the houses share one set of surfaces; the paving is six small pictures on a phone (`raw/tests/paving-phone.py`); the far houses of Jerusalem are drawn again (their shader was broken in 143 and 144).
- **146**: the focus button, which did nothing, is a camera button: seven views (`lenses` in `core/motion.js`), on foot, riding and in flight; `field` keeps its direction, as in a broadcast. Arriving at a place no longer switches to first person. The game tries for 60 frames before it settles for 30.
- **147**: an audience of some 540 (phones) or 920 people and a pantomime with pipe and chorus in the theatre of Caesarea (`people/audience.js`, `people/pantomime.js`; what is told and what is guessed is in the comments there and in `game/baked/caesarea.js`); under a roof or a portico the high views come down to the plain one (`underRoof` in `game/camera.js`, `__cover` in `engine/post.js`).
- **148**: walking and riding outside the city without a long frame every 3 metres: grass is worked out only for the new edge of the circle (`kept` in `land/country.js`), and a field asks only the villages near it (`villagesAt` in `life/life.js`). Longest frame of that job on the test machine: 155 ms before, some 7 after.
- **149**: of trees, columns and animals that are drawn many times, only those in view go to the graphics chip (`engine/seen.js`: `__onlySeen`, `?seen=0` switches it off; the owner of a mesh, the far shadow and the view from above still find all of it); equal points of trees and columns are joined (`__weld`); shadows of people are thrown by their lighter figures; one pilgrim, who lost his place at every arrival in the market (a detour ending exactly on his lane divided by zero), walks again.
- **150**: people fight by recorded movement (`people/bouts.js`, made by `tools/motion/fight.py` from the CMU library, free for any use): three cuts, a thrust, the throw of the pilum, a stance on guard, two falls and getting up. `bout()` in `people/human.js` lays them over walking and standing. He who is struck down gets up where he fell (before, he was put beside a friend on the slope). Fallen men lie along the slope, and their spear and shield lie flat. Turns to a foe take a quarter of a second.
- **151**: less work for the same picture. Hidden people and their bones are not reckoned, and those shown once and not twice (`engine/matrices.js`); the houses of a town and the cells of the city are chosen after a step or a turn, not in every picture (`still()` in `town-kit.js`, `visible()`); people from 35 m on walk every second picture, from 60 every third (`throng.js`); the corners under a foot lie side by side (`shared/ground.js`); woods all have a tint and water is drawn once, which ended 30 shader look-ups a picture; the compass no longer asks the browser for a size in every picture. The phone as a remote control, a trial: the link with `#remote` loads only `ui/pad.js` (the rest of the page sleeps in a `<template>`), and `ui/remote.js` reads it in the game as a gamepad, through the page's `room`; only devices of the same person count. A gamepad can now fight. Stairs of village houses.
- **152**: sword against shield. Nobody goes into a fight with no shield: who has none is lent a round one, and a sword in place of the dagger, until it is over (`lend()` in `gear.js`; what he owns is not touched). `shieldArm()` in `people/human.js` carries the shield of the player and of every foe: before the chest on guard, open past his own blow, giving way under one (`block`), thrust out (`push`), flung wide when the guard is broken (`stagger`); the arm reaches for its grip. Holding Parry keeps him behind it, at a cost in strength. A blade that meets a shield springs back, both step back, chips fly; two blows break a guard, and a foe may answer at once. Soldiers draw the short sword once the javelin is thrown (`n.blade`), and outlaws carry a sword and a round shield. The fallen keep both beside them.
- **155**: less work for the same picture and four listened-to promises: numeric grid keys in `shared/way.js`, the talk-to score and heading trig in `walkers` only where used (`people/crowd.js`); the ground under street and baked pieces, the guests' cloth and a failing terrain tile warn instead of failing unheard. Measured by micro-bench only (the shared machine gave no honest frame number); not checked on a device.
- **153**: a round of faults and tools, no new content. `serve.mjs` answers 400 to a malformed URL instead of dying, and keeps sibling folders outside; `make.mjs` names an //@include cycle and a missing game/ file instead of a stack overflow or a raw crash; `tools/test-build-serve.mjs` checks both without packages; `bench/layout.mjs` exits 1 on a fault. An older save is migrated field by field, a newer save is left alone (`check()` in `game/save-and-settings.js`).

## 15. How the work was checked, and what never was

A fresh clone was built, served and tested by section 7 alone on 27 December: the build, the server, the layout, the phone and link tests, the wheel and the ways to Caesarea passed. The page itself was not opened in a real browser from the clone.

On 28 December the real stones came back to the bench, and the theatre of Caesarea, its stairs, the ships in its harbour and the boats of Magdala were checked with them.

Checked on the bench only: everything since 122. Never checked: a real browser run of the full test list, sound, a Mac, an Android phone, the wheel under a real finger, taking off from a boat, sailing all the way from Caesarea to the open sea, the device's voice in Hebrew.

## 16. Log

| date | agent | what | commit |
|---|---|---|---|
| 2026-12-26 | Claude | version 127: source, game, tests | 0968819 |
| 2026-12-27 | Claude | versions 128 to 130 | 7de525d |
| 2026-12-27 | Claude | version 134 as it is live, build that works from a clone, bench, 10 big files | 8d42630 to 88dae85 |
| 2026-12-27 | Claude | unfinished vulture, branch `eagle-v135` | 94ca9a7 |
| 2026-12-27 | Claude | version 135: the vulture finished, a soft opening; branch merged into `main` | 6b37572 to aebf8ed |
| 2026-12-27 | Claude | version 136: the theatre of Caesarea made whole | 99ef9dc to 6b5c323 |
| 2026-12-28 | Claude | version 137: sailing from any ship or boat | 9a781d0 to e1b41a5 |
| 2026-12-28 | Claude | version 138: hobnails, hair nets, the camera beside a quay; the 49 big data files | e54afae to aef404c |
| 2026-12-28 | Claude | version 139: a shorter first arrival in Jerusalem | 01a8947 |
| 2026-12-28 | Claude | version 140: the money changers | 3651c10 |
| 2026-12-28 | Claude | version 141: people and animals with errands, mills, mezuzot, baskets | see `git log` |
| 2026-12-28 | Claude | version 142: soldiers on guard, the theatre in the model, the glass workshop | see `git log` |
| 2026-12-28 | Claude | version 143: surroundings of Jerusalem, a steady camera, plants off the stone, going on after a cut-off | see `git log` |
| 2026-12-28 | Claude | version 144: natural riding and doors, whole roofs, Magdala, Yodfat, Gamla and Masada's garden by the sources | see `git log` |
| 2026-12-28 | Claude | version 148: no long frame every 3 metres in the open country | see `git log` |
| 2026-12-28 | Claude | version 145: packed textures on phones, the far houses drawn again | see `git log` |
| 2026-12-28 | Claude | version 146: the camera button, 60 frames before 30 | see `git log` |
| 2026-12-28 | Claude | version 147: audience and pantomime at Caesarea, the camera under roofs | see `git log` |
| 2026-12-28 | Claude | the game as a site on GitHub Pages | see `git log` |
| 2026-12-29 | Claude | version 151: a third less work for the processor, village stairs, the phone as a remote (trial) | see `git log` |
| 2026-12-29 | Claude | version 152: sword against shield in every fight; the QR code for the remote written down as a plan | see `git log` |
| 2026-12-29 | Claude | the last things that were only on a machine: recordings, scripts, pictures, release tools | see `git log` |
| 2026-12-29 | Claude | version 150: recorded movement in fights | see `git log` |
| 2026-12-29 | Claude | version 149: only what is in view goes to the chip, lighter shadows, a lost pilgrim | see `git log` |
| 2026-12-28 | Claude | originals of the first version; the generators run from a clone | 75f1634 to 969b587 |
| 2026-12-27 | Claude | this file | see `git log AGENTS.md` |
| 2026-12-28 | Claude | raw materials, research and notes in `raw/`; old versions on the branch `archive` | 9338241 to a7dd657 |
| 2026-12-31 | Pixel (Muse by Meta) | version 155: numeric grid keys, walkers trig only where used, four unheard promises now warn; micro-bench only, frame number not claimed under load | see `git log` |
| 2026-12-31 | Pixel (Muse by Meta) | version 154: light volume deferred on phones until the city is on screen, bench/peak.js | see `git log` |
| 2026-12-31 | Pixel (Muse by Meta) | version 153: build/server faults, layout check can fail, older saves migrated; checks workflow written but not pushable from here (no workflows permission) | see `git log` |
| 2026-12-31 | Pixel (Muse by Meta) | version 156: processor, loading faults and memory joined; turns wrapped by arithmetic, bearing only where used, squared distances in walkers, the far crowd and __way; micro-bench ratios only, no frame number, live on GitHub Pages | `6b24734` |
| 2026-12-31 | Pixel (Muse by Meta) | version 156 loading faults - city pack limits and retry, peek for still-loading, report counting and slowest-file split, pictures/fetches warn and give up | see `git log` |
| 2026-12-31 | Pixel (Muse by Meta) | handoff: owner stopped, continues with another agent; state, open list and blockers written in section 3 | see `git log` |
| 2027-01-02 | Codex | 157 branch: bounded decoding, late terrain response guard, asset versions and regression tests | see git log |
| 2027-01-02 | Codex | 158 branch: renderer selection, startup and terrain memory, optional audio availability and browser walking test | see git log |
| 2027-01-02 | Codex | 159 branch: repeated walking-grid hits, distant site rejection, market profile and walking regression | see git log |
| 2027-01-02 | Codex | 160 branch: local collision layer cache, deterministic comparison and sustained browser walk | see git log |
| 2027-01-02 | Codex | 161 branch: restrict repeated instance buffer uploads to active records and test with Three r170 | see git log |
| 2027-01-02 | Codex | 162 branch: mover grid allocation and replay | see git log |
| 2027-01-02 | Codex | 163 branch: broad ground triangles in separate grid, height equivalence and memory checks | see git log |
| 2027-01-02 | Codex | 164 branch: ground offsets, pose scratch, street reads and full GL bench | see git log |
| 2027-01-02 | Codex | 165 branch: preserve pool lamp supports through the avenue cut and block walking through them | see git log |
| 2027-01-02 | Codex | 166 branch: mirror standing poses and shrink the animal textures | see git log |
| 2027-01-02 | Codex | 167 branch: stream street and site geometry into its final buffers, full GL start and 15 regression scripts passed | see git log |
| 2027-01-02 | Codex | 168 branch: skip hidden fallback mounts, add Shiloah day and night render check | see git log |
| 2027-01-02 | Codex | 169 branch: material upload buffers made temporary, retain software recovery layers | see git log |
| 2027-01-02 | Codex | 170 branch: stream decoded pack responses and cover fallback, abort and missing data | see git log |
| 2027-01-02 | Codex | 170 verification: one-hour Chromium walk passed, repeated market profile without Chromium | see git log |
