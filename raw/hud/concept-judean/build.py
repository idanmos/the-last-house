import os
OUT = os.path.dirname(os.path.abspath(__file__)) + '/html'
os.makedirs(OUT, exist_ok=True)
FONTS = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Heebo:wght@300;400;500;700;900&family=Frank+Ruhl+Libre:wght@400;500;700&family=Secular+One&display=swap">'

P = {  # lucide-style paths
 'hand': 'M18 11V6a2 2 0 0 0-4 0v5 M14 10V4a2 2 0 0 0-4 0v2 M10 10.5V6a2 2 0 0 0-4 0v8 M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15',
 'run': 'M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2 M9.6 4.6A2 2 0 1 1 11 8H2 M12.6 19.4A2 2 0 1 0 14 16H2',
 'x': 'M6 6l12 12 M18 6 6 18',
 'search': 'M11 4a7 7 0 1 0 0 14 7 7 0 1 0 0-14 M21 21l-4.3-4.3',
 'horse': 'M5 20v-6l3-5 4-1 3-4 2 1-1 3 3 4-2 2-3-2-2 3v5',
 'arrow': 'M5 12h14 M13 6l6 6-6 6',
 'menu': 'M4 6h16 M4 12h16 M4 18h16',
}
def ic(name, size=20, color='currentColor', sw=2):
    return f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="{color}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="{P[name]}"></path></svg>'

def page(title, css, body):
    return f'<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><title>{title}</title>{FONTS}<style>body{{margin:0}}*{{box-sizing:border-box}}button{{font-family:inherit;cursor:pointer}}{css}</style></head><body><div dir="rtl" style="position:relative;width:390px;height:844px;overflow:hidden">{body}</div></body></html>'

# ---------- shared map overlay ----------
ROUTE = 'M232 370 C 240 395, 248 410, 254 412 S 275 395, 288 382 S 315 345, 330 330'
WALL = '70,262 232,298 236,470 204,560 152,652 72,640 40,522 46,362'
PINS = [('הר הבית', 198, 360), ('העיר העליונה', 112, 470), ('עיר דוד', 214, 526), ('השילוח', 200, 606), ('גת שמנים', 286, 398), ('הר הזיתים', 334, 312)]
def map_svg(wall, temple, route, routew=4, dash=''):
    d = f' stroke-dasharray="{dash}"' if dash else ''
    return f'''<svg style="position:absolute;inset:0" width="390" height="844" viewBox="0 0 390 844" aria-hidden="true">
<polygon points="{WALL}" fill="none" stroke="{wall}" stroke-width="3" stroke-linejoin="round"></polygon>
<rect x="166" y="302" width="64" height="116" rx="3" fill="{temple}" stroke="{wall}" stroke-width="1.5" transform="rotate(4 198 360)"></rect>
<path d="{ROUTE}" fill="none" stroke="{route}" stroke-width="{routew}" stroke-linecap="round"{d}></path>
<circle cx="232" cy="370" r="6" fill="{route}"></circle><circle cx="330" cy="330" r="7" fill="{route}"></circle></svg>'''

PROFILE = 'M0 30 C 30 32, 60 30, 90 34 S 130 56, 150 58 S 200 46, 230 40 S 260 30, 290 10'
def profile_svg(w, line, fill, dot):
    return f'''<svg width="100%" height="64" viewBox="0 0 290 64" preserveAspectRatio="none" aria-hidden="true"><path d="{PROFILE} L290 64 L0 64 Z" fill="{fill}"></path><path d="{PROFILE}" fill="none" stroke="{line}" stroke-width="2.2"></path>
<circle cx="0" cy="30" r="3.5" fill="{dot}"></circle><circle cx="150" cy="58" r="3.5" fill="{dot}"></circle><circle cx="230" cy="40" r="3.5" fill="{dot}"></circle><circle cx="288" cy="10" r="3.5" fill="{dot}"></circle></svg>'''

STOPS = ['השער', 'קדרון', 'המטעים', 'התצפית']  # rendered right-to-left? profile is drawn left=start; RTL readers: keep start on the right
PLACES = ['עזרת הנשים', 'עזרת ישראל', 'הר הבית', 'הסטיו המלכותי', 'שערי חולדה', 'דרך עולי הרגל', 'הבריכות בדרום העיר']
TABS = ['מפה', 'תדריך', 'התקדמות', 'הדמות']
CHIPS = ['הכול', 'העיר', 'הר הבית', 'מזרחה', 'הארץ']

def write(name, html):
    open(f'{OUT}/{name}.html', 'w').write(html)
