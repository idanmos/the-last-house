---
written: 2026-12-22
name: aaa-crowd-land
description: Crowd size, hamlets, roads, yards (v93-v94); read before people or land work
---
- Dec 22: the owner asked that the number of people, villages and so on be as faithful to the period as possible, to feel what it really was, and right after: "graphics, graphics, graphics". Both apply to every wave.
- Numbers chosen: Jerusalem about 60,000 (Levine; range Geva 20,000 to Broshi 80,000) on 1.8 sq km, one in seven out of doors by day; village court about 12 people, a quarter outside; about 800 villages in Judea (Raviv and Ben David 2021); one person in four out of doors is a child.
- v93 (1797922951-839e): country.js = seasonal grass, yard kits, hens, trails; buildVillage has yard floors and steps that can be walked (box colliders are taken from geo.userData.box at add() time, so null it BEFORE add).
- v94 (1797925483-3532):
  - throng.js: instanced crowd baked at run time from ThreeHuman into walk textures (4 bodies, 2 levels). window.__throng {agents, want, drawn, still, rigR2}. People within about 12 m become normal crowd walkers (n.thr) and go back later. Spawns beside existing crowd members, so places keep their own kinds. The Temple inner courts are closed to it.
  - land/hamlets.json: [id, lat, lon, houses, people 0 judean 1 idumean 2 samaritan, name]; 42 named from canaan66, 788 placed by density (positions are estimates). street.js landVillages() = sites + hamlets.
  - Roads: sites.json roads[].xyz are now least-cost paths on the DEM (tools/roads.py). window.__regions.onRoad(x,z,m). country.js draws them (multiply blend, very cheap), kerbs and steps on steep parts. Travellers walk them.
  - Beth Horon fight is on the road at 31.88554, 35.11082.
  - window.__noDepth: meshes with own vertex shaders to hide in depth passes.
- Backups and tools: raw/game-source/v93 and v94/tools (vil.sh village views, rd.sh road views, thr2.js crowd test).
- Phone-size frame time in software GL: village about +20% vs v89, busy street +6% vs v93. Phone memory test 496 MB against a 400 MB goal. No real iPhone measurement yet.
