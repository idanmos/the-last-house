import json,os,csv,sys
sys.argv=['x'];exec(open('build_sites.py').read().split("S=[]\nfor f")[0])
import numpy as np
from shapely.geometry import shape,Point
S=json.load(open('sites.json'));A=np.load('dem100.npy');WT=np.load('water.npy')
used={s['pos'].split()[-1] for s in S if s['pos'].startswith('Pleiades')}
os.makedirs('site/data',exist_ok=True)
UN=json.load(open('units.geojson'));ug=[(shape(f['geometry']),f['properties']['unit']) for f in UN['features']]
for s in S:
    y,x=int((34-s['lat'])*1000),int((s['lon']-33.7)*1000);s['elev']=max(-395,int(round(float(A[y,x])))) if s['lon']>35.3 and 31<s['lat']<31.8 else int(round(float(A[y,x])));
    for k in('_pt','_s'): s.pop(k,None)
ok={'settlement','fort','station','temple-2','temple','sanctuary','fort-2','port','villa','bath','archaeological-site','tell','fortified-settlement','mine-2'}
no={'settlement-modern','cemetery','church','church-2','mosque','findspot'}
X=[]
for i,p in P.items():
    if i in used or p['prec']!='precise' or not set(p['types'])&ok or set(p['types'])&no or 'Untitled' in p['t']:continue
    pr=[(float(a),float(b)) for a,b in p['per'] if a and b and float(b)-float(a)<900]
    hit=[q for q in pr if q[0]<=66<=q[1]]
    if not hit: continue
    if any(abs(p['la']-s['lat'])<.006 and abs(p['lo']-s['lon'])<.007 for s in S):continue
    u=next((k for g,k in ug if g.contains(Point(p['lo'],p['la']))),'')
    X.append(dict(id=i,t=p['t'].replace('*',''),lat=round(p['la'],4),lon=round(p['lo'],4),unit=u,frm=int(max(q[0] for q in hit)),to=int(min(q[1] for q in hit))))
bad.clear();L=[]
for l in open('src/lost.txt'):
    a=l.rstrip().split('|');r,_=ev(a[0],a[1]);L.append(dict(he=a[0],src=r,note=a[2]))
print('bad',bad,'extra',len(X))
regs=[];
for l in open('src/units.txt'):
    a=l.strip().split('|')
    if len(a)>5: regs.append(dict(id=a[0],he=a[1],ruler=a[2],la=a[3],note=a[4],units=dict(p.split(':') for p in a[5].split(';'))))
lab=[]
for l in open('src/labels.txt'):
    k,c,t,p=l.strip().split('|');la,lo=map(float,p.split(','));lab.append(dict(k=k,c=c,t=t,lat=la,lon=lo))
def dump(n,L): open(f'site/data/{n}.json','w').write('[\n'+',\n'.join(json.dumps(x,ensure_ascii=False,separators=(',',':')) for x in L)+'\n]')
dump('sites',S);dump('extra',X);dump('lost',L);dump('regions-info',regs);dump('labels',lab)
for n in('units','regions','routes','rivers','water'): dump(n,json.load(open(n+'.geojson'))['features'])
rn={r['id']:r for r in regs}
with open('sites.csv','w',encoding='utf-8-sig',newline='') as f:
    w=csv.writer(f);w.writerow(['id','שם','שם קדום','קו רוחב','קו אורך','גובה מ׳','אזור','יחידה','שלטון','אוכלוסייה','סוג','חשיבות 1-4','ודאות מיקום','מקורות','הערה','מקור הקואורדינטה'])
    for s in S: r=rn[s['unit'][:2]];w.writerow([s['id'],s['he'],s['anc'],s['lat'],s['lon'],s['elev'],r['he'],r['units'][s['unit']],r['ruler'],s['people'],s['type'],s['tier'],s['cert'],' | '.join(s['src']),s['note'],s['pos']])
import collections;print(len(S),collections.Counter(s['cert'] for s in S),collections.Counter(s['unit'][:2] for s in S),collections.Counter(s['type'] for s in S))
print([ (s['id'],s['elev']) for s in S if s['id'] in('jerusalem','jericho','tiberias','hebron','masada','qumran','rujmbahr','mazin','callirhoe','besimoth','zoara','enboqeq')])
print([s['id'] for s in S if WT[int((34-s['lat'])*1000),int((s['lon']-33.7)*1000)]])
