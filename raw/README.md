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
| `research`, `arabia66`, `docs` | research and plans |
| `original` | the first version of the game, the tools that made it, and the full-size pictures, textures and sounds (its own README) |

**Paths.** Scripts and notes were written for a folder called `/mnt/project-files`. Read it as this folder, or link it: `ln -s "$PWD/raw" /mnt/project-files`. Some tools also name a temporary folder at the top of the script; set it to a folder of yours.

**Files that are not repeated here** are listed in `ELSEWHERE.txt`: they are byte for byte in `game/`, or on the branch `archive`.

**The branch `archive`** holds the old versions of the game (19 to 28, 88 to 122), the live copies of 109 and 111, older output of the generators and the data of the street trial. Fetch it only when needed: `git fetch origin archive && git worktree add ../archive FETCH_HEAD`.

**One packed file:** `gamla/build/light.pkl.xz` is over GitHub's limit when open. `unxz -k raw/gamla/build/light.pkl.xz` before running Gamla's tools.

**Left out on purpose:** the owner's own phone screenshots and recordings, and five ambience recordings whose source is not known (AGENTS.md, section 12).
