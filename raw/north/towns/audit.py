# audit.py port part parts out : travels to every place and lists trees that stand off the ground
import json,sys,math,urllib.request,time
port,part,parts,out=int(sys.argv[1])+1000,int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
S=json.load(open('t118/assets/land/sites.json')); S=S if isinstance(S,list) else S['sites']
C=[]
for s in sorted(S,key=lambda s:not s.get('file')):
    if all(math.hypot((s['lat']-c['lat'])*111,(s['lon']-c['lon'])*94.4)>2.2 for c in C): C.append(s)
def q(js,t=200):
    try: return urllib.request.urlopen(urllib.request.Request(f'http://localhost:{port}',json.dumps(dict(js=js)).encode()),timeout=t).read().decode()
    except Exception as e: return 'ERR '+str(e)
T=open('trees.js').read(); mine=C[part::parts]; f=open(out,'w'); print(len(C),len(mine),file=f,flush=True)
for s in mine:
    t=time.time(); q("(()=>{travelLand('m',%f,%f);return 1})()"%(s['lat'],s['lon'])); time.sleep(6)
    for _ in range(25):
        b=q("(window.__areaBusy||[]).map(f=>{try{return String(f(p.x,p.z)||'')}catch(e){return ''}}).filter(Boolean).join()")
        if b.strip() in('""',''): break
        time.sleep(3)
    time.sleep(3); print(s['id'],round(time.time()-t),b[:80].strip() if len(b)>4 else '',q(T).strip(),file=f,flush=True)
print('END',file=f,flush=True)
