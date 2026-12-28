import json,sys
p=sys.argv[1]+'/content/english.json';d=json.load(open(p,encoding='utf8'));d.update(json.load(open(sys.argv[2],encoding='utf8')))
open(p,'w',encoding='utf8').write(json.dumps(d,ensure_ascii=False,indent=1)+'\n')
