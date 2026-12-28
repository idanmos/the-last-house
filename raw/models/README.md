# Free models and materials for The Last House (Dec 17, 2026)

Everything in this folder is **CC0 from Poly Haven** (public domain, commercial use OK, no attribution required).
Every item was checked visually for fit with Judea in 66 CE; modern-looking items were rejected.
Full per-file data (source, authors, triangles, bytes, real size) is in `manifest.json`.
Previews: `previews/models.png` (the picked models after optimisation), `previews/textures_all_candidates.png`.

## Biggest win first: PBR materials (textures/)
Our world materials are 256 px greyscale procedural layers with a bump map. These are 1024 px photo-scanned
PBR sets (colour + normal + AO/roughness/metal), tileable. Load as MeshStandardMaterial: map=diff (sRGB),
normalMap=nor, aoMap/roughnessMap/metalnessMap=arm. Keep vertex colours as a tint. ~0.5 MB per set.

| Set | Use in game |
|---|---|
| sandstone_blocks_08 | Herodian ashlar: Temple Mount walls, palaces, towers, Herodium |
| large_sandstone_blocks_01 | weathered ashlar, older Hasmonean walls, ruins |
| sandstone_blocks_05 | small dressed limestone: upper-city and Greek-city houses |
| old_stone_wall | field-stone rubble: village houses, terraces, courtyard walls |
| clay_plaster | mud plaster: village houses and roofs, Idumean houses |
| patterned_clay_plaster | smoothed plaster: interiors, mikvaot |
| marble_01 | large pale limestone paving slabs: stepped street, Temple courts, plazas |
| dry_ground_rocks | Judean hill-country terrain |
| rock_boulder_dry | exposed limestone bedrock and cliffs in the hills |
| cliff_side | Judean desert cliffs: Masada, Qumran, wadis |
| dirt_floor | reddish desert soil: Jericho plain |
| mud_cracked_dry_03 | Dead Sea shore flats |
| rocky_trail | roads and paths |
| brown_mud_dry | ploughed fields, threshing floors |
| coast_sand_01 | coast: Caesarea, Jaffa, Ashkelon |
| clay_roof_tiles | terracotta tiles, Greek/Roman cities only |
| raw_plank_wall | wood: doors, beams, shutters, stalls |
| rough_linen | linen weave (normal/roughness) for clothes and awnings, tint the colour |
| leather_white | leather: belts, sandals, Roman tents (tinted) |
| bark_brown_02 | bark for oaks and terebinths |

## Sky and lighting (hdri/)
Five 1k HDR skies from one clear-sky location (Qwantani), so the day cycle stays consistent:
morning, noon, late afternoon, sunset, night. Use with RGBELoader + PMREMGenerator for scene.environment
(real image-based lighting on all PBR materials) and as the sky background. ~1.1 MB each; load only the
current time of day.

## Models (props/, nature/)
GLB, textures embedded as WebP (iOS 14+), no Draco/Meshopt so the plain GLTFLoader works. Units are metres.

| File | Triangles | Use |
|---|---|---|
| props/food_pomegranate_01 | 1.5k | market produce |
| props/yellow_onion | 1k | market produce |
| props/wicker_basket_02 | 4k | woven lidded basket |
| props/wooden_bowl_01, _02 | 2.5k / 1.5k | bowls |
| props/carved_wooden_plate | 1k | platter |
| props/wooden_spoon | 0.6k | ladle |
| props/wooden_cutting_board | 0.8k | kneading board |
| props/wooden_bucket_01 | 2.5k | well bucket (Siloam, wells) |
| props/wooden_bucket_02 | 2.5k | tub (laundry, dyers) |
| props/wooden_stool_02 | 2.5k | bench/stool |
| props/wooden_table_02 | 0.2k | work table |
| props/stone_fire_pit | 2k | stone-ring hearth |
| props/marble_bust_01 | 6k | Roman bust, pagan cities only (never in Jewish areas) |
| nature/namaqualand_boulder_03, _05 | 6k / 5k | boulders for hills and desert |
| nature/namaqualand_boulders_01 | 4k | small boulders, terraces |
| nature/namaqualand_rocks_01, stones_01 | 4k / 3k | rock and stone scatter (instance them) |
| nature/dead_tree_trunk | 5k | fallen trunk |
| nature/dry_branches_medium_01 | 3k | dry branches, firewood |
| nature/shrub_04 | 4k | low shrub sprigs near paths |
| nature/street_rat | 2k | rat in alleys (static) |

