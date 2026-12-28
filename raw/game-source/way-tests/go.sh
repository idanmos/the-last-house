#!/bin/bash
if [ "${2:0:1}" = "@" ]; then curl -s -m 170 localhost:$(($1+1000)) -d "{\"shot\":\"${2:1}\"}"; elif [ -f "$2" ]; then python3 -c "import json,sys;print(json.dumps({'js':open(sys.argv[1]).read()}))" "$2" | curl -s -m 580 localhost:$(($1+1000)) -d @-; else python3 -c "import json,sys;print(json.dumps({'js':sys.argv[1]}))" "$2" | curl -s -m 580 localhost:$(($1+1000)) -d @-; fi; echo
