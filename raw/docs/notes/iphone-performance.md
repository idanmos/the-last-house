---
written: 2026-12-23
name: iphone-performance
description: Real iPhone numbers, what slowed the game, the self-tuning, how to measure
---
- Dec 23, v100 (Chrome, iOS, 440x724 @3): middle 29 fps, drawn 468x770; 50-60 in the quiet start, 15-20 in the Pilgrim Road market. the owner wants smoothness and picture quality solved together.
- Cause found by measuring here: every horse and donkey was rebuilt in script each frame and about 10 MB a frame was re-sent. v101 gait.js keeps baked poses in a texture (0.13 MB a frame). horse()/camel() in street.js remain the source of the shapes.
- v101 on his iPhone (Claude app, other browser than v100): middle 43 fps at 815x1555, script 4.2 ms a frame. "ממש מדהים!". The graphics chip is now the limit. v102: warmUp() builds shaders and horse poses behind the loading screen (shaders must be compiled with the post chain's target set).
- The street trial page on his iPhone (10 s recording): about 51-60 fps at 1260x660 with about 1.1 million triangles and no full-screen effects.
- Dec 23: the owner wants the game to monitor itself while playing and adapt all the time ("ניתור עצמאי תוך כדי משחק והתאמה כל הזמן"). v106: resPace (street.js) turns resolution and window.__detail (0..1, start .6 on phones, 1 on desktop, saved in house.pace) continuously. __detail scales crowd (throng.js), people LOD (three_people.js), plants (terrain_regions.js NEAR/MID), sun shadow range, the phone's pack budget. New heavy things should follow __detail. Simulated on 13 invented devices (pace2.js); not yet confirmed on his phone.
- Dec 23, later: the owner changed his mind, constant changes look bad ("אולי לא טוב שתהיה הרצה ושינוי כל הזמן רק בהתחלה"). v109.1 (1798025327-f495): resPace measures the first 25 s of play (8 s when a level is saved), then holds resolution and __detail. One step down only if play stays choppy over 10 s, never back up in mid-play. The older second controller (level) is gone. Raise resPace.V when a new version should measure again.
- The in-game report ("דוח ביצועים ותקלות") gives fps, slowest places, pauses, script ms, scale, detail.
- Sheep are still rebuilt every frame (small).
- Tools: game-source/v101/tools: glup.js (uploads per frame by object), glcount.js, prof2.js, hitch.js, ride.js, zoo.js. Set __gait.rate=24 in tests. v106/tools: game-tests.js (10 checks), pictures and light bake.
