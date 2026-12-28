---
written: 2026-12-23
name: graphics-trial-street
description: Stepped street graphics trial: how built, facts vs guesses, carry-over to the city
---
- Separate page, not the live game. Sources and README: raw/graphics-trial/siloam-street/ (build/, hum/, web/). Run build/full.sh (about 7 minutes); people: hum/people.py, raw.py, pack.mjs.
- Method: every stone is real geometry with its own tint; light traced offline into each vertex (Embree via pip embreex, 3 bounces, 4.3M points in about 5 min); tone mapping in the material, no post-processing; sun shadow maps redrawn only after the player moves; three detail levels in 20 m pieces, streamed; people played back from textures with cloth simulated offline (walk, idle, talk, run).
- Lessons: far detail levels need area-averaged colour and light or they turn dark; int16 positions need a scale per piece; pin collars and shoulders in the cloth step or clothes slip in the talk clip; lift outer cloth off inner cloth after the simulation; send .txt (base64) because the artifact host refuses .bin; decode in a worker.
- Guesses to label as such: street heights, house fronts, step height (17 cm), podium place and size, pool outline and water level, pilaster spacing, stoa roofs, the walls east of the street below the southern wall. Facts used: street 8 m wide and about 600 m long, two steps then a landing, built about 30 CE under Pilate; Robinson's Arch 15.2 m wide, about 13 m span, 12 m north of the corner.
- Dec 23 the owner set the rollout order for the new look: all of Jerusalem first, then its surroundings, then the rest of the land. The roadmap thread merges into the live game.
- Page: (private) (links #pool, #market, #arch).
- Dec 23, the owner on trial 1: "נראה לא מהעולם הזה ממש מטורף!", but the hand movements looked involuntary. His iPhone showed about 51-60 fps at 1260x660 near the shops (10-second recording, stills only).
- Trial 2 fixed it: play standing (14 s) and talking (10 s) clips at real speed, talkers gesture at chest height, wrists follow the forearm, feet stay put (__calm in hum/ex.html); torn cloak edges trimmed (tidy() in hum/people.py). hum/speed.py measures wrist speed. Waiting for his view of trial 2.
