import random
from build import WALL, ROUTE, PINS
random.seed(7)
FONTS = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Heebo:wght@400;500;700;800&family=Frank+Ruhl+Libre:wght@500;700;900&family=David+Libre:wght@400;500;700&display=swap">'
# tokens (from design_tokens_judean_ui.md)
ST, PA, PAM, BR, GO, TK, TKL, PO, OL, OC = '#1E1B18', '#EDE2CC', '#CBBBA0', '#9B7F54', '#C8A252', '#264B73', '#3C6C9E', '#8E2F2A', '#A68B45', '#B87B32'
I = {
 'hand': 'M18 11V6a2 2 0 0 0-4 0v5 M14 10V4a2 2 0 0 0-4 0v2 M10 10.5V6a2 2 0 0 0-4 0v8 M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15',
 'heart': 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',
 'bolt': 'M13 2 4 14h7l-1 8 9-12h-7z',
 'eye': 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z M12 9a3 3 0 1 0 0 6 3 3 0 1 0 0-6',
 'lamp': 'M2.5 13.5c0-1.8 3.2-3 7.5-3h3.5l5.5-2-1.2 3.2c1.2.6 2.2 1.4 2.2 2.3 0 1.9-4.3 3.5-9.3 3.5s-8.2-1.6-8.2-4z M6 17.5l1 2h7l1-2 M18.6 7.2c-1-1.1-.1-2.6.4-3.4.5.9 1.2 1.8.3 3.2',
 'whistle': 'M2 9h11a5 5 0 1 1-5 5v-2 M13 9l5-3h3v4h-8 M8 14h.01',
 'wheel': 'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18 M12 9a3 3 0 1 0 0 6 3 3 0 1 0 0-6 M12 3v6 M12 15v6 M3 12h6 M15 12h6 M5.6 5.6l4.3 4.3 M14.1 14.1l4.3 4.3 M18.4 5.6l-4.3 4.3 M9.9 14.1l-4.3 4.3',
 'map': 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z M9 4v14 M15 6v14',
 'pause': 'M9 5v14 M15 5v14',
 'x': 'M6 6l12 12 M18 6 6 18',
 'scroll': 'M8 3h11a2 2 0 0 1 0 4h-1v11a3 3 0 0 1-3 3H6a3 3 0 0 1 0-6h1V6a3 3 0 0 1 1-3z M7 15h9 M10 8h5 M10 11h5',
 'cube': 'M12 2 3 7v10l9 5 9-5V7l-9-5z M3 7l9 5 9-5 M12 12v10',
 'target': 'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18 M12 8a4 4 0 1 0 0 8 4 4 0 1 0 0-8 M12 1v4 M12 19v4 M1 12h4 M19 12h4',
 'bag': 'M7 8c0-2 2-4 5-4s5 2 5 4 M5 8h14l-1.5 12h-11z M10 12h4',
 'flask': 'M10 3h4 M10 3v5L6 14a5 5 0 0 0 4 7h4a5 5 0 0 0 4-7l-4-6V3',
 'sling': 'M4 4c4 6 6 10 8 16 M20 4c-4 6-6 10-8 16 M9 15a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
 'dagger': 'M12 2l2 3v10h-4V5z M8 15h8 M12 15v4 M10 21h4',
 'hood': 'M12 3C7 3 5 8 5 13v7h4v-6a3 3 0 0 1 6 0v6h4v-7c0-5-2-10-7-10z',
 'coins': 'M9 8a6 3 0 1 0 0 .01 M3 8v4c0 1.7 2.7 3 6 3s6-1.3 6-3V8 M10 15v3c0 1.7 2.7 3 6 3s6-1.3 6-3v-4c0-1.6-2.4-2.9-5.4-3',
}
def ic(n, s=22, c='#4A3420', w=1.9):
    return f'<svg width="{s}" height="{s}" viewBox="0 0 24 24" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="{I[n]}"></path></svg>'
def ros(s=14, c=GO):   # 6-petal Jerusalem rosette
    pet = ''.join(f'<ellipse cx="12" cy="6.5" rx="2.6" ry="5" transform="rotate({a} 12 12)"></ellipse>' for a in range(0, 360, 60))
    return f'<svg width="{s}" height="{s}" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="{c}" stroke-width="1.3">{pet}<circle cx="12" cy="12" r="10.5"></circle></g><circle cx="12" cy="12" r="1.8" fill="{c}"></circle></svg>'
