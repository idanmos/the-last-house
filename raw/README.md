# Raw materials, tools and plans

Everything the game was made from. The game itself does not need this folder: `node make.mjs` never reads it.

| folder | what it is |
|---|---|
| `game-source/town-kit` | the parts kit of all towns and villages (`town.py`, `mon*.py`, `gen.py`, `kit.py`, `bake4.py`); `run.sh` makes it all |
| `game-source/baked-sites` | shared tools of the baked sites |
| `caesarea`, `masada`, `gamla`, `north` | generators, plans and hooks of Caesarea, Masada, Gamla, and Yodfat, Magdala and the northern land |
| `city-sources` | places, sizes and heights of 30 towns by the sources, and the tools that measure them |
| `canaan66`, `regions` | the map data of the land and its heights |
| `graphics-trial` | the stepped street and the land trial, with the tools that built them |
| `models` | free models, textures and skies (Poly Haven, CC0; `models/manifest.json`) |
| `game-source/hens`, `game-source/v106-caravan`, `sailing` | hens, camels, boats |
| `game-source/mind`, `npc-far`, `way-tests`, `ground`, `camera-smooth` | behaviour, paths, ground, camera: notes, measurements and tests |
| `hud`, `ui-overhaul`, `ui-makeover` | screen designs and the pictures they are cut from |
| `previews66`, `rendering`, `explore`, `caravan`, `gear`, `way` | concept pictures and before-after pictures |
| `motion`, `wheel`, `pictures/versions`, `patches`, `bench-26-december` | recordings of the fight, pictures of the wheel, pictures of versions, early changes and scripts (each has its own README) |
| `research`, `arabia66`, `docs` | research and plans |
| `original` | the first version of the game, the tools that made it, and the full-size pictures, textures and sounds (its own README) |

**Building a place again.** `bash raw/workshop.sh masada|caesarea|gamla|north <new folder>` lays out the generator, its tools and the data it reads side by side in a new folder, and prints the commands to run there. It needs node, and `pip install numpy scipy shapely trimesh embreex contourpy rasterio matplotlib pillow`. The town kit runs where it is: `bash raw/game-source/town-kit/run.sh`. Run from a clone on 28 December 2026 (4 cores):

| place | time | result against the live file |
|---|---|---|
| town kit | 6 min | same parts within 3% of the triangles, except the bath `mt5_t`, which comes out with fewer (109 against 166 thousand, reason unknown: look before replacing it) |
| Gamla | 1 min with the stored light, 15 with a new one | byte for byte the same with the stored light |
| Masada | 5 min | same within 0.7% of the bytes. The table `top.npy` was lost; `top.py` recovers it from the walking grid of the live file |
| Yodfat, Magdala | 5 min each | same within 0.02% of the bytes |
| Caesarea | 26 min for the whole chain with the light, about 16 GB of memory (`bash build.sh`; `FAST=1` stops before the light) | the same 34 files and 536 pieces, 3% less data in all, single files 0.84 to 1.06 of the live size; not looked at in the game, the live files were kept |

Then copy the result over the file in `game/` and raise its `?v=` (AGENTS.md, the build).

**Paths.** Other scripts and notes were written for a folder called `/mnt/project-files`. Read it as this folder, or link it: `ln -s "$PWD/raw" /mnt/project-files`. Scripts that put a result into the old game tree or drive a test browser (`caesarea/build/tools/{finish,full,srv,rebuild}.sh`, `gamla/build/mk.sh`, `north/towns/{v,hit,hot,flood,re}.sh`, `masada/build/repack-untested`) are kept as notes: `make.mjs` and `bench/` replace them. `city-sources/tools` names `/root/w` and `/root/g`; its `install.sh` rewrites them.

**Files that are not repeated here** are listed in `ELSEWHERE.txt`: they are byte for byte in `game/`, or on the branch `archive`.

**The branch `archive`** holds the old versions of the game (19 to 28, 88 to 122), the live copies of 109 and 111, older output of the generators and the data of the street trial. Fetch it only when needed: `git fetch origin archive && git worktree add ../archive FETCH_HEAD`.

**One packed file:** `gamla/build/light.pkl.xz` is over GitHub's limit when open. `workshop.sh` opens it.

**Left out on purpose:** the owner's own phone screenshots and recordings, and five ambience recordings whose source is not known (AGENTS.md, section 12).
