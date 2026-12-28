# the small edits of engine/frame.js, for the file as it was before v118 and as it is since
import sys
p=sys.argv[1]+'/engine/frame.js';s=open(p,encoding='utf8').read();dry=len(sys.argv)>2
def put(*ways):
    global s
    for a,b in ways:
        if s.count(a)==1: s=s.replace(a,b);return
    sys.exit('frame.js has changed: '+ways[0][0])
put(('n._r2 > rigR2 && n.kind','n._r2 > rigR2 * (n.house?.sit != null ? 3 : 1) && n.kind'),('p2 > rigR2 * (n._full ? 1.25 : 1)','p2 > rigR2 * (n._full ? 1.25 : 1) * (n.house?.sit != null ? 3 : 1)')) # who sits is drawn whole from farther away
a='      if (n.courier) { clothHex'
put((a,'      if (n._av && !G && !isPriest) { clothHex = _stripe.setRGB(...n._av.t1).getHex(); mantleHex = _stripe.setRGB(...n._av.t2).getHex(); } // the same clothes as avenue.js gave him\n'+a))
if not dry: open(p,'w',encoding='utf8').write(s)