EAGLE = 'M12 4.2c.9 0 1.5.7 1.5 1.5 0 .5-.2.9-.6 1.2l1.6 1 5.8-2.2-2.6 2.7h2.8l-2.9 1.9h2l-4 2-1.9 1v2.6l1.8 2.9h-1.9L12 17l-1.6 1.8H8.5l1.8-2.9v-2.6l-1.9-1-4-2h2L3.5 8.4h2.8L3.7 5.7l5.8 2.2 1.6-1c-.4-.3-.6-.7-.6-1.2 0-.8.6-1.5 1.5-1.5z'
def eagle(on, s=34):
    face = 'radial-gradient(circle at 50% 38%,#D9653F,#9A3322 70%)' if on else 'radial-gradient(circle at 50% 38%,#8C7356,#5B4630 72%)'
    glow = ',0 0 12px rgba(214,90,50,.8)' if on else ''
    return f'<div style="width:{s}px;height:{s}px;border-radius:50%;background:{face};box-shadow:0 0 0 2px #6d5434,0 0 0 3px {GO}66,0 2px 4px rgba(0,0,0,.5){glow};display:grid;place-items:center"><svg width="{s-10}" height="{s-10}" viewBox="0 0 24 24" aria-hidden="true"><path d="{EAGLE}" fill="{"#F7D9A8" if on else "#C9B28C"}" stroke="#3a2614" stroke-width=".5"></path></svg></div>'
def med(icon, s=50, label='', big=False):   # bronze medallion button
    lab = f'<div class="ml">{label}</div>' if label else ''
    return f'<div style="display:flex;flex-direction:column;align-items:center;gap:3px"><div class="md" style="width:{s}px;height:{s}px">{ic(icon, int(s*.46), w=2 if big else 1.9)}</div>{lab}</div>'
def corners(c=GO, s=12, o=-6):
    return ''.join(f'<div style="position:absolute;{v}:{o}px;{h}:{o}px;line-height:0;background:#1a1714;border-radius:50%">{ros(s, c)}</div>' for v in ('top', 'bottom') for h in ('left', 'right'))
NOISE = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .22 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")"
css = f'''body{{margin:0;background:#000}}*{{box-sizing:border-box}}.s{{font-family:'Frank Ruhl Libre',serif}}.d{{font-family:'David Libre',serif}}
.t{{text-shadow:0 1px 2px rgba(0,0,0,.9),0 0 12px rgba(0,0,0,.55)}}
.st{{background:{NOISE},linear-gradient(180deg,#2B2622,#191613);border:1.5px solid {BR};box-shadow:inset 0 0 0 1px rgba(200,162,82,.22),inset 0 0 0 4px rgba(0,0,0,.35),inset 0 0 0 5px rgba(155,127,84,.35),0 6px 18px rgba(0,0,0,.55);color:{PA}}}
.pa{{background:{NOISE},radial-gradient(ellipse at 50% 40%,#F4EAD5,#E4D4B4 75%,#D3BF98);color:#2B2118}}
.md{{border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 50% 36%,#F6EEDC,#E6D7B8 58%,#CDB68C 80%);box-shadow:0 0 0 2.5px #7A5C34,0 0 0 4px #C8A252,0 0 0 5px #5a4228,0 3px 8px rgba(0,0,0,.55),inset 0 -4px 7px rgba(110,78,40,.35),inset 0 2px 3px rgba(255,255,255,.6)}}
.ml{{font:800 10px Heebo;color:#F6EEDC;letter-spacing:.5px;text-shadow:0 1px 2px #000,0 0 6px rgba(0,0,0,.8)}}
.rb{{position:absolute;height:22px;padding:0 10px;display:flex;align-items:center;font:700 11px 'Frank Ruhl Libre';color:#2B2118;background:linear-gradient(180deg,#F3E8D2,#DCCBA8);border:1px solid {BR};box-shadow:0 2px 4px rgba(0,0,0,.35);white-space:nowrap;transform:translate(-50%,-50%)}}
.rb:before,.rb:after{{content:"";position:absolute;top:3px;width:8px;height:14px;background:#CDB890;border:1px solid {BR};z-index:-1}}.rb:before{{left:-7px;clip-path:polygon(0 0,100% 0,100% 100%,0 100%,40% 50%)}}.rb:after{{right:-7px;clip-path:polygon(0 0,100% 0,60% 50%,100% 100%,0 100%)}}'''
def page(t, body):
    return f'<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><title>{t}</title>{FONTS}<style>{css}</style></head><body><div dir="rtl" style="position:relative;width:844px;height:390px;overflow:hidden">{body}</div></body></html>'
