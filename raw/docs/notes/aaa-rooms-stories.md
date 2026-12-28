---
written: 2026-12-23
name: aaa-rooms-stories
description: House interiors, region stories, skills and gear (v97-v98), 512-file limit
---
- Dec 22: the owner answered "תעשה הכל" to the list of what was still missing (interiors, a story per region, progression, voice, captured motion). What can't be done from here (real iPhone test) is to be said at the end.
- v97 (1797979448-5bb1): rooms.js, eight kinds of house interior, 300 m under the door. window.__room {enter, leave, use, extra}. Seen things: localStorage house.seenThings / house.homes.
- v98 (1797984069-4bfd): stories.js (8 stories: gophna, gibeon, lydda, sychar, jericho_town, qumran, hebron, bethlehem; __stories), progress.js (__prog: skills, reputation, gear, shop; localStorage house.prog), missions.js play(st) runs a story with the same tools as the revolt chapters.
- Traps: do not export a function named `mark` on window.__mission, it is the current goal point (use setMark). M.prompt can be null, so compare with !!.
- The artifact holds at most 512 files (HTTP 422 above that); v98 has 509. For new files, merge or remove others. Images and sounds are the easy ones to merge; land/chunks (170) load one by one.
- Tests: raw/game-source/v98/tools/story.js (`T=420 SHOT=8 node story.js W H ids phone lang`), mission_en.js W H chapters. Run at most 2 pages at once, and allow 150 to 260 s per story.
- v99 (1797985870-193f, 510 files): Dead Sea at -396 m (window.__seaLevel; sites.json `sea`, land/deadsea.png depth, buildSea in country.js), Moab ridge, En Gedi road recomputed above the water (v99/tools/roads2.py), Siloam pool water reflects the sky.
- Phone tests need ALL 84 regions/*.txt files locally (list_files, then read_file in groups under 4 MB). With some missing, the Siloam pool looks narrow with ground poking through: a test fault, not a game bug. Phones use ready-made packs, so mesh fixes in street.js do not reach them without a re-bake.
- extra.json (English strings) current copy: game-source/v98/tools.
