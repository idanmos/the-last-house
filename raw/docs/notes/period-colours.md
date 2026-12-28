---
written: 2026-12-23
name: period-colours
description: Colours of clothes and walls in 66 CE vs the game; read before colour work
---
- Dec 23: the owner asked whether the game's colours fit the period ("the red was probably expensive"). Doc (Hebrew): (private). Done in v112 (Dec 23) for the crowd: npcDress(n) in people/crowd.js is the one source of clothes colours, near and far; soldiers mostly undyed, priests with woven sash and turban, stripes in people/human.js. the owner has not commented yet. Left: dyed awnings in city/artisan-lane.js (baked in the phone packs), Royal Stoa columns.
- Finding: hues are mostly right, amounts are wrong. Madder brick red was common; kermes scarlet and murex purple were for the rich. Most men wore undyed wool or linen with narrow stripes; more colour on women.
- Game cause: npcCloth in people/crowd.js draws eight colours evenly (used by engine/frame.js, people/throng.js, people/person.js). By calculation about 66% of adults wear something dyed, 41% a red or wine tone, 29% wine or violet. The new street palette (dress() in avenue.js) is already close to the target.
- Proposed (estimates, no source gives percentages): about 60% all natural, 12% a red tone, no purple garments, stripes on tunics; soldiers mostly undyed; priests' leather belt to become a woven coloured sash; Nabateans more green and red.
