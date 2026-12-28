---
written: 2026-12-23
name: camel-caravan
description: Camel caravans (v103-v106), caravan.js, how links open the game at a place
---
- Dec 23: the owner said the caravan idea is great but the execution was badly lacking, "fix it end to end". After v104 he wrote "שיירת גמלים ממש מגניב", then asked for the same treatment as the new street and said go. That is live as 1798010433-4036 (on top of v105). His verdict on this round is open.
- LINKS: claude.ai passes only a plain #name to the page, never ?at= or #key=value. Working form since v104: https://claude.ai/artifact/WgfgJgLeETfBJxJiCDE2SP#caravan (also #market, #huldah, #pools, #at-<land site id>). window.__at() in index.html reads it.
- caravan.js is loaded 6 s after the page (at once for #caravan). It took the last of the 512 file slots.
- Camel: sculpted from side photographs, 26 bones, 3 detail levels, drawn by instances from a bone texture.
- Street treatment (v106): light.py traces self-shadow offline (4th byte of the normal; body has bare and loaded values; the v105 light volume adds the surroundings). sim.py drapes blankets, rugs and tent offline. Loose cloth and tassels swing in the vertex shader (alpha byte = material*16 + looseness*15; material 8 = tassel). Cloaks of near drivers and the rider are real-time cloth in world.js (4 on phones, 7 on desktop). Fur = 6 or 10 shells on the nearest camel(s) within 4-6 m, dropped when frames get slow (C.fur). Stripes are smoothed by pixel width.
- Cost here at phone size: about 85,000 to 95,000 triangles normally, 165,000 to 240,000 with fur right beside a camel; script 2.4 ms a frame in slow software rendering before the cloth steps were cut, not re-measured. NOT measured on a real iPhone.
- World: two caravans walk roadEast from beyond the Mount of Olives to a camp by the Kidron (z 370, 28 m east of the road), kneel, rest, go back. Outside the city one caravan appears near any land road in __regions.sites.roads. Malchu's camel sits by him in the market.
- crowd members with n.cv belong to a caravan: walkers() only turns their heads.
- Period choices (from knowledge, not a checked page): strings tied head to tail and led (Mishnah Shabbat 5:3), bells (5:4), North Arabian frame saddle, black goat-hair tent, Nabatean drivers. Cloak and blanket colours and patterns are guesses.
- Tools and backup: raw/game-source/v106-caravan (build.py -> camel.json, core.js + world.js -> pack.py -> caravan.js; needs pip embreex trimesh; studio.html alone view; sh.js, h.js game pictures). hook.py is in v104/tools. __caravan.skip(V, seconds) runs time forward in tests.
- 1798011470-def5 (caravan.js?v=107): fixed a glowing green dot on a pack. With multisampling, varyings on sliver triangles go out of range; clamp them in the fragment shader. tools/dot.js scans 360 views for such pixels (127 bad before, 0 after).
- Watch out: positions are packed in 16 bits up to 4 m (scale argument of lighter()). window.__wind x,z is only a direction; multiply by speed. Before publishing index.html, read the live one with read_file or the publish is refused.