def write(n, h): open(f'html/{n}.html', 'w').write(h)
BG = '<div style="position:absolute;inset:0;background:url(../img/land_bg.jpg) center/cover"></div>'
T = 'translate(397,-156) scale(.8)'

# ---------- shared HUD pieces ----------
def vit(icon_n, col, pct, w):
    return f'''<div style="display:flex;align-items:center;gap:0;margin-bottom:5px"><div class="md" style="width:22px;height:22px;z-index:1">{ic(icon_n,12,w=2.4)}</div>
<div style="width:{w}px;height:10px;margin-right:-4px;background:#1a1612cc;border:1px solid {BR};clip-path:polygon(6px 0,100% 0,100% 100%,6px 100%,0 50%);padding:1.5px 2px"><div style="height:100%;width:{pct}%;margin-left:auto;background:linear-gradient(180deg,{col}ee,{col})"></div></div></div>'''
ticks = ''.join(f'<line x1="{x}" y1="{9 if x%50==0 else 12}" x2="{x}" y2="16" stroke="#6b5434" stroke-width="1"></line>' for x in range(10, 291, 12))
compass = f'''<div style="position:absolute;top:8px;left:272px;width:300px;height:26px">
<div class="pa" style="position:absolute;inset:0;border-top:1px solid {BR};border-bottom:1px solid {BR};-webkit-mask:linear-gradient(90deg,transparent,#000 14%,#000 86%,transparent);mask:linear-gradient(90deg,transparent,#000 14%,#000 86%,transparent)"></div>
<svg width="300" height="26" style="position:absolute;inset:0" aria-hidden="true">{ticks}<text x="70" y="21" font-family="Frank Ruhl Libre" font-weight="700" font-size="11" fill="#3a2a1a" text-anchor="middle">מע</text><text x="230" y="21" font-family="Frank Ruhl Libre" font-weight="700" font-size="11" fill="#3a2a1a" text-anchor="middle">צ</text></svg>
<div style="position:absolute;left:136px;top:-2px;width:30px;height:30px;border-radius:50%;background:#2B2622;box-shadow:0 0 0 1.5px {GO};display:grid;place-items:center">{ros(20, GO)}</div>
<div class="t" style="position:absolute;top:31px;left:0;right:0;text-align:center;font:700 12px Heebo;color:#F6EEDC">140 אמה</div></div>'''
def minimap(x=14, y=14, s=118):
    return f'''<div style="position:absolute;left:{x}px;bottom:{y}px;width:{s}px;height:{s}px">
<svg width="{s}" height="{s}" viewBox="0 0 118 118" aria-hidden="true"><defs><clipPath id="mc"><circle cx="59" cy="59" r="44"></circle></clipPath><linearGradient id="br" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D8B873"></stop><stop offset="1" stop-color="#7A5C34"></stop></linearGradient></defs>
<circle cx="59" cy="59" r="48" fill="url(#br)"></circle>
<image href="../img/map_JL.jpg" x="-524" y="-81" width="844" height="390" clip-path="url(#mc)"></image>
<g clip-path="url(#mc)"><g transform="translate(-524,-81) {T}"><polygon points="{WALL}" fill="none" stroke="#3a2a1a" stroke-width="4"></polygon><path d="{ROUTE}" fill="none" stroke="{TKL}" stroke-width="7" stroke-linecap="round"></path><path d="{ROUTE}" fill="none" stroke="{GO}" stroke-width="2" stroke-dasharray="4 6"></path></g></g>
<circle cx="59" cy="59" r="44" fill="none" stroke="#3a2a1a" stroke-width="1.5"></circle>
<path d="M14 40 A 48 48 0 0 1 59 11" stroke="{PO}" stroke-width="6" fill="none" stroke-linecap="round"></path><path d="M14 40 A 48 48 0 0 1 59 11" stroke="#d4594c" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"></path>
<path d="M104 78 A 48 48 0 0 1 59 107" stroke="{TK}" stroke-width="6" fill="none" stroke-linecap="round"></path><path d="M104 78 A 48 48 0 0 1 59 107" stroke="#6d9ccc" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"></path>
<path d="M59 51 l7 15 -7 -4 -7 4z" fill="{TK}" stroke="#F6EEDC" stroke-width="1.2"></path>
<g transform="translate(51 2)"><circle cx="8" cy="8" r="8" fill="#2B2622" stroke="{GO}"></circle><text x="8" y="12" text-anchor="middle" font-size="10" font-weight="700" font-family="Heebo" fill="{PA}">צ</text></g></svg></div>'''
joystick = f'''<div style="position:absolute;left:146px;bottom:18px;width:96px;height:96px;border-radius:50%;background:radial-gradient(circle,rgba(30,27,24,.15),rgba(30,27,24,.35));box-shadow:0 0 0 1.5px rgba(200,162,82,.7),inset 0 0 0 6px rgba(237,226,204,.12)">
<div class="md" style="position:absolute;left:28px;top:28px;width:40px;height:40px"></div></div>'''
topright = f'''<div class="t" style="position:absolute;top:12px;right:18px;text-align:right;color:#F6EEDC">
<div class="s" style="font-size:20px;font-weight:900;letter-spacing:.5px;color:#F3E3BE">הבית השרוף</div>
<div style="font:500 13px Heebo;margin-top:1px">— פגוש את הכהן בשוק העליון</div></div>
<div style="position:absolute;top:66px;right:18px;display:flex;gap:10px">{med('map',30)}{med('scroll',30)}{med('pause',30)}</div>'''
topleft = f'''<div style="position:absolute;top:12px;left:16px;display:flex;gap:6px">{eagle(1,28)}{eagle(1,28)}{eagle(0,28)}{eagle(0,28)}{eagle(0,28)}</div>
<div class="t" style="position:absolute;top:48px;left:16px;color:#F6EEDC;display:flex;align-items:center;gap:6px;flex-direction:row-reverse;justify-content:flex-end">
<div style="width:20px;height:20px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#F2F0EA,#A9A49A 70%,#6e6a62);box-shadow:0 1px 2px #000;display:grid;place-items:center;font:700 9px 'Frank Ruhl Libre';color:#4a4740">ש</div>
<span class="s" style="font-size:16px;font-weight:700">240 <span style="font-size:12px">שקלים</span></span></div>
<div class="t s" style="position:absolute;top:72px;left:16px;font-size:12px;font-weight:700;color:{GO};letter-spacing:1px">העיר העליונה · לילה</div>'''
vitals = f'<div style="position:absolute;top:92px;left:16px">{vit("heart",PO,78,118)}{vit("bolt",TK,52,96)}{vit("eye",OL,38,84)}</div>'
actions = f'''<div style="position:absolute;right:20px;bottom:16px;width:220px;height:230px">
<div style="position:absolute;right:0;bottom:0">{med('hand',66,'שיחה',True)}</div>
<div style="position:absolute;right:84px;bottom:4px">{med('lamp',48,'נר שמן')}</div>
<div style="position:absolute;right:146px;bottom:30px">{med('wheel',44,'גלגל')}</div>
<div style="position:absolute;right:70px;bottom:78px">{med('eye',46,'מיקוד')}</div>
<div style="position:absolute;right:6px;bottom:96px">{med('whistle',46,'שריקה')}</div></div>'''
sub = lambda who, line: f'''<div style="position:absolute;left:250px;right:250px;bottom:20px;text-align:center"><span class="t" style="display:inline-block;padding:6px 14px;background:rgba(20,17,14,.55);border-radius:3px;font:500 14px/1.45 Heebo;color:#F6EEDC"><b style="color:{GO};font-family:'Frank Ruhl Libre'">{who}: </b>{line}</span></div>'''

