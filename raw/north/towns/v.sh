#!/bin/bash
# v.sh port town name E N height yaw(0 north, 90 east) pitch [hour] : a picture from any place of a town -> /tmp/v_name.png
cd "$(dirname "$0")"; python3 - "$@" <<'P'
import sys,json,urllib.request
a=sys.argv[1:]; port=int(a[0])+1000; js="(async()=>{window.__town=window.__%s; if(!window.__town||!window.__town.ready) return 'no town'; %s; return await window.__view(%s)})()"%(a[1],open('helper.js').read(),','.join(a[3:] if len(a)>8 else a[3:]+['9.5']))
q=lambda d:urllib.request.urlopen(urllib.request.Request('http://localhost:%d'%port,json.dumps(d).encode()),timeout=170).read().decode()
print(q(dict(js=js)), q(dict(shot='/tmp/v_%s.png'%a[2])))
P
