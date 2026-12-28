---
written: 2026-12-23
name: aaa-motion-voice
description: Recorded motion, street calls, speed report, Three.js trial (v100)
---
- v100 (1797988207-bdc4, 510 files). Backup and tools: raw/game-source/v100.
- Motion: people move by CMU motion capture (free for any use, credited in credits.txt; reachable at raw.githubusercontent.com/una-dinosauria/cmu-mocap). motion.py + motion_out.py turn clips into the MOTION/MO tables inside three_people.js: 4 walks, run, 2 talks, 2 idles. window.__stride(id, pace) sets the step length in street.js so feet do not slide. Fights are still hand-made.
- Seated people: the thighs are drawn as robe in skinShader (this.robe).
- studio.html + studio.js (copy into the served folder) render people alone, fast.
- Street calls: CALLS in voice.js, Aramaic and Greek with a translation over the head; window.__cry() forces one.
- Settings card "דוח ביצועים ותקלות" (access.js, window.__report()): frames per second, device, last faults (kept only on the device). Ask the owner to paste it: the only way to get real iPhone numbers.
- Tried and dropped: Three.js 0.188 was not faster (two runs each) and breaks a shader (vColor is a vec4 there). WebGPU would mean rewriting all onBeforeCompile shaders. Splitting street.js gives the player nothing.
- Hebrew voice models: huggingface.co, openslr.org are blocked in this environment; licences not checked.
