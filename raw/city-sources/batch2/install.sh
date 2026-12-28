#!/bin/bash
# install.sh <game tree> : Mamre, Hebron's great ritual bath, Scythopolis' size, lighter trees round every site, stone floors no longer under earth. Made on v120. Stops if a place it edits has changed.
set -e
T=$(cd "$1" && pwd); D=$(cd "$(dirname "$0")" && pwd)
grep -q mt10_p0 $T/src/engine/sites/city-plan.js && { echo "already installed"; exit 0; }
(cd $T && patch -p1 --dry-run -s < $D/batch2.patch && patch -p1 -s --no-backup-if-mismatch < $D/batch2.patch)
python3 - $T/assets/land/sites.json <<'P'
import sys,re
f=sys.argv[1]; t=open(f).read(); i=t.index('{"id":"mamre"') if '{"id":"mamre"' in t else t.index('{"id": "mamre"'); j=t.index('}',i)+1
new='{"id": "mamre", "region": "hebron", "type": "monument", "houses": 0, "he": "אלוני ממרא", "en": "Mamre", "lat": 31.5567, "lon": 35.1053, "note66": "מתחם הרודיאני סביב האלה; יריד ומקום פולחן", "src": "Genesis 18; Josephus, War 4.533", "people": "herodian", "people_he": "בית הורדוס", "pos_src": "excavation", "x": -12311.5, "z": 24545.4, "y": 987, "file": "cities.js?v=8", "r": 60}'
t=t[:i]+new+t[j:]; t=re.sub(r'cities\.js\?v=\d+','cities.js?v=8',t); open(f,'w').write(t)
P
sed -i -E 's/json\?v=120/json?v=121/g' $T/src/engine/main.js $T/src/land/terrain.js $T/src/life/life.js   # the list of places has changed
cp $D/town/*.txt $T/assets/town/; echo installed
