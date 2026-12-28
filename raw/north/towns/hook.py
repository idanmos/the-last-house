# the chapter and the list of sites, for the two new towns; run on a game tree
import sys,re
R=sys.argv[1]
def ed(f,pairs):
    p=R+'/'+f; s=open(p).read()
    for a,b in pairs:
        if b in s: continue
        assert s.count(a)==1,(f,a[:70],s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)
ed('src/story/north.js',[
 ("S[site] = v; if (site === 'gamla') return; __siteRebuild(site); for (let i = 0; i < 80 && !__builtSites.has(site); i++) await new Promise((r) => setTimeout(r, 250)); }","S[site] = v; } // the towns look at it every frame and change by themselves"),
 ("if (SITE[st.site]) await state(st.site, SITE[st.site]);","if (st.town || SITE[st.site]) await state(st.site, st.town || SITE[st.site]);"),
 ("{ id: 'mist', site: 'yodfat',","{ id: 'mist', site: 'yodfat', town: 'breach',"),
])
ed('assets/land/sites.json',[('"yodfat.js?v=1"','"yodfat.js?v=2"'),('"magdala.js?v=1"','"magdala.js?v=2"')])
