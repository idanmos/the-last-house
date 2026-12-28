# The stepped street, package for the live game (made on v110.2)

Upload order. The data groups change nothing on their own; nothing asks for them until the hooks are in.
1. `1-data/street/*`  2. `2-data/street/*`  3. `3-data/street/*` (each under 64 MiB, no file over 12 MB)
4. `4-hooks/`: avenue.js (new) and index.html, street.js, three_engine.js as whole files, with hooks.patch as the difference from v110.2.
62 new files in all. All of it lives under `street/` in the game, plus avenue.js.

If you change street data later, raise `V` at the top of avenue.js. If you change avenue.js, raise its `?v=` in index.html.
`?avenue=0` in the address turns the new street off, for comparing.

## What the hooks do
- three_engine.js: the old street is cut out of the city mesh and of the far city; ordinary walkers may be drawn by avenue.js.
- street.js: height() and valid() ask avenue.js first; warmUp() waits up to 20 s for it when the player starts nearby.
- If any file fails to load, avenue.js stays off and the old street stays drawn and walkable (tested with all street files blocked).

## Memory and load on a phone build (software drawing here, no real iPhone)
New street against the old one, v110.2:
- Graphics memory about 285 MB against 200 MB.
- Triangles per frame in the market about 1.95 million against 1.34 million; near Robinson's Arch about the same.
- Software frame time in the market about 30% longer.
- Not done: real iPhone speed; loading time of the near stones after a jump on a real connection.
Pieces are released behind the player; the people are released 500 m outside the city.

## Guesses, not finds
House fronts, street heights, the place of the stepped podium, pool outline and water level, stoa roofs.

## Rebuilding
`build/`: mk.py makes gen.py from ../build; then gen.py, bake.py (about 5 minutes), pack.sh, texsmall.py.
