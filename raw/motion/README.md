# The recordings behind the movements of a fight

Six takes of the motion capture library of Carnegie Mellon University (mocap.cs.cmu.edu), in BVH form converted by Bruce Hahne, as kept at github.com/una-dinosauria/cmu-mocap. The library may be copied, changed and passed on without permission; it asks for this credit: the data was obtained from mocap.cs.cmu.edu, the database was created with funding from NSF EIA-0196217.

`python3 tools/motion/fight.py raw/motion > src/people/bouts.js` makes the game's table from them again, byte for byte (needs numpy). `sheet.py`, `peaks.py` and `tr.py` beside it draw a take, find its blows and print its joints; run them from the top of the repository.

Not here: `motion.py`, which made the walking, running, standing and talking (`MOTION` in `src/people/human.js`) before this repository existed. It was not found in any folder. The table itself is in the source.
