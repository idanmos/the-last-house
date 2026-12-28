import json, os, sys, math, glob
OUT=sys.argv[1]; C=4
meta=json.load(open(f'{OUT}/meta.json')); ch={}
for f in glob.glob(f'{OUT}/tiles/*.txt'):
    k=os.path.basename(f)[:-4]; ix,iz=map(int,k.split('_'))
    ch.setdefault(f'{math.floor(ix/C)}_{math.floor(iz/C)}',{})[k]=open(f).read()
os.makedirs(f'{OUT}/chunks',exist_ok=True)
for k,v in ch.items(): json.dump(v,open(f'{OUT}/chunks/{k}.json','w'),separators=(',',':'))
meta['chunk']=dict(tiles_per_side=C,file='chunks/{cx}_{cz}.json',key='cx=floor(ix/4), cz=floor(iz/4); JSON object "ix_iz" -> tile base64')
json.dump(meta,open(f'{OUT}/meta.json','w'),indent=1); print(len(ch),'chunks')
