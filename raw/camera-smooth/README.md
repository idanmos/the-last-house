# Camera, freezes and flicker (for v118)

Patch only: `cd <game folder> && patch -p1 < camera-smooth.patch`. If the tree moved on and a part is refused, `python3 apply.py <game folder>/src` makes the same changes by text and stops at the first place that no longer matches. No data files. New file: `src/engine/shader-gate.js` (included by `engine/main.js`).

## What was wrong, what changed
| Seen | Cause | Change |
|---|---|---|
| View jumps while turning (up to 5.6 m in Jerusalem, 3.5 m in Gamla) | camera chose a new boom length, height and first/third person each frame | `game/camera.js`: continuous free length, margins before switching back, smooth first/third person. Largest jump now about 0.5 m, when the camera would stand inside something solid |
| Uneven turning | finger and mouse moves applied when they arrive | `game/input.js` `turnLook(dt)`: spread over frames; replaces the old glide in `ui/extras.js` |
| Buildings, stones and people switch while standing still and turning | detail was measured from the camera, which swings round the player | `window.__lodAt` (engine/frame.js) is the one point for detail and streaming. Use it in new code, not `camera.position` |
| People swap bodies | figures were dealt out anew every frame | `rigFor()` in people-pools.js |
| 26 MB sent to the graphics chip per frame in Jerusalem | donkeys, mules and horses drawn the old way until their poses were made, which began when first seen | `__gait.near()`: poses made at arrival. Now about 0.1 MB |
| Shaders built in the middle of a frame | first sight of a caravan, hens and so on | `engine/shader-gate.js`: the thing is left out until its shader is ready. Needs KHR_parallel_shader_compile; without it nothing changes |
| Curtain opens before the graphics chip has finished | nobody waited for it | `__threeEng.settled()` (GPU fence, 30 s limit), awaited in `game/arrival.js` `lookRound` |
| Shaders step ran out of its 20 s limit | a full frame was drawn after every 3 shaders | from the Gamla thread: `window.__making` stops drawing during warm(); limit raised to 45 s. Gamla arrival here 160 s to 77 s (one run each) |
| Heavy shadow frames in a row | far shadow and near shadow in the same frame, every 24 frames | `engine/post.js`: far shadow only on change or every 300 frames, never with the near one |

The speed report (`ui/access.js`) now adds uneven frames (all, and while turning), shaders made in play and the graphics chip's name, and does not count a hidden tab as a pause.

## Checked (software drawing)
Turning on the spot: no detail changes in Gamla, Jerusalem, Sebaste (desktop) and Masada, Caesarea (phone view). No shader built inside a frame with the extension emulated (Sebaste, Jerusalem). Camera also measured while riding. game-tests.js: all 10 checks passed on the build just before the `__making` change; after it only a Gamla arrival and turn were run again.

## Not checked
A real Mac or iPhone, so the 31 s and 18 s freezes at Gamla are not proven fixed: unfinished shader work after the curtain is the likely cause, not a proven one. The gate on a real KHR extension. The seven chapters. Rooms, only by code. Jumps in walking around, only turning on the spot.

`tests/`: drv.js keeps game pages open on port 9000 (drv2.js: same on 9001, with the extension emulated); send turn_eval.js, cam_eval.js or gate_eval.js to `/<page>/eval`.
