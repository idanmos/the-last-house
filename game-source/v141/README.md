# Version 141, ready, not published (Dec 28, 01:00 UTC)
Base: idanmos/the-last-house at 3651c10 (version 140, live as 1798417201-6538).
1. `git apply v141-on-3651c10.patch`; copy `/mnt/project-files/city-sources/batch3/files/*` over `game/`.
2. Upload the 41 changed files of `game/town` and `game/baked` (listed in batch3/sha256.txt) to the asset store; put ids and hashes in `store.json`. The 43 files of `game/street` belong to the version.
3. `node make.mjs --artifact`, publish the changed files, compare hashes, commit and push, with AGENTS.md (already updated in the patch).
If main has moved on: `git apply --3way`, raise data-version, lang_en, sites.json (index.html, terrain.js, main.js) and caesarea.js versions.
Tested on an exact copy with all data: 10 of 10 game tests, chapter 3, money changers, hair nets. On the same work over 137: chapters 2, 4, 5, the Lydda story, pictures of Capernaum, Tiberias, Caesarea, Masada. Not on a real iPhone.