hud = BG + '<div style="position:absolute;inset:0;background:radial-gradient(ellipse at 50% 50%,transparent 55%,rgba(0,0,0,.35))"></div>' + compass + topright + topleft + vitals + minimap() + joystick + actions + sub('יוסף', 'הישאר בסמטאות הצדדיות. הגדוד בודק את השער.')
hud += f'<div style="position:absolute;left:432px;top:96px;text-align:center"><div style="width:22px;height:22px;border-radius:50%;background:#2B2622;box-shadow:0 0 0 1.5px {GO};display:grid;place-items:center;margin:0 auto">{ros(16,GO)}</div><div class="t" style="font:700 10px Heebo;color:#F6EEDC;margin-top:2px">יוסף</div></div>'
write('K-HUD', page('K HUD', hud))

# ---------- radial wheel ----------
import math
items = [('lamp', 'נר שמן'), ('flask', 'נאד מים'), ('sling', 'קלע'), ('dagger', 'פגיון'), ('scroll', 'מגילה'), ('hood', 'ברדס'), ('whistle', 'משרוקית'), ('coins', 'צרור מטבעות')]
cx, cy, R1, R2 = 422, 200, 62, 150
segs = ''
for i, (n, lab) in enumerate(items):
    a0, a1 = math.radians(-90 - 22.5 + i * 45 + 2), math.radians(-90 + 22.5 + i * 45 - 2)
    p = lambda r, a: f'{cx + r * math.cos(a):.1f},{cy + r * math.sin(a):.1f}'
    sel = i == 0
    segs += f'<path d="M{p(R1,a0)} L{p(R2,a0)} A{R2} {R2} 0 0 1 {p(R2,a1)} L{p(R1,a1)} A{R1} {R1} 0 0 0 {p(R1,a0)}z" fill="{"url(#sel)" if sel else "url(#seg)"}" stroke="{GO if sel else BR}" stroke-width="{2.5 if sel else 1.2}"></path>'
    am = math.radians(-90 + i * 45); rx, ry = cx + 106 * math.cos(am), cy + 106 * math.sin(am)
    segs += f'<foreignObject x="{rx-17:.0f}" y="{ry-17:.0f}" width="34" height="34"><div xmlns="http://www.w3.org/1999/xhtml" style="display:grid;place-items:center;width:34px;height:34px">{ic(n,30,"#4A3420" if sel else "#D9C7A3",1.7)}</div></foreignObject>'
