set -e; python3 gen.py > gen.log; python3 bake.py; python3 raw.py; bash pack.sh; du -sh ../web/w; echo FULLDONE
