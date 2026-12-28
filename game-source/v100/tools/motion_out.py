import sys;sys.path.insert(0,'.')
from motion import *
out={};raw=b''
def add(k,M,**e):
    global raw
    out[k]=dict(o=len(raw),n=len(M),**e);S=np.array([127.]*30+[100]*9+[80]*2+[400]*2);raw+=np.clip(np.round(M*S),-127,127).astype(np.int8).tobytes()
for k,f in (('w0','07_01'),('w1','35_01'),('w2','16_15'),('w3','39_02')): M,d,t,g=cycle('mocap/'+f+'.bvh');add(k,M,d=round(float(d),2))
M,d,t,g=runner('mocap/09_01.bvh');add('r0',M,d=round(float(d),2))
for k,f,s,w in (('t0','18_08',10,1),('t1','19_08',10,1),('i0','40_10',14,0),('i1','40_11',14,0)): M,b=loop('mocap/'+f+'.bvh',s,10,w);print(f,b,M[:,[4,13]].max(0));add(k,M,s=s)
js="  // Motion capture tables made by motion.py from the CMU library (mocap.cs.cmu.edu, free for any use): 43 bytes a frame.\n  const MOTION = "+json.dumps(out,separators=(',',':')).replace('"','')+";\n  const MO = Int8Array.from(atob('"+base64.b64encode(raw).decode()+"'), (c) => c.charCodeAt(0));\n"
open('motion.js.txt','w').write(js);print(len(js),out)
