import re
j=open('w0/judean.css').read().split('\n')
out=[l for l in j if not re.match(r'(@media \(max-width:900px\)\{)?#jTabs|#jCard|html #panel #jCard',l)]
print(len(j)-len(out),'lines dropped');open('w/judean.css','w').write('\n'.join(out))
s=open('w0/ui2.css').read()
def cut(a,b,new):
    global s
    i=s.index(a);k=s.index(b,i);s=s[:i]+new+s[k:]
cut("#load:before{","@keyframes jKen","""/* the painting and its shade are the same in loading, in the menu and in the reveal, so one turns into the next in place */
:root{--paint:linear-gradient(0deg,rgba(13,10,7,.95) 0%,rgba(13,10,7,.6) 17%,rgba(13,10,7,0) 43%),linear-gradient(180deg,rgba(13,10,7,.53) 0%,rgba(13,10,7,0) 45%),url(ui/bg_title.webp?v=106) 40% 28%/cover}
#load:before,#jPause.title:before{content:'';position:absolute;inset:0;z-index:-1;background:var(--paint)!important}
""")
cut("@keyframes jKen","#load svg,","")
cut("#load .splashTitle{","#load .era i{","""#load .splashTitle,#jPause.title #jLogo{position:absolute!important;top:max(env(safe-area-inset-top),6.5vh)!important;right:max(env(safe-area-inset-right),5vw)!important;left:auto!important;width:auto!important;margin:0!important;padding:0!important;display:block!important;text-align:center;background:none!important;text-shadow:0 2px 10px rgba(0,0,0,.6)!important}
#load strong,#jPause.title #jLogo b{display:block;font:900 clamp(44px,min(7.2vw,16vh),112px)/1 var(--fr)!important;color:#fff3cf!important;text-shadow:0 2px 0 #3a2a12,0 3px 22px rgba(0,0,0,.75)!important;white-space:nowrap}
#jPause.title #jLogo img{display:none}
#load .era,#jPause.title #jLogo span{font:700 clamp(14px,1.55vw,23px)/1.2 var(--fr)!important;letter-spacing:.16em;color:#F3E3BE!important;text-shadow:0 1px 4px #000!important}
#load .era{position:fixed;display:block;top:calc(max(env(safe-area-inset-top),6.5vh) + clamp(44px,min(7.2vw,16vh),112px) + 1.8vh);right:max(env(safe-area-inset-right),5vw);width:calc(clamp(44px,min(7.2vw,16vh),112px)*4.62);margin:0;text-align:center}
#jPause.title #jLogo span{display:block;margin-top:1.8vh}
#load .splashStatus{position:absolute!important;left:0;right:0;bottom:max(env(safe-area-inset-bottom),5vh)!important;margin:0 auto!important;padding:0!important;width:min(62vw,560px)!important}
""")
cut("@media (orientation:portrait){#load{","/* ---------- Title screen","""@media (orientation:portrait){
 :root{--paint:linear-gradient(0deg,rgba(13,10,7,.96) 0%,rgba(13,10,7,.72) 28%,rgba(13,10,7,0) 52%),linear-gradient(180deg,rgba(13,10,7,.6) 0%,rgba(13,10,7,0) 38%),url(ui/bg_title.webp?v=106) 37% 50%/cover}
 #load .splashTitle,#jPause.title #jLogo,#load .era{right:0!important;left:0!important}#load .era{width:auto}
 #load .splashStatus{width:76vw!important}
 #load strong,#jPause.title #jLogo b{font-size:clamp(44px,17vw,96px)!important}#load .era{top:calc(max(env(safe-area-inset-top),6.5vh) + clamp(44px,17vw,96px) + 1.8vh)}
}

""")
s=s.replace("""#load{background:#0b0907!important;overflow:hidden;align-items:flex-start!important;justify-content:space-between!important;padding:0 6vw!important;box-sizing:border-box}""","#load{background:#0b0907!important;overflow:hidden}")
cut("/* ---------- Title screen","/* ---------- Panels: one","""/* ---------- Title screen: the painting, the name in the sky and one row of choices ---------- */
#jPause.title{backdrop-filter:none;-webkit-backdrop-filter:none;background:#0b0907;isolation:isolate}
#jPause.title #jPauseHint{display:none}
#jPause.title .panel{position:absolute;left:0!important;right:0!important;top:auto!important;bottom:max(env(safe-area-inset-bottom),4.4vh);width:auto!important;height:auto!important;padding:0 max(env(safe-area-inset-right),16px) 0 max(env(safe-area-inset-left),16px);background:none;display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:6px clamp(4px,1.4vw,22px);animation:jFade .8s ease-out both}
#jPause.title .panel button{position:static;width:auto;min-height:44px;padding:0 clamp(8px,.9vw,14px);font:700 clamp(16px,1.55vw,23px) var(--fr);color:#F3E3BE;text-shadow:0 2px 6px #000}
#jPause.title .panel button.first{min-width:clamp(150px,14vw,214px);min-height:clamp(46px,7.4vh,58px);padding:0 22px;font:900 clamp(18px,1.7vw,25px)/1.05 var(--fr);color:#3a2a14;text-shadow:none;background:url(ui/btn_gold_b.webp) center/100% 100% no-repeat}
#jPause.title .panel button.first small{font:500 12px/1.2 Heebo;color:#4a3414;max-width:240px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#jPause.title .panel button.first small:empty{display:none}
#jPause.title .panel button:not(.first):hover{color:#fff}
#jPause.title .panel button.first:focus-visible{outline:0;filter:brightness(1.1)}
#jPause .panel button:not(.first):focus-visible{outline:2px solid var(--goldt);outline-offset:2px}
html #jPause.title #jLang{right:auto;left:max(env(safe-area-inset-left),16px);background:none;border:0;font:700 clamp(15px,1.3vw,19px) var(--fr);text-shadow:0 1px 4px #000,0 0 10px #000}
@media (orientation:portrait){#jPause.title .panel button.first{flex:0 0 74vw;min-height:56px;margin-bottom:6px}#jPause.title .panel{bottom:max(env(safe-area-inset-bottom),6vh)}#jPause.title .panel button{font-size:19px;padding:0 14px}}
@keyframes jFade{from{opacity:0}to{opacity:1}}

""")
close=open('close.txt').read()
cut("html #panel #jTabs{margin","html #panel section:not(#chart)","""/* The tabs: words over a soft dark ground, the same on every page. --tabs is their height. */
:root{--tabs:clamp(46px,9vh,64px)}
html #panel #jTabs{position:sticky;top:0;z-index:12;flex:none;height:calc(var(--tabs) + env(safe-area-inset-top));margin:0 0 14px;padding-top:env(safe-area-inset-top);box-sizing:border-box;display:flex;justify-content:center;align-items:center;gap:clamp(4px,1.6vw,26px);direction:rtl;background:linear-gradient(180deg,rgba(13,10,7,.96) 0%,rgba(13,10,7,.85) 60%,rgba(13,10,7,0) 100%);pointer-events:none}
html #panel #jTabs button{pointer-events:auto;position:relative;min-height:44px;padding:0 clamp(10px,1vw,16px);font:700 clamp(17px,1.65vw,24px) var(--fr);color:#d9c8a4;background:none;border:0;cursor:pointer;text-shadow:0 1px 4px #000;white-space:nowrap}
html #panel #jTabs button:hover,html #panel #jTabs button.on{color:#fff3cf}
html #panel #jTabs button.on:after{content:'';position:absolute;left:14%;right:14%;bottom:3px;height:3px;background:var(--goldt)}
html #panel #jTabs .close{position:absolute;left:max(env(safe-area-inset-left),clamp(8px,1.8vw,28px));top:calc(env(safe-area-inset-top) + var(--tabs)/2);width:46px;height:46px;margin-top:-23px;padding:0;background:url(data:image/webp;base64,"""+close+""") center/38px no-repeat}
html #panel #jTabs button:focus{outline:0}html #panel #jTabs button:focus-visible{outline:2px solid var(--gold)}
""")
cut("/* ---------- Map: the sheet is the map","/* ---------- Codex, clock","""/* ---------- Map: edge to edge, with the tabs, the tools and the chosen place written on it ---------- */
html #panel.chart{overflow:hidden!important}
html #panel.chart #inner{height:100%;padding:0!important}
html #panel.chart #jTabs{position:absolute;left:0;right:0;margin:0;background:none}
html #panel.chart #chart,html #panel.chart #mapWrap,html #panel.chart #mapFrame{position:absolute!important;inset:0!important;width:auto!important;height:auto!important;max-height:none!important;align-self:stretch!important;aspect-ratio:auto!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;overflow:hidden;background:#d9c7a0}
html #panel.chart #chart{display:block!important}
html #panel.chart #cityMap,html #panel.chart #regions,html #panel.chart #pins,html #panel.chart #ridgeSheet{display:none!important}
html #panel.chart #jMapTools{position:absolute;z-index:7;left:max(env(safe-area-inset-left),clamp(10px,2.9vw,44px));top:calc(env(safe-area-inset-top) + var(--tabs) + 2.6vh);margin:0;display:grid;gap:clamp(2px,1.5vh,12px)}
html #panel.chart #mapFrame:after{content:none}
html #panel.chart #jMapTools button{display:block;min-width:52px;white-space:nowrap;color:#F3E3BE;font:700 13px/1.2 Heebo;text-align:center;text-shadow:0 1px 3px #000,0 0 6px #000;padding:0}
html #panel.chart #jMapTools img{width:clamp(38px,7.4vh,54px);margin:0 auto 1px;filter:drop-shadow(0 3px 6px rgba(0,0,0,.6))}
#jWorld{position:absolute;inset:0;z-index:5;direction:ltr;background:#d9c7a0;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none}
#jWorld[hidden]{display:none}
#jWorld canvas{position:absolute;inset:0;width:100%;height:100%;cursor:grab;touch-action:none}
#jWorld canvas:active{cursor:grabbing}
#jWorld .labels{position:absolute;inset:0;pointer-events:none}
#jWorld .shade{position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,rgba(13,10,7,.96) 0,rgba(13,10,7,.8) calc(var(--tabs)*.8 + env(safe-area-inset-top)),rgba(13,10,7,0) calc(var(--tabs)*1.9 + env(safe-area-inset-top))),linear-gradient(0deg,rgba(13,10,7,.96) 0,rgba(13,10,7,.7) 13vh,rgba(13,10,7,0) 29vh),radial-gradient(ellipse at 50% 45%,rgba(13,10,7,0) 58%,rgba(13,10,7,.6))}
#jWorld .rb{position:absolute;left:0;top:0;pointer-events:auto;box-sizing:border-box;padding:4px 8px;border:0;background:none;display:flex;flex-direction:column;align-items:center;font:700 16px/1.05 var(--fr);color:var(--ink);white-space:nowrap;cursor:pointer;direction:rtl}
#jWorld .rb small{font:500 .68em/1.1 Heebo;color:var(--ink2)}
#jWorld .rb.city{padding:.5em .9em}
#jWorld .rb.city.on{color:#1d4a7c}
/* on the land: the name over a dot */
#jWorld .rb.land{padding:6px 8px 0;text-shadow:0 0 3px #f3e6c8,0 0 5px #f3e6c8,0 0 8px #f3e6c8}
#jWorld .rb.land:after{content:'';width:9px;height:9px;margin-top:2px;box-sizing:border-box;border-radius:50%;background:#8E2F2A;border:1.5px solid #fff3d6;box-shadow:0 1px 2px rgba(0,0,0,.5)}
#jWorld .rb.r1{font-size:14.5px}#jWorld .rb.r0,#jWorld .rb.small{font-size:13px}
#jWorld .rb.r0:after,#jWorld .rb.small:after{width:7px;height:7px}
#jWorld .rb.land.capital{font-size:clamp(23px,2.4vw,36px);font-weight:900;color:#7a2722}
#jWorld .rb.capital:after{content:none}
#jWorld .rb.land.on{color:#1d4a7c}#jWorld .rb.land.on:after{background:#264B73}
#jWorld .rb:hover{color:#6d1f18}
#jWorld .rb:focus-visible{outline:2px solid #264B73}
#jWorld .jHere,#jWorld .jAim{position:absolute;left:0;top:0;pointer-events:none}
#jWorld .jHere[hidden],#jWorld .jAim[hidden]{display:none}
#jWorld .jHere i{position:absolute;left:-11px;top:-11px;width:22px;height:22px;box-sizing:border-box;border-radius:50%;background:#264B73;border:4px solid #fff3d6;box-shadow:0 0 0 2px #264B73,0 2px 6px rgba(0,0,0,.5)}
#jWorld .jHere i:after{content:'';position:absolute;inset:-13px;border-radius:50%;border:2px solid rgba(38,75,115,.75);animation:jPulse 1.6s ease-out infinite}
@keyframes jPulse{from{transform:scale(.5);opacity:1}to{transform:scale(1.4);opacity:0}}
#jWorld .jHere b{position:absolute;left:0;top:17px;transform:translateX(-50%);white-space:nowrap;font:700 13.5px/1.35 Heebo;color:#F3E3BE;background:#8E2F2A;padding:1px 8px}
#jWorld .jHere.up b{top:-38px}
#jWorld .jAim i{position:absolute;left:-8px;top:-8px;width:16px;height:16px;box-sizing:border-box;background:#8E2F2A;border:2px solid #fff3d6;transform:rotate(45deg);box-shadow:0 1px 4px rgba(0,0,0,.6)}
#jWorld .jAim b{position:absolute;left:0;bottom:13px;transform:translateX(-50%);white-space:nowrap;font:900 17px/1.1 var(--fr);color:#5b1d19;text-shadow:0 0 3px #f3e6c8,0 0 5px #f3e6c8,0 0 8px #f3e6c8}
/* the chosen place */
#jCard{position:absolute;z-index:7;left:0;right:0;bottom:0;display:flex;align-items:flex-end;gap:12px;direction:rtl;pointer-events:none;
 padding:0 max(env(safe-area-inset-right),clamp(14px,2.9vw,44px)) max(env(safe-area-inset-bottom),clamp(12px,3.4vh,26px)) max(env(safe-area-inset-left),clamp(14px,2.9vw,44px))}
#jCard .txt{flex:0 1 600px;min-width:0;margin-left:auto;text-align:right}
#jCard b{display:block;font:700 clamp(24px,2.8vw,42px)/1.05 var(--fr);color:var(--goldt);text-shadow:0 2px 6px #000}
#jCard small{display:block;font:500 13.5px/1.4 Heebo;color:#d9c8a4}#jCard small:empty,#jCard p:empty{display:none}
html #panel #jCard p{margin:2px 0 0!important;max-height:2.7em;overflow-y:auto;overscroll-behavior:contain;pointer-events:auto;font:400 clamp(15px,1.25vw,18px)/1.35 David,serif!important;color:#f0e2c2!important;scrollbar-width:none}
#jCard button{pointer-events:auto;flex:none;min-width:clamp(118px,11.2vw,170px);height:clamp(44px,6.7vh,50px);padding:0 14px;border:0;cursor:pointer;font:700 clamp(16px,1.25vw,19px) var(--fr)}
#jCard button[hidden]{display:none}
#jCard .route{color:#F3E3BE;background:url(ui/btn_blue_b.webp) center/100% 100% no-repeat}
#jCard .go{color:#3a2a14;background:url(ui/btn_gold_b.webp) center/100% 100% no-repeat}
#jCard button:hover{filter:brightness(1.1)}#jCard button:focus-visible{outline:2px solid var(--goldt);outline-offset:2px}
/* the list of places */
html #panel.chart #destinations{position:absolute!important;z-index:9;top:calc(env(safe-area-inset-top) + var(--tabs));right:max(env(safe-area-inset-right),12px);bottom:max(env(safe-area-inset-bottom),12px);width:min(330px,82vw);max-height:none!important;overflow:auto;overscroll-behavior:contain;margin:0!important;border:30px solid transparent!important;border-radius:0!important;border-image:url(ui/frame_stone.webp) 150 / 30px stretch!important;background:rgba(24,20,17,.97) padding-box!important;display:block!important;padding:0 2px!important;box-sizing:border-box}
html #panel.chart #destinations[hidden]{display:none!important}
html #panel.chart #destinations>p,html #panel.chart #places{display:none!important}
html #panel.chart #mapSearch{position:sticky;top:0;z-index:1;width:100%;min-height:44px;box-sizing:border-box;background:#15120f!important;color:#F3E3BE!important;border:1px solid var(--bronze)!important;border-radius:0!important;font:500 16px Heebo!important;padding:7px 10px!important}
#jPlaces h3{margin:14px 0 2px;font-size:15px;color:var(--goldt)!important}
#jPlaces button{display:block;width:100%;min-height:44px;padding:0 8px;text-align:right;font:700 17px var(--fr);color:#EBD9B0;background:none;border:0;border-bottom:1px solid rgba(155,127,84,.3);cursor:pointer}
#jPlaces button:hover,#jPlaces button:focus-visible{background:linear-gradient(270deg,#264B73,rgba(38,75,115,.15));color:#fff3cf;outline:0}
#jPlaces [hidden]{display:none}
@media (orientation:portrait){
 #jCard{flex-wrap:wrap}#jCard .txt{flex:1 0 100%;margin:0 0 4px}#jCard button{flex:1 1 0}
 #jWorld .shade{background:linear-gradient(180deg,rgba(13,10,7,.96) 0,rgba(13,10,7,.8) calc(var(--tabs)*.8 + env(safe-area-inset-top)),rgba(13,10,7,0) calc(var(--tabs)*1.9 + env(safe-area-inset-top))),linear-gradient(0deg,rgba(13,10,7,.96) 0,rgba(13,10,7,.8) 150px,rgba(13,10,7,0) 270px)}
}

""")
for l in ["html #panel.chart #chart:not([hidden]){display:flex!important;flex-direction:column!important}\n"]:
    assert l in s; s=s.replace(l,'')
