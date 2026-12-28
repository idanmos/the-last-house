# Street work from the graphics gap thread (Siloam to Temple Mount), Dec 23

Base: live v100. Nothing here is live.

## What works (seen in the local run, desktop build, software GL)
- bake/hf.js: walks the running game along the street and reads a height field from above (0.5 m cells, x -960..-160, z -235..-96, game axes), the walking floor every 2 m (height()), and the sun's direction at 7, 9, 12, 15, 17. Results: hf.bin (float32, 1600 x 278, x first), hf.json, floor.bin (400 x 70), sun.txt, picture hf.png.
- bake/gi.c (`gcc -O3 -fopenmp gi.c -o gi -lm; ./gi`, 3 seconds): traces sky and sun with two bounces over that height field. gi.bin = two RGBA8 volumes of 400 x 69 x 3 (x, z, height 0.6 / 3 / 6.5 m over the floor). A: sky seen, then sqrt of bounce at 7, 9, 12. B: sqrt of bounce at 15 and 17, floor height ((y + 110) / 125), spare. Picture gi.png.
- wild.js, `window.__gi.patch(material, stone, worn)`: reads the volumes in any three.js material (warm light in the shade, sky seen), plus `worn`: scanned stone grain, dust in the paving corners, dirt at the foot of walls.
- The street is nearly straight: z about -165 (pilgrimZ(x)), x from -870 to -320, floor from -98 m to 0.

## Not finished
- stone depth (parallax, `stone` 0..2, height.webp = sandstone_blocks_05, sandstone_blocks_08, old_stone_wall): runs on desktop, the effect is weak and not checked close up.
- wall-foot clutter (`city()` in wild.js: chips, sherds, weeds): written, but showed 0 pieces in the test. Probably only too few frames in the slow test; not confirmed.
- Not checked on a phone. Not checked: the traced hours follow the sun of the test's date only.

## Limits
- The height field sees roofs and awnings from above, so the space under awnings counts as solid.
- People were not lit by the volume.
Textures: Poly Haven, CC0.