wheel = BG + '<div style="position:absolute;inset:-10px;background:url(../img/land_bg.jpg) center/cover;filter:blur(3px) brightness(.55) saturate(.8)"></div>' + topleft + vitals + minimap()
wheel += f'''<svg width="844" height="390" style="position:absolute;inset:0" aria-hidden="true"><defs>
<radialGradient id="seg" cx="{cx}" cy="{cy}" r="{R2}" gradientUnits="userSpaceOnUse"><stop offset=".4" stop-color="#3a3530"></stop><stop offset="1" stop-color="#211d1a"></stop></radialGradient>
<radialGradient id="sel" cx="{cx}" cy="{cy}" r="{R2}" gradientUnits="userSpaceOnUse"><stop offset=".4" stop-color="#E7D7B5"></stop><stop offset="1" stop-color="#F7ECD2"></stop></radialGradient>
<filter id="gl"><feGaussianBlur stdDeviation="6"></feGaussianBlur></filter></defs>
<circle cx="{cx}" cy="{cy}" r="{R2+6}" fill="none" stroke="{BR}" stroke-width="2"></circle>
<path d="M{cx-58} {cy-140} A150 150 0 0 1 {cx+58} {cy-140}" stroke="#F2C46A" stroke-width="10" fill="none" filter="url(#gl)" opacity=".8"></path>{segs}
<circle cx="{cx}" cy="{cy}" r="{R1-6}" fill="#1E1B18" stroke="{BR}" stroke-width="1.5"></circle></svg>
<div style="position:absolute;left:{cx-50}px;top:{cy-26}px;width:100px;text-align:center;color:{PA}"><div class="s" style="font-size:16px;font-weight:700">נר שמן</div><div style="font:400 11px Heebo;color:{PAM}">מאיר סמטאות ובורות · 3</div></div>
<div class="t" style="position:absolute;bottom:18px;left:0;right:0;text-align:center;font:500 13px Heebo;color:#F6EEDC">גרור כדי לבחור · הזמן מאט בזמן שהגלגל פתוח</div>'''
write('K-Wheel', page('K Wheel', wheel))

