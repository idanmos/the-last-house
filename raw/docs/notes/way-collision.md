---
written: 2026-12-24
name: way-collision
description: Nobody walks through things: shared/way.js, roads, caravan; read first
---
- the owner's order (Dec 24): no person, animal or camel passes through walls, goods, houses or each other, everywhere in the game. Live since v119 (1798134027-fc88, Dec 24). the owner has not judged it yet. Water deeper than 20 cm also blocks everyone but the player.
- One part for all: src/shared/way.js (`__way`), its header lists the calls. Solid = walls (valid()), things (`__way.things(id, list)`), bodies (`__way.movers`). Every mover steps with `__way.step`; never write x and z by hand. A builder that places goods, trees or standing people must hand them in with `things` or `people`.
- src/land/roadways.js clears the land roads round towns near the player (`r.game`; the original stays in `r.game0`). Never change wild.js's own `roads`: they feed the terrain height.
- src/life/camels.js is the caravan code; assets/caravan.js holds only its data.
- Traps: `__way.mend` can return a line with no points; somebody already near a wall must not count as "inside" it (that let people through); road points lie 1 m apart after clearing, so never count travellers per point.
- Tests: raw/game-source/way-tests (probe2.js measures all movers, player.js walks the player, sweep.js goes from place to place). Results of Dec 24: none in a wall in the 28 towns, 13 villages, Yodfat, Magdala, Gamla, Masada, Jerusalem.
- Not checked: riding by hand, a real iPhone. Behaviour (who goes where) is shared/mind.js, another thread.
