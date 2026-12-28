---
written: 2026-12-24
name: camera-smoothness
description: Freezes and flicker when the camera moves: causes, shared rules, tests
---
- Dec 24: the owner (Mac, Chrome, v117): many freezes and flickers when moving the camera; at Gamla the game froze for 31 s and 18 s in front of them. Fix live since v118 (1798112778-1e43, Dec 24): raw/camera-smooth/ (README, patch, apply.py, tests/).
- Rule for new code: measure detail and streaming from `window.__lodAt` (engine/frame.js), never from `camera.position`, or things switch when the player only turns.
- Causes found: camera choosing a new boom each frame (jumps up to 5.6 m), detail measured from the camera, people's figures dealt anew each frame, pack animals drawn the slow way until their poses were made, shaders built in the middle of a frame, curtain opening before the graphics chip finished.
- Tools in the game: `__shaderGate` (a thing waits outside the picture until its shader is ready), `__threeEng.settled()` (waits for the graphics chip), `__gait.near()` (animal poses at arrival), `window.__making` (no drawing while shaders are made). The speed report shows uneven frames and shaders made in play.
- Not proven: that unfinished shader work caused the 31 s and 18 s freezes. Only the owner's next report from Gamla can show it.
- Traps: software drawing has no KHR_parallel_shader_compile, so the shader gate is off in tests unless emulated (tests/drv2.js). Never build with `assets` as a symbolic link: build.mjs then writes the packed land into the source and the ground vanishes.