# ---------- dialogue ----------
dlg = BG + '<div style="position:absolute;inset:0;background:linear-gradient(180deg,transparent 40%,rgba(0,0,0,.55))"></div>'
dlg += f'''<div class="pa" style="position:absolute;top:14px;right:16px;width:210px;padding:8px 12px;border:1px solid {BR};box-shadow:0 3px 10px rgba(0,0,0,.45);display:flex;gap:10px;align-items:center">
{ic('scroll',26,'#5a3d22')}<div><div class="s" style="font-size:13px;font-weight:700">נפתח בקודקס:</div><div class="d" style="font-size:14px">הסטיו המלכותי</div></div></div>
<div class="st" style="position:absolute;top:70px;right:16px;padding:3px 12px;border-radius:14px;font:700 12px Heebo">דלג ‹</div>
<div class="st" style="position:absolute;left:150px;right:150px;bottom:14px;padding:26px 26px 16px">{corners()}
<div class="st s" style="position:absolute;top:-14px;left:50%;transform:translateX(-50%);padding:3px 22px;font-size:15px;font-weight:700;letter-spacing:1px;color:{GO}">הכהן</div>
<div class="d" style="text-align:center;font-size:17px;line-height:1.4;margin-bottom:12px">פלורוס הכפיל את המשמר על גג האנטוניה. בחר את צעדך הבא בחוכמה.</div>
<div class="pa d" style="position:relative;height:34px;display:grid;place-items:center;font-size:16px;font-weight:700;border:1px solid {GO};margin-bottom:7px">הזהר את המועצה בעיר העליונה
<div style="position:absolute;right:14px;top:-4px;width:16px;height:44px;background:linear-gradient(90deg,#1d3a5a,{TK},#1d3a5a);clip-path:polygon(0 0,100% 0,100% 100%,50% 82%,0 100%)"></div></div>
<div class="d" style="height:32px;display:grid;place-items:center;font-size:16px;color:{PAM};background:rgba(237,226,204,.06);border:1px solid rgba(155,127,84,.5);margin-bottom:7px">שאל על המגילה החתומה</div>
<div class="d" style="height:32px;display:grid;place-items:center;font-size:16px;color:{PAM};background:rgba(237,226,204,.06);border:1px solid rgba(155,127,84,.5)">הסתלק בשקט</div></div>'''
write('K-Dialog', page('K Dialog', dlg))

# ---------- map ----------
def inpoly(x, y, poly):
    c = False
    for i in range(len(poly)):
        x1, y1 = poly[i]; x2, y2 = poly[i - 1]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1: c = not c
    return c
poly = [tuple(map(float, p.split(','))) for p in WALL.split()]
houses = ''
for gx in range(48, 236, 12):
    for gy in range(270, 650, 11):
        x, y = gx + random.uniform(-2, 2), gy + random.uniform(-2, 2)
        if not inpoly(x, y, poly) or not inpoly(x + 9, y + 8, poly): continue
        if 160 < x < 236 and 296 < y < 424: continue      # temple platform
        if abs(x - 150) < 5 or abs(y - 470) < 4: continue  # streets
        if random.random() < .12: continue
        w, h = random.choice([(8, 7), (9, 8), (7, 7), (10, 7)])
        roof = '#A65A3C' if (x < 140 and y < 500 and random.random() < .35) else '#EADFC7'
        houses += f'<rect x="{x+1.5:.1f}" y="{y+2:.1f}" width="{w}" height="{h}" fill="#7d6648" opacity=".45"></rect><rect x="{x:.1f}" y="{y:.1f}" width="{w}" height="{h}" fill="{roof}" stroke="#7d6648" stroke-width=".7"></rect>'
