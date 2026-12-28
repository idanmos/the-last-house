# Villages of the period: first the known names (canaan66), then unnamed hamlets and farmsteads so the count matches the research.
# Raviv and Ben David 2021 (JRA 34): some 800 villages in Early Roman Judea by Josephus' ratio; size classes after Safrai.
import re,csv,json,math,random,numpy as np
src=open('roads.py').read().split("d=json.load(open(sys.argv[1]))")[0].replace("sys.argv[3]","'gnew/land'");exec(src)
d=json.load(open('sites_new.json'));random.seed(66)
Q=np.array([[s['lon'],s['lat'],1] for s in d['sites'] if 'x' in s]);A=np.linalg.lstsq(Q,np.array([s['x'] for s in d['sites'] if 'x' in s]),rcond=None)[0];B=np.linalg.lstsq(Q,np.array([s['z'] for s in d['sites'] if 'x' in s]),rcond=None)[0]
xy=lambda la,lo:(A[0]*lo+A[1]*la+A[2],B[0]*lo+B[1]*la+B[2]); M=np.array([A[:2],B[:2]]);inv=np.linalg.inv(M)
def geo(x,z): lo,la=inv@np.array([x-A[2],z-B[2]]);return la,lo
def el(x,z):
    r,c=int(round((z-Z0)/ST)),int(round((x-X0)/ST));return r,c
def slope(x,z):
    r,c=el(x,z);w=D[r-2:r+3,c-2:c+3];return float(np.nanmax(w)-np.nanmin(w))/85 if w.shape==(5,5) and np.isfinite(w).all() else 9
def spur(x,z):
    r,c=el(x,z);w=D[r-10:r+11,c-10:c+11];return float(D[r,c]-np.nanmean(w)) if w.shape==(21,21) and np.isfinite(w).all() else -99
old=[(s['x'],s['z'],s.get('houses',0)) for s in d['sites'] if 'x' in s];out=[]
HE=re.compile(r'\(.*?\)'); have={s['he'] for s in d['sites']}
for r in csv.DictReader(open('/mnt/project-files/canaan66/data/sites.csv',encoding='utf-8-sig')):
    la,lo=float(r['קו רוחב']),float(r['קו אורך']);
    if not(31.27<la<32.38 and 34.87<lo<35.56) or r['סוג'] not in('village','town') or r['id'] in('phasaelis','koreae','modiin','hadid','bh_upper','ethri','ziph'):continue
    x,z=map(float,xy(la,lo))
    if min(math.hypot(x-a,z-b) for a,b,_ in old)<1100 or not math.isfinite(slope(x,z)):continue
    best=min(((slope(x+dx,z+dz)+math.hypot(dx,dz)/3000,x+dx,z+dz) for dx in range(-240,241,60) for dz in range(-240,241,60)));_,x,z=best;la,lo=geo(x,z)
    n=60 if r['סוג']=='town' else 45 if r['חשיבות 1-4']=='3' else 30
    out.append([r['id'],round(la,5),round(lo,5),n,{'J':0,'I':1,'S':2}[r['אוכלוסייה']],HE.sub('',r['שם']).strip()]);old.append((x,z,n))
named=len(out);roads=[(p[0],p[2]) for r in d['roads'] for p in r['xyz'][::4]];RP=np.array(roads);area=0;cnt={}
cell=2000 # try to place by local density, square by square
for iz in range(int(np.floor(Z0/cell)),int((Z0+H*ST)/cell)+1):
    for ix in range(int(np.floor(X0/cell)),int((X0+W*ST)/cell)+1):
        cx,cz=(ix+.5)*cell,(iz+.5)*cell;r,c=el(cx,cz)
        if not(12<r<H-12 and 12<c<W-12) or not np.isfinite(D[r,c]):continue
        h0=float(D[r,c]);la,lo=geo(cx,cz)
        dens=.02 if h0<0 or cx>9000 else .05 if cx>5500 else .17 if h0>350 else .15 if h0>60 else .1  # per sq km: valley and desert, desert edge, hills, Shephelah, plain
        if la<31.45: dens*=.4
        area+=4;k=dens*4;k=int(k)+(random.random()<k%1)
        for _ in range(k):
            best=None
            for t in range(40):
                x,z=cx+random.uniform(-1000,1000),cz+random.uniform(-1000,1000);r,c=el(x,z)
                if not(12<r<H-12 and 12<c<W-12) or not np.isfinite(D[r,c]) or math.hypot(x,z)<2300:continue
                if any(abs(x-a)<900 and abs(z-b)<900 and math.hypot(x-a,z-b)<600+18*math.sqrt(n) for a,b,n in old):continue
                s=slope(x,z);dr=float(np.min(np.hypot(RP[:,0]-x,RP[:,1]-z)))
                if s>.24 or dr<90:continue
                q=spur(x,z)/12-abs(s-.09)*9-min(dr,3000)/4000+random.random()*.4
                if best is None or q>best[0]:best=(q,x,z)
            if not best:continue
            _,x,z=best;la,lo=geo(x,z);u=random.random();n=random.randint(2,4) if u<.22 else random.randint(8,24) if u<.58 else random.randint(28,58) if u<.9 else random.randint(66,95)
            who=2 if 32.03<la<32.36 and cx<6000 and h0>150 else 1 if la<31.585 and cx<6000 else 0
            out.append(['h%d'%(len(out)-named),round(la,5),round(lo,5),n,who]);old.append((x,z,n))
json.dump(out,open('gnew/land/hamlets.json','w'),ensure_ascii=False,separators=(',',':'))
import collections
print('named',named,'unnamed',len(out)-named,'km2',area,'people about',sum(o[3] for o in out)*5,collections.Counter(o[4] for o in out));print([o[5] for o in out[:named]])
