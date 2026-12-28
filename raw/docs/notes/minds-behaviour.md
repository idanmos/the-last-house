---
written: 2026-12-28
name: minds-behaviour
description: How people and animals decide what to do (mind.js, npc.js); read before NPC work
---
- Dec 24: the owner wants every animal and person to have its own intelligence and logic, built once and reused. Dec 26: every person and animal must be an NPC. Thread "לתת לכל אדם וחיה היגיון משלהם".
- Shared parts in src/shared/: mind.js (window.__mind: hour, places, wishes, going in and out by doors, alarms), mind-people.js (PEOPLE weights + WISHES per sort of person, answers to a horse, a blade, a horn, soldiers), mind-beasts.js (flock, guard dog, strays, donkey). The mind only decides; way.js (window.__way) moves. life/npc.js (main chat, v127): names, trades, memory of the player, trust of animals, stall people who wake up near the player.
- New sort of person = one line in PEOPLE; new wish = one entry in WISHES. __mind.place(kind,x,z) adds a well or a door; __mind.alarm(x,z,r,'blade'|'horn') tells everyone near.
- First round live since v120. Second round live since v141 (1798421946-a8c5, Dec 28, commit d566431, as reported by the roadmap thread); notes and tests in raw/game-source/npc-far. It gives the far crowd (throng.js) real errands with the same mind, ways round corners sought a little per frame (__way.ask / think), and work, rest and shying for the donkey of the threshing floor and oil press. Handed to the roadmap thread to merge. Check there if it was published.
- Left: standing soldiers of the towns do not wake (their look would change at that moment); not checked on a real iPhone; the owner has not yet said what he thinks.
- Base for game work: GitHub idanmos/the-last-house, main = live version; AGENTS.md there is the status file. bench/ there runs the game in Node (up.sh, run.sh), much faster than a browser. 49 big town files are not in it.
- The check "draw calls under 900" jumps to 930 to 953 in some runs (3 of 12 on clean v137): frames that redraw the shadows. Not a fault of the change being tested.
- The weights are guesses; sources for the habits are at the top of mind-people.js.
- Testing trick: call walkers/beastsStep/flockStep and __throng.live in a loop (no drawing): a minute of game life takes seconds. solar.alt changes only in a drawn frame.