towers = ''.join(f'<rect x="{float(p.split(",")[0])-5}" y="{float(p.split(",")[1])-5}" width="10" height="10" fill="#E2D5BA" stroke="#4a3826" stroke-width="1.2"></rect>' for p in WALL.split())
def pin(x, y, col, glyph):
    return f'<div style="position:absolute;left:{x-13}px;top:{y-34}px;width:26px;height:34px"><svg width="26" height="34" viewBox="0 0 26 34" aria-hidden="true"><path d="M13 33C13 33 2 20 2 12a11 11 0 0 1 22 0c0 8-11 21-11 21z" fill="{col}" stroke="{GO}" stroke-width="1.5"></path></svg><div class="s" style="position:absolute;top:4px;left:0;right:0;text-align:center;font-size:12px;font-weight:900;color:#F6EEDC">{glyph}</div></div>'
mp = f'''<div style="position:absolute;inset:0;background:url(../img/map_JL.jpg) center/cover"></div>
<svg width="844" height="390" style="position:absolute;inset:0" aria-hidden="true"><g transform="{T}">
<polygon points="{WALL}" fill="rgba(226,213,186,.55)" stroke="none"></polygon>{houses}
<g transform="rotate(4 198 360)"><rect x="166" y="302" width="64" height="116" fill="#7d6648" opacity=".4" transform="translate(3 4)"></rect><rect x="166" y="302" width="64" height="116" fill="#EFE6D2" stroke="#4a3826" stroke-width="1.6"></rect>
<rect x="170" y="306" width="56" height="5" fill="#A65A3C"></rect><rect x="188" y="336" width="20" height="34" fill="#F7F1E2" stroke="#4a3826"></rect><rect x="192" y="338" width="12" height="9" fill="{GO}"></rect></g>
<polygon points="{WALL}" fill="none" stroke="#4a3826" stroke-width="5" stroke-linejoin="round"></polygon><polygon points="{WALL}" fill="none" stroke="#E2D5BA" stroke-width="2" stroke-linejoin="round"></polygon>{towers}
<path d="{ROUTE}" fill="none" stroke="{TK}" stroke-width="5" stroke-dasharray="7 5" stroke-linecap="round"></path></g></svg>
<div class="rb" style="left:556px;top:72px">הר הבית</div><div class="rb" style="left:470px;top:206px">העיר העליונה</div><div class="rb" style="left:548px;top:318px">העיר התחתונה</div>
<div class="rb" style="left:676px;top:178px">עמק קדרון</div><div class="rb" style="left:452px;top:356px">גיא בן הינום</div>
{pin(498, 268, PO, 'מ')}{pin(530, 130, TK, '⌂')}{pin(626, 162, OC, '⧗')}

<div class="st" style="position:absolute;top:0;left:0;right:0;height:50px;border-width:0 0 2px;display:flex;align-items:stretch;justify-content:center;gap:6px;padding:0 70px">
{''.join(f"""<div style="position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;width:92px;{('background:linear-gradient(180deg,#2f5683,'+TK+');box-shadow:inset 0 0 0 1px '+GO+';') if a=='עולם' else ''}">{ros(13, GO if a=='עולם' else BR)}<span class="s" style="font-size:15px;font-weight:700;color:{PA if a=='עולם' else PAM}">{a}</span>{'<span style="position:absolute;top:5px;left:12px;width:7px;height:7px;border-radius:50%;background:'+PO+';box-shadow:0 0 0 1.5px #F6EEDC"></span>' if a in ('משימות','קודקס') else ''}</div>""" for a in ['עולם','משימות','ציוד','קודקס'])}</div>
<div class="st s" style="position:absolute;top:8px;right:12px;padding:3px 12px;text-align:center;line-height:1.1"><div style="font-size:14px;font-weight:900;color:#F3E3BE">הבית האחרון</div><div style="font:500 9px Heebo;color:{PAM}">ירושלים · 66 לספירה</div></div>
<div style="position:absolute;top:6px;left:12px">{med('x',38)}</div>
<div class="st" style="position:absolute;left:20px;top:66px;width:236px;padding:14px 16px 12px;text-align:center">{corners()}
<div class="s" style="font-size:20px;font-weight:900;color:#F3E3BE">בריכת השילוח</div><div style="font:400 11px Heebo;color:{PAM};margin-top:2px">בריכה מדורגת · 320 אמה ממך</div>
<div style="display:flex;align-items:center;gap:6px;margin:8px 0"><div style="flex:1;height:1px;background:{BR}"></div>{ros(10)}<div style="flex:1;height:1px;background:{BR}"></div></div>
<div class="d" style="font-size:13px;line-height:1.4;color:{PA}">אתר טבילה בתחתית עיר דוד. שמועות על קנאים ליד הסטיו המזרחי.</div>
<div style="height:32px;margin-top:10px;display:grid;place-items:center;background:linear-gradient(180deg,#34618f,{TK});border:1px solid {GO};font:700 14px 'Frank Ruhl Libre'">סמן מסלול</div>
<div style="height:32px;margin-top:7px;display:grid;place-items:center;background:linear-gradient(180deg,#E1C47F,#B99547);border:1px solid #6d5434;color:#2B2118;font:700 14px 'Frank Ruhl Libre'">רכיבה מהירה</div></div>
<div style="position:absolute;right:18px;bottom:12px;display:flex;gap:14px">{med('scroll',40,'אינדקס')}{med('cube',40,'2D/3D')}{med('target',40,'מרכז')}</div>
<div class="pa s" style="position:absolute;left:20px;bottom:12px;padding:3px 10px;border:1px solid {BR};font-size:11px;font-weight:700;display:flex;gap:10px;align-items:center"><span>0</span><span style="width:70px;height:4px;border:1px solid #3a2a1a;border-top:0"></span><span>200 אמה</span></div>'''
write('K-Map', page('K Map', mp))

