Hotfix for v106 (2 bugs, no redesign)
1. street.js paintMap: outside the city current = -1, sites[-1] threw, so ui2.js never showed the new map.
   street.diff: add .filter(i=>sites[i]) after the `order` list.
2. Opening screen: ui/bg_title.webp had an English menu painted in. Replace the file (same name) with the clean one,
   replace ui/ornament_a.webp (grey box round it removed), apply ui2.diff (?v=106 on both, #load align-items flex-start).
Tested on a local copy at 1512x720, 844x390 and 390x844. bg_title.webp and ornament_a.webp keep their names: no new files.
