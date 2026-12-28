---
written: 2026-12-23
name: player-gear
description: One player character who equips and dresses (gear.js); items, hooks, tests
---
- Dec 23: the owner asked that instead of a separate fighter character there be ONE player he equips (shields, swords, bow) and dresses, like the Zelda remake idea, so each player chooses how he looks.
- Built as gear.js (loads before combat.js). Hand-over folder: raw/game-source/v107-gear (files on top of v106, gear.patch, tools/). Live since v108 (1798015359-e396), published by the AAA roadmap thread; base further changes on that version. the owner's verdict is open.
- All worn gear is one skinned mesh with one procedural material (one draw call), about 9,000 triangles with spear, bow and shield. 4 extra bones: right hand, left hand, bow string, arrow. Shapes in SHAPE/WORN, items and stats in ITEMS, worn state in localStorage house.gear, owned things in house.prog.g plus revolt.step (chapter spoils, given retroactively).
- Weapons are stowed on belt and back, drawn only in fights, and hidden on the Temple Mount (onMount). Spear and staff are carried in the hand.
- window.__gear: page(buy), wear({...}), W, sum(), weapon(), armed(), ITEMS, medal(). combat.js reads weapon stats; guards at the gate speak to an armed player as to a rebel.
- The figure on the gear page is drawn by the game's own renderer (the game stands still while a page is open); the canvas is enlarged for it and restored when the page closes.
- The pilgrim/fighter picker is hidden. persona is still set to 'fighter' inside the revolt chapters (the player is Shimon there, in his chosen gear) and returns to 'pilgrim'. the owner chose this on Dec 23 ("שמעון, בציוד שבחרת").
- Known or found: sword in the Jerusalem drainage channel (iron, ~60 cm, leather scabbard, attributed to a Roman soldier of 66), arrows, scales, shields and spears at Masada. Colours, shield paintings, cut and lengths are estimates, and the page says so.
- Tests in tools/: studio.html + studio.js + g.sh (figure alone), fight.js, ui.js (phone/desktop, Hebrew/English), buy.js, misc.js.
- Not measured on a real iPhone.
