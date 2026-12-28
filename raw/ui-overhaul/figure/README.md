# Drag the player on the city map (built on live v109)
Replace ui2.js, ui2.css, judean.js, lang_en.js. No new files: the figure's picture (a render of the game's own character) is inline in ui2.css.
- The player on the city painting is a small figure. Drag it (finger or mouse) to a spot; let go and the game goes there. Dropping on the tabs or the strip cancels. Near an edge the map moves along.
- A tap on the painting chooses that spot ("לעמוד כאן"). All places of `sites` in the city are on the painting; names that collide show when zooming in.
- standAt(u, v) finds the nearest free spot with room to walk (400 connected cells by height() and valid()); placeAt(x, z) moves the player there and checks again while walls stream in. Priests' court and pools are left out.
- It uses these street.js names: valid, height, innerBounds, clearRun, sites, locationAt, roadZ, visit's helpers (endThread, cancelRelay, stopScan, stopTour, resetMotion, dismount, endChat, changeView, updatePlace, paintHUD, triggerTravelFade).
- judean.js: one line (the hint text). Tools: tools/build4.py rebuilds from v109, m.js/z.js/sh.js are the tests.
