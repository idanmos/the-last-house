#!/bin/bash
# go.sh port 'js expression' | go.sh port @file.png
if [ "${2:0:1}" = "@" ]; then curl -s -m 90 localhost:$(($1+1000)) -d "{\"shot\":\"${2:1}\"}"; else python3 -c "import json,sys;print(json.dumps({'js':sys.argv[1]}))" "$2" | curl -s -m 90 localhost:$(($1+1000)) -d @-; fi; echo
