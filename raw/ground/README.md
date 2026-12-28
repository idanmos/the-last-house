# Ground: what is drawn is what one stands on
One shared part, `src/shared/ground.js` (`window.__ground`), answers how high a foot stands. Every place hands it the triangles it draws; nobody writes floors by hand any more.

- `__ground.skin(id, { x, z, own, keep }).add(positions, index)`: drawn triangles, measured from x, z. `own`: this skin is the land itself, also where it lies lower than the walking grid.
- `__ground.many(id, [InstancedMesh...])`: things drawn many times. Call it again each time they are laid out.
- `__ground.add({ id, covers(x, z), at(x, z, top) })`: a place that answers for itself.
- `__ground.remove(id)`: when the thing is gone.
- `height(x, z, y)`: where a body at height y stands (land, floors and drawn things up to 0.54 m above it). `height(x, z)` with two arguments stays the bare land, for builders.
- `shared/up.js`: picks the triangles that face up. Also used inside the workers of baked.js and avenue.js.

A new builder that draws something low must hand it over with one of these lines. Water, leaves, animals and people stay out.

Things taller than 0.54 m cannot be stepped on. They must block the way, which belongs to shared/way.js. Known unblocked ones: town-kit troughs and ovens, some wall stubs in Yodfat, ladders in Magdala.

## Measuring
Serve a build (`node build.mjs --all-files out`, then `python3 -m http.server 8790 -d out`), then `sh run.sh 8790 results 8 45 yodfat gamla ...`.
sunk15 = points where the drawn ground is more than 15 cm above the feet. Needs Playwright. One place takes 3 to 5 minutes with software drawing. The probe camera draws baked sites at their middle level of detail, so errors up to about 4 cm there are of the measurement.

## Putting it in
In the game folder: `patch -p1 < ground.patch` (made against the shared tree of 24 Dec, 15:55 UTC, with the shared code join). No data changes and no new published file.
