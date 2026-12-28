# World screen and opening screen, direction B (built on v106, 1798012290-c0c6)
Replace these files as they are, if your current version still has the v106 text of them:
ui2.js, ui2.css, judean.js, judean.css, play.js, access.js, access.css, lang_en.js, ui/map_city.webp, ui/map_land.webp. No new files.
In index.html raise ?v= for ui2, judean, play, access (css and js); in lang.js raise ?v= for lang_en.js.
lang_en.js only gains the entries in strings_new.json (existing keys are kept). If yours has moved on, add those entries instead.
ui/tabbar_b.webp is no longer used, so it can be removed to free a file slot.
What changed
- Tabs: words over a dark ground on every page. Height is --tabs (46 to 64 px). Close art is inline in ui2.css.
- Map (ui2.js): two states, city painting and land; zooming past one end flies to the other. The strip at the foot (#jCard) holds the chosen place.
  API: jShowCard(name, lat, lon, info) as before; jSelect(place), jPlace(...), jWorldMap.fly(toCity).
- Opening: loading and menu share one painting (--paint). window.__reveal (play.js) runs when the menu closes.
Tests: t.js, f.js, c.js (Playwright, server on port 8126).