s=re.sub(r"html #panel\.chart #mapWrap\{position:relative!important[^\n]*\n","",s);s=re.sub(r"html #panel\.chart #mapFrame\{width:auto!important;height:auto![^\n]*\n","",s)
a="background:linear-gradient(270deg,rgba(9,7,5,.94) 0%,rgba(9,7,5,.62) 34%,rgba(9,7,5,.08) 66%),url(ui/bg_title.webp?v=106) 30% center/cover;transition"
assert a in s; s=s.replace(a,"background:var(--paint);transition")
open('w/ui2.css','w').write(s)
c=open('w/access.css').read() if not __import__('os').path.exists('w0/access.css') else open('w0/access.css').read()
open('w0/access.css','w').write(c)
for l in ["""html[lang=en] #jPause.title #jPauseHint:before{content:'Press "Continue" to enter the city · '}\n""","""html[lang=en] #jWorld .rb.here:after{content:"You are here"}\n""","html[lang=en] #jMapTools{gap:8px}"]:
    assert l in c,l; c=c.replace(l,'')
c=c.replace("html[lang=en] #jTabs button{direction:ltr}","html[lang=en] #jTabs button{direction:ltr}\nhtml[lang=en] #jTabs,html[lang=en] #jCard .txt{direction:ltr!important}html[lang=en] #jCard .txt,html[lang=en] #jPlaces button{text-align:left}")
open('w/access.css','w').write(c)
import json
L=open('/mnt/project-files/game-source/v106/lang_en.js').read()
E={"כל הארץ":"Whole land","מפת העיר":"City map","מקומות":"Places","למפת העיר":"To the city map","אל המשימות":"To the quests","אל הסוס":"To the horse","שבעה פרקים של מסע המרד, מן העיר ועד בית חורון.":"Seven chapters of the revolt, from the city to Beth Horon.","כאן מחכה הסוס שלכם.":"Your horse waits here.","העיר והמקדש בשיאם, ערב המרד.":"The city and the Temple at their height, on the eve of the revolt.","המסלול מסומן אל":"The route is marked to","הקישו על מקום במפה כדי לרכוב אליו או לסמן מסלול.":"Tap a place on the map to ride there or mark a route.","בעיר ובסביבתה":"In and around the city","בכל הארץ":"Across the land"}
i=L.index('={')+1;d=json.JSONDecoder().raw_decode(L[i:]);new={k:v for k,v in E.items() if k not in d[0]};print('existing',[ (k,d[0][k]) for k in E if k in d[0]])
d[0].update(new);open('w/lang_en.js','w').write(L[:i]+json.dumps(d[0],ensure_ascii=False,separators=(',',':'))+L[i+d[1]:]);json.dump(E,open('strings_new.json','w'),ensure_ascii=False,indent=1)
