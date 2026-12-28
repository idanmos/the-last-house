# mind.js: every person and animal decides for itself
Made against the shared tree of Dec 24 16:27 UTC (v119, with way.js and ground.js): `bash apply.sh <game tree>`. It checks first and changes nothing if a place it edits has changed. No new published file (all is inside street.js).

| file | what it holds |
|---|---|
| shared/mind.js | `window.__mind`: the hour, the places (wells, doors, shade), choosing, going in and out by doors, alarms. It never moves a body; way.js does |
| shared/mind-people.js | `M.kinds` (one line per sort of person: how much he cares for each thing), `M.wishes` (one entry per wish), `M.react` (horse, blade, horn, soldiers) |
| shared/mind-beasts.js | sheep, goats, the dog of the flock, strays, donkeys |

New sort of person: a line in `M.kinds`, and `n.mindKind='name'`. New wish: an entry in `M.wishes`. New place: `__mind.place('well', x, z)`. Something happened: `__mind.alarm(x, z, metres, 'blade')`.
Tests: `__mind.log=[]` records decisions. solar.alt changes only in a drawn frame, so draw one after chooseTime() when testing night.
