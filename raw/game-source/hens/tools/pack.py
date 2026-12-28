# puts the birds, their data and voices into country.js: python3 pack.py country.in.js country.out.js
import sys,re,json,zlib,base64,os
s=open(sys.argv[1]).read();n=len(s)
a=s.index("  // hens: they peck, step and look up");b=s.index("scene.add(hens);\n",a)+len("scene.add(hens);\n");s=s[:a]+s[b:]
def rep(x,y):
    global s; assert s.count(x)==1,(s.count(x),x); s=s.replace(x,y)
rep("let kits = null, hens = null, henU = null;","let kits = null;")
rep("for (const k of kits) k.count = 0; hens.count = 0; const M","for (const k of kits) k.count = 0; if (window.__hens) window.__hens.yards(near); const M")
a=s.index("    if (e < 55 && c.i % 3 !== 1) for (let j = 0; j < 4 && hens.count");b=s.index("\n",a);line=s[a:b];s=s[:a].rstrip()+" }"+s[b:]
rep("for (const k of [...kits, hens]) k.instanceMatrix","for (const k of kits) k.instanceMatrix")
rep(" hens.visible = out && dayness > 0.08 && hens.count > 0; } if (!out) return;"," } if (window.__hens) window.__hens.frame(t, camera, player, out ? dayness : 0); if (!out) return;")
rep(" henU.uT.value = t % 1000;","");rep("hens: () => hens && hens.count, ","hens: () => window.__hens && window.__hens.drawn, ")
D={k:json.load(open(k+'.json')) for k in('hen','cock','chick')};D['voices']={k:base64.b64encode(open(k+'.mp3','rb').read()).decode() for k in('cock','cluck') if os.path.exists(k+'.mp3')}
z=zlib.compressobj(9,8,-15);d=json.dumps(D,separators=(',',':')).encode();d=base64.b64encode(z.compress(d)+z.flush()).decode()
h=open('hens.js').read().replace('//LIFE',open('life.js').read());open(sys.argv[2],'w').write(s.rstrip()+'\n\n'+h+"window.__HENS_DATA = '"+d+"';\n");print(n,len(d),len(h),len(s),list(D['voices']))
