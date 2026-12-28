#!/bin/bash
# bash apply.sh <game tree>   puts mind.js into a tree that already has shared/way.js. Stops before changing anything if a place it edits has changed.
set -e; H=$(cd "$(dirname "$0")" && pwd); cd "$1"
[ -f src/shared/way.js ] || { echo "src/shared/way.js is missing: apply the way patch first"; exit 1; }
[ -f src/shared/mind.js ] && { echo "already applied"; exit 1; }
patch -p1 --dry-run -F3 < "$H/mind.patch" && python3 "$H/frame.py" src dry || { echo "nothing was changed"; exit 1; }
patch -p1 -F3 --no-backup-if-mismatch < "$H/mind.patch"; python3 "$H/frame.py" src; cp "$H"/shared/mind*.js src/shared/; python3 "$H/addeng.py" src "$H/english-add.json"; echo done