## Rejected (and why)
- Poly Haven: glazed/white/floral ceramic vases, brass and metal pots, milk can, barrels (not used in Judea, jars were),
  modern tools (hatchet, claw hammer, axe, ladder, broom), turned and slatted stools, crates with iron handles,
  lion/bull/horse decor statues, mossy rock faces and orange-lichen boulders (wrong geology), jacaranda/quiver/pine trees
  (wrong flora), Searsia shrub (377k tris), 17th-century ships.
- Kenney and Quaternius: free (CC0) but stylised low-poly; clashes with the realistic look.
- Realistic WildMesh animals (sheep, goat, deer...) are NonCommercial demos, so not usable.
- No free realistic CC0 models exist for olive tree, date palm, horse, camel or period people; the good ones are CC-BY on Sketchfab (below).

## Next batch: CC-BY on Sketchfab (need a free Sketchfab account to download)
Allowed for commercial use with credit in the game. Download needs a Sketchfab API token.

| Element | Model | Tris | Link |
|---|---|---|---|
| Olive tree | "Old olive tree" by greg-l | 67k | https://sketchfab.com/3d-models/6328df8a0f214143a880a72b86db2ab4 |
| Olive tree (scan) | "Olive Tree Portugal" by CeDRI | 78k | https://sketchfab.com/3d-models/e0b57e421ac546c6b7e4cb563f524640 |
| Date palm | "Date Palm" by evolveduk | 10k | https://sketchfab.com/3d-models/11acf710e6c149daa8d6fb8cdc5d087f |
| Oak | "Oak tree" by greg-l | 7k | https://sketchfab.com/3d-models/3dc59560f2d24345bdbe65c44636453b |
| Cypress | "Cypress tree" by ElectroNick | 29k | https://sketchfab.com/3d-models/249d8cb553a8469e9d645713f8e96ed1 |
| Fig tree | "Fig tree" by alban | 54k | https://sketchfab.com/3d-models/858a939b35ca49db81e5fd824e245e25 |
| Donkey (animated) | "Realistic Animated Donkey" by WildMesh_3D | 19k | https://sketchfab.com/3d-models/2b4086035df94d9e88fd0f18d34b3872 |
| Camel (animated) | "Camel" by E.A.Cornell | 26k | https://sketchfab.com/3d-models/99af7daa5baf450ea7b809937937e6d5 |
| Pigeon/dove (animated) | "Pigeon" by kenchoo | 7k | https://sketchfab.com/3d-models/ddd5ef4a94eb4159937a9de25c45697c |
| Roman oil lamp | "Roman Oil Lamp" by OpusPoly | 10k | https://sketchfab.com/3d-models/45636e55ecc842bd8b107ad7b284d428 |
| Oil lamp (museum, CC0) | "2023.104 Oil Lamp" Cleveland Museum of Art | 120k | https://sketchfab.com/3d-models/1946d782b9d949848f75b6b69efcedf7 |
| Roman jar (museum scan) | "Restored Roman Globular Jar" Spelthorne Museum | 194k | https://sketchfab.com/3d-models/fcef01f0944a488a8d72286029e3307a |
| Roman soldier armour | "Roman officer - body armour" by Andywoodhead | 37k | https://sketchfab.com/3d-models/f643a3129a9f4b15b9e5abe220020af7 |

Museum scans would need decimation to ~5k tris for mobile.