# ---------- main menu ----------
rows = ['משחק חדש', 'טעינה', 'קודקס ומקורות', 'הגדרות', 'סטודיו צילום']
mm = '<div style="position:absolute;inset:-10px;background:url(../img/land_bg.jpg) center/cover;filter:brightness(.62) sepia(.35) saturate(1.1)"></div><div style="position:absolute;inset:0;background:linear-gradient(270deg,rgba(0,0,0,.55),transparent 45%),linear-gradient(0deg,rgba(255,170,90,.12),transparent)"></div>'
mm += f'''<div class="st" style="position:absolute;right:30px;top:20px;bottom:20px;width:270px;padding:26px 20px">{corners(s=16,o=-8)}
<div class="pa" style="position:relative;height:56px;border:1px solid {GO};display:flex;flex-direction:column;align-items:center;justify-content:center;margin-bottom:14px">
<div style="position:absolute;right:12px;top:-6px;width:16px;height:66px;background:linear-gradient(90deg,#1d3a5a,{TK},#1d3a5a);clip-path:polygon(0 0,100% 0,100% 100%,50% 86%,0 100%)"></div>
<div class="s" style="font-size:20px;font-weight:900">המשך</div><div style="font:500 10px Heebo;color:#5a4630">פרק ב׳ · הבית השרוף · 42%</div></div>
{''.join(f'<div class="s" style="text-align:center;font-size:18px;font-weight:700;color:#F3E3BE;padding:7px 0">{r}</div><div style="display:flex;align-items:center;gap:6px;margin:0 30px"><div style="flex:1;height:1px;background:{BR}88"></div>{ros(8,BR)}<div style="flex:1;height:1px;background:{BR}88"></div></div>' for r in rows[:-1])}<div class="s" style="text-align:center;font-size:18px;font-weight:700;color:#F3E3BE;padding:7px 0">{rows[-1]}</div></div>
<div style="position:absolute;left:60px;top:70px;width:400px;text-align:center">
<div class="s" style="font-size:52px;font-weight:900;line-height:1;color:#E9CF8F;text-shadow:0 2px 0 #6d5434,0 4px 12px rgba(0,0,0,.7)">הבית האחרון</div>
<div style="display:flex;align-items:center;justify-content:center;gap:10px;margin:12px 0"><div style="width:110px;height:1.5px;background:linear-gradient(90deg,transparent,{GO})"></div><div style="background:#1a1714;border-radius:50%;line-height:0">{ros(26)}</div><div style="width:110px;height:1.5px;background:linear-gradient(270deg,transparent,{GO})"></div></div>
<div class="s t" style="font-size:18px;font-weight:700;letter-spacing:3px;color:#F3E3BE">ירושלים · 66 לספירה</div></div>
<div class="t" style="position:absolute;left:20px;bottom:14px;font:500 12px Heebo;color:#EDE2CC;opacity:.85">מגע או בקר</div>'''
write('K-Menu', page('K Menu', mm))
print('K ok')
