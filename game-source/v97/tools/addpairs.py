import json,sys
a=[l.rstrip('\n') for l in open(sys.argv[1])];b=[l.rstrip('\n') for l in open(sys.argv[2])];print(len(a),len(b));assert len(a)==len(b)
x=json.load(open('extra.json'));
for h,e in zip(a,b): x[h]=e
if len(sys.argv)>3:
  for k,v in json.loads(sys.argv[3]).items(): x[k]=v
json.dump(x,open('extra.json','w'),ensure_ascii=False)
