# the small hooks of caravan.js in the game's own files: python3 hook.py folder
import sys,re
d=sys.argv[1]+'/';V='104'
def edit(f,pairs):
    s=open(d+f).read()
    for a,b in pairs:
        if b in s: continue
        assert s.count(a)==1,(f,a[:60],s.count(a)); s=s.replace(a,b)
    open(d+f,'w').write(s)
s=open(d+'street.js').read()
i=s.find(" const malchu=townsfolk.caravaner;if(malchu){const c=addBeast");j=s.find(" for(const n of crowd){\n  if(!n.nabatean&&!n.beggar",i)
if i>0: assert 0<j-i<1400; s=s[:i]+" // the camels and their caravans live in caravan.js\n"+s[j:]; open(d+'street.js','w').write(s)
edit('street.js',[("  if(n.talk>0&&d>5)n.talk=0;\n","  if(n.talk>0&&d>5)n.talk=0;\n  if(n.cv){n.cv(bearing,d,stepDt,t);continue} // the people of the caravans walk with their camels (caravan.js)\n"),
 ("  if(place!==undefined){chooseTime(600);visit(place)}\n","  if(place!==undefined){chooseTime(600);visit(place)}\n  else if(at==='caravan'){chooseTime(600);visit(12);window.__toCaravan=true;if(window.__caravan?.on)__caravan.go()} // caravan.js takes the player to the camels\n")])
s=open(d+'street.js').read().replace("window.__toCaravan=true} //","window.__toCaravan=true;if(window.__caravan?.on)__caravan.go()} //");open(d+'street.js','w').write(s)
edit('street.js',[("const at=(launchOptions.get('at')||(/^#at=/.test(location.hash)?location.hash.slice(4):'')).toLowerCase();","const at=__at();")])
edit('play.js',[("if (/[?#&](at=|battle=|notitle)/.test(location.search + location.hash)) { const go","if (__at() || /[?#&](battle=|notitle)/.test(location.search + location.hash)) { const go"),("!/[?#&](at|battle)=/.test(location.search + location.hash)","!__at() && !/[?#&]battle=/.test(location.search + location.hash)")])
edit('ui2.js',[("/[?#&]at=|notitle/.test(location.search + location.hash)","__at() || /notitle/.test(location.search + location.hash)")])
h=open(d+'index.html').read()
if '__at=' not in h:
    a='<meta charset="utf-8">';assert h.count(a)==1
    h=h.replace(a,a+"""<script>// where the link opens the game: #caravan, #market, #huldah, #pools, or #at-<id of a place in land/sites.json>. claude.ai passes on only a plain #name
window.__at=()=>{const h=location.hash.slice(1);return(new URLSearchParams(location.search).get('at')||(/^at[-=]/.test(h)?h.slice(3):/^(caravan|market|huldah|pools)$/.test(h)?h:'')).toLowerCase()}</script>""")
    h=h.replace("/at=caravan/.test(location.href)?0","__at()==='caravan'?0");h=re.sub(r'(play|ui2)\.js\?v=\d+',r'\1.js?v='+V,h);open(d+'index.html','w').write(h)
h=open(d+'index.html').read()
if 'caravan.js' not in h:
    tag="<script>// the caravans come after the city, so that they do not hold up the start\naddEventListener('load',()=>setTimeout(()=>{const s=document.createElement('script');s.src='caravan.js?v="+V+"';document.body.append(s)},__at()==='caravan'?0:6000))</script>\n"
    m=list(re.finditer(r'<script src="access\.js[^\n]*\n',h));assert len(m)==1;h=h[:m[0].end()]+tag+h[m[0].end():]
    h=re.sub(r'street\.js\?v=\d+','street.js?v='+V,h);open(d+'index.html','w').write(h)
print('hooked')
