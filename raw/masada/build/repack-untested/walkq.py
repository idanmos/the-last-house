# smooths the walking grid's fine noise (3 cm at most) so that it packs: python3 walkq.py site.txt
import json,zlib,base64,numpy as np,sys
f=sys.argv[1]; t=open(f).read().split('\n'); G=json.loads(t[0]); w=G['walk']; n=w['n']; a0=a1=0; S=4; TOL=2
c=zlib.compressobj
for row in w['tiles']:
    for v in row:
        if v<=0: continue
        a0+=len(t[v]); b=np.frombuffer(zlib.decompress(base64.b64decode(t[v]),-15),'u1'); N=n*n; a=np.cumsum((b[:N].astype('u2')|(b[N:].astype('u2')<<8)).reshape(n,n),1,dtype='u2').astype('i2').astype('i4'); o=a.copy(); fin=np.abs(a)<32767
        for j in range(n): # runs of a row that a straight line fits become that line
            i=0; r=a[j]; q=o[j]
            while i<n:
                if not fin[j,i]: i+=1; continue
                lo,hi=-1e9,1e9; k=i+1; best=i; s=0
                while k<n and fin[j,k]:
                    lo=max(lo,(r[k]-q[i]-TOL)/(k-i)); hi=min(hi,(r[k]-q[i]+TOL)/(k-i))
                    if lo>hi: break
                    m=round((lo+hi)/2)
                    if lo<=m<=hi: best,s=k,m
                    k+=1
                if best>i: q[i:best+1]=q[i]+s*np.arange(best-i+1); 
                i=best+1
        assert (np.abs(o-a)[fin]<=TOL).all() and (o==a)[~fin].all()
        d=np.diff(o,axis=1,prepend=0).astype('<i2').reshape(-1); z=c(9,zlib.DEFLATED,-15); t[v]=base64.b64encode(z.compress(d.view('u1').reshape(-1,2).T.tobytes())+z.flush()).decode(); a1+=len(t[v])
print('walk',a0,a1); open(f,'w').write('\n'.join(t))
