import json,urllib.request as u,sys,os,numpy as np
from PIL import Image,ImageDraw
from concurrent.futures import ThreadPoolExecutor
op=u.build_opener();op.addheaders=[('User-Agent','asset-fetch/1.0')]
def rd(f):
    b=open(f,'rb').read(); i=b.index(b'\n\n')+2; j=b.index(b'\n',i); q=b[i:j].split(); h,w=int(q[1]),int(q[3]); d=np.frombuffer(b,np.uint8,offset=j+1); o=np.zeros((h,w,4),np.uint8); p=0; d=d.tobytes()
    for y in range(h):
        p+=4
        for c in range(4):
            x=0; row=bytearray()
            while len(row)<w:
                n=d[p]; p+=1
                if n>128: row+=bytes([d[p]])*(n-128); p+=1
                else: row+=d[p:p+n]; p+=n
            o[y,:,c]=np.frombuffer(bytes(row),np.uint8)
    e=o[...,3:].astype(int); return np.where(e>0,o[...,:3]*np.exp2(e-136.),0)
if __name__=='__main__':
    N=sys.argv[1:]
    def g(n):
        f=f'sky/{n}_1k.hdr'
        try:
            if not os.path.exists(f): open(f,'wb').write(op.open(json.load(op.open('https://api.polyhaven.com/files/'+n))['hdri']['1k']['hdr']['url']).read())
            return n
        except Exception as e: print(n,e)
    L=[n for n in ThreadPoolExecutor(6).map(g,N) if n]; im=Image.new('RGB',(1536,270*((len(L)+2)//3))); d=ImageDraw.Draw(im)
    for i,n in enumerate(L):
        a=rd(f'sky/{n}_1k.hdr'); l=a.mean(-1); y,x=np.unravel_index(l.argmax(),l.shape); t=a[:512]/np.median(l[:256])*.45; t=(t/(1+t*.6)).clip(0,1)**(1/2.2); im.paste(Image.fromarray((t*255).astype('u1')).resize((512,256)),(i%3*512,i//3*270)); d.text((i%3*512+3,i//3*270+257),f'{n} el {90-y/512*180:.0f} x {x} max {l.max():.0f} med {np.median(l[:256]):.2f}',fill='white')
    im.save('skies.jpg')
