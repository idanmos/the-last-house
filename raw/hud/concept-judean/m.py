FONTS = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Heebo:wght@400;500;700;800&family=Frank+Ruhl+Libre:wght@500;700;900&family=David+Libre:wght@400;500;700&display=swap">'
S = .422  # display px -> page px
GO, PA, PAM, BR, TK, PO = '#C8A252', '#EDE2CC', '#CBBBA0', '#9B7F54', '#264B73', '#8E2F2A'
css = '''body{margin:0;background:#000}*{box-sizing:border-box}.s{font-family:'Frank Ruhl Libre',serif}.d{font-family:'David Libre',serif}
.t{text-shadow:0 1px 2px rgba(0,0,0,.95),0 0 10px rgba(0,0,0,.6)}.a{position:absolute}img.a{display:block}
.lb{position:absolute;transform:translate(-50%,-50%);font:800 10px Heebo;color:#F6EEDC;letter-spacing:.4px;white-space:nowrap;text-shadow:0 1px 2px #000,0 0 6px rgba(0,0,0,.9)}
.rb{position:absolute;transform:translate(-50%,-50%);height:19px;padding:0 9px;display:flex;align-items:center;justify-content:center;font:700 11px 'Frank Ruhl Libre';color:#2B2118;background:linear-gradient(180deg,#F4EAD4,#E0CFAD);border:1px solid #8a6d44;box-shadow:0 1.5px 3px rgba(0,0,0,.4);white-space:nowrap}'''
def page(t, body):
    return f'<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><title>{t}</title>{FONTS}<style>{css}</style></head><body><div dir="rtl" style="position:relative;width:844px;height:390px;overflow:hidden">{body}</div></body></html>'
def bg(f, off, extra=''):
    return f'<div class="a" style="inset:0;background:url(../ga/{f}) 0 {-off*S:.1f}px/844px auto no-repeat;{extra}"></div>'
def img(f, x, y, w, h=None, extra=''):
    hh = f'height:{h}px;' if h else ''
    return f'<img class="a" src="../ga/{f}" style="left:{x:.1f}px;top:{y:.1f}px;width:{w:.1f}px;{hh}{extra}" alt="">'
def at(dx, dy, off): return dx*S, (dy-off)*S
def write(n, h): open(f'html/{n}.html', 'w').write(h)

# ---------- shared top-left: eagles, shekels, vitals ----------
def topleft():
    e = ''.join(img(f'eagle{i}.png', 16 + k*31, 10, 29) for k, i in enumerate([4, 3, 2, 1, 0]))  # lit eagle at the right end (RTL start)
    h = e + f'''<div class="a t" style="left:16px;top:44px;display:flex;align-items:center;gap:6px">{img("coin.png",0,0,20,extra="position:static")}<span class="s" style="color:#F6EEDC;font-size:16px;font-weight:700">240 <span style="font-size:12px">שקלים</span></span></div>
<div class="a t s" style="left:16px;top:68px;font-size:12px;font-weight:700;color:{GO};letter-spacing:1px">הר הזיתים · אחר הצהריים</div>'''
    h += img('bar_hp_m.png', 16, 92, 128) + img('bar_st_m.png', 16, 110, 113) + img('bar_fo_m.png', 16, 128, 96)
    return h
def compass(dist):
    return f'''<div class="a" style="left:266px;top:2px;width:312px;height:42px">{img("compass.png",0,0,312,42,"-webkit-mask:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent);mask:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent)")}
<div class="a s" style="left:66px;top:6px;font-size:13px;font-weight:700;color:#3a2a1a">מע</div><div class="a s" style="left:252px;top:6px;font-size:13px;font-weight:700;color:#3a2a1a">צ</div>
<div class="a t" style="left:0;right:0;top:40px;text-align:center;font:700 12px Heebo;color:#F6EEDC">{dist}</div></div>'''
OFF = 200
hud = bg('g06c.jpg', OFF) + compass('220 אמה') + topleft()
hud += f'''<div class="a t" style="right:18px;top:12px;text-align:right;color:#F6EEDC"><div class="s" style="font-size:21px;font-weight:900;color:#F3E3BE">הר הזיתים</div><div style="font:500 13px Heebo;margin-top:1px">— חצה את נחל קדרון</div></div>
<div class="a" style="right:96px;top:60px;display:flex;gap:8px">{img("m_map.png",0,0,32,extra="position:static")}{img("m_scroll3.png",0,0,32,extra="position:static")}{img("m_pause.png",0,0,32,extra="position:static")}</div>'''
for txt, dx, dy in [('דרבן', 1880, 500), ('ירידה מהסוס', 1879, 669), ('שריקה', 1880, 839), ('מיקוד', 1722, 899), ('נר שמן', 1662, 1065), ('שיחה', 1857, 1065)]:
    x, y = at(dx, dy, OFF); hud += f'<div class="lb" style="left:{x:.0f}px;top:{min(y,382):.0f}px">{txt}</div>'
hud += f'''<div class="a" style="left:262px;right:190px;bottom:16px;text-align:center"><span class="t" style="display:inline-block;padding:5px 14px;background:rgba(20,17,14,.55);border-radius:3px;font:500 14px/1.45 Heebo;color:#F6EEDC"><b class="s" style="color:{GO}">יוסף: </b>הישאר מתחת לעצי הזית. סיור רומי בדרך.</span></div>'''
write('M-HUD', page('M HUD', hud))

# ---------- wheel ----------
wh = bg('g06c.jpg', OFF, 'filter:blur(3px) brightness(.5) saturate(.85)') + topleft()
wh += img('wheel_m.png', 422-158, 195-158, 316) + f'<div class="a" style="left:{422-60}px;top:{195-60}px;width:120px;height:120px;border-radius:50%;background:radial-gradient(circle,#2b2622,#1a1714);box-shadow:inset 0 0 0 2px {BR}"></div>'
wh += f'<div class="a" style="left:{422-60}px;top:{195-24}px;width:120px;text-align:center;color:{PA}"><div class="s" style="font-size:17px;font-weight:700">נר שמן</div><div style="font:400 11px Heebo;color:{PAM}">מאיר סמטאות ובורות · 3</div></div>'
wh += '<div class="a t" style="bottom:12px;left:0;right:0;text-align:center;font:500 13px Heebo;color:#F6EEDC">גרור כדי לבחור · הזמן מאט בזמן שהגלגל פתוח</div>'
write('M-Wheel', page('M Wheel', wh))

# ---------- dialogue ----------
OD = 165
dx0, dy0 = at(393, 686, OD); dw = (1607-393)*S; dh = (1090-686)*S
dl = bg('../ref/g07.jpg', OD) + img('dlg_b.png', dx0, dy0, dw, dh)
P = lambda fx, fy: (dx0 + fx*dw, dy0 + fy*dh)
x, y = P(.5, .07); dl += f'<div class="a s" style="left:{x-50:.0f}px;top:{y-10:.0f}px;width:100px;text-align:center;font-size:14px;font-weight:700;color:{GO};letter-spacing:1px">הכהן</div>'
x, y = P(.5, .245); dl += f'<div class="a d" style="left:{dx0+30:.0f}px;width:{dw-60:.0f}px;top:{y-11:.0f}px;text-align:center;font-size:16px;color:{PA}">פלורוס הכפיל את המשמר על גג האנטוניה. בחר את צעדך הבא בחוכמה.</div>'
for fy, txt, c in [(.43, 'הזהר את המועצה בעיר העליונה', '#2B2118'), (.61, 'שאל על המגילה החתומה', PA), (.79, 'הסתלק בשקט', PA)]:
    x, y = P(.53, fy); dl += f'<div class="a d" style="left:{x-170:.0f}px;width:340px;top:{y-10:.0f}px;text-align:center;font-size:15px;font-weight:700;color:{c}">{txt}</div>'
dl += img('toast_b.png', 844-12-200, 8, 200, 52) + f'<div class="a" style="right:16px;top:16px;width:140px;color:#2B2118"><div class="s" style="font-size:12px;font-weight:700">נפתח בקודקס:</div><div class="d" style="font-size:14px">הסטיו המלכותי</div></div>'
dl += img('skip_b.png', 844-12-64, 66, 64, 25) + '<div class="a s" style="right:12px;top:69px;width:64px;text-align:center;font-size:13px;font-weight:700;color:#F3E3BE">דלג ‹</div>'
write('M-Dialog', page('M Dialog', dl))

# ---------- map ----------
mp = bg('../ref/g12.jpg', 0)
tb_h = 160*S
mp += img('tabbar_b.png', 0, 0, 844, tb_h, 'transform:scaleX(-1)')
for i, txt in enumerate(['עולם', 'משימות', 'ציוד', 'קודקס']):
    cx = 844 - (615 + i*256)*S
    mp += f'<div class="a s" style="left:{cx-50:.0f}px;width:100px;top:{tb_h*.58:.0f}px;text-align:center;font-size:15px;font-weight:700;color:{"#F3E3BE" if i==0 else "#C9B791"}">{txt}</div>'
mp += img('plaque_b.png', 844-362*S, 28*S, 327*S, 89*S) + f'<div class="a s" style="left:{844-198*S-60:.0f}px;width:120px;top:{18:.0f}px;text-align:center;line-height:1.05;color:#F3E3BE"><div style="font-size:13px;font-weight:900">הבית האחרון</div><div style="font:500 9px Heebo;color:#E5D4AE">ירושלים · 66 לספירה</div></div>'
for txt, dx, dy, w in [('הר הבית', 1045, 232, 92), ('מצודת אנטוניה', 585, 338, 104), ('העיר העליונה', 588, 548, 82), ('מסתור', 797, 516, 66), ('אורוות', 880, 453, 56), ('העיר התחתונה', 847, 703, 82), ('עמק קדרון', 1260, 722, 92), ('בריכת השילוח', 1140, 877, 104), ('גיא בן הינום', 393, 918, 96)]:
    mp += f'<div class="rb" style="left:{dx*S:.0f}px;top:{dy*S:.0f}px;min-width:{w}px">{txt}</div>'
mp += f'<div class="rb" style="left:{320*S:.0f}px;top:{445*S:.0f}px;min-width:106px;height:31px;flex-direction:column;line-height:1.05"><span>הבית האחרון</span><span style="font:500 9px Heebo">סיפור ראשי</span></div>'
cx0, cy0, cw, ch = 1378*S, 343*S, (1933-1378)*S, (867-343)*S
mp += img('card_b.png', cx0, cy0, cw, ch) + img('btn_blue_b.png', cx0+.094*cw, cy0+.553*ch, .811*cw, .155*ch) + img('btn_gold_b.png', cx0+.094*cw, cy0+.735*ch, .811*cw, .15*ch)
mp += f'''<div class="a" style="left:{cx0+14:.0f}px;width:{cw-28:.0f}px;top:{cy0+20:.0f}px;text-align:center;color:#2B2118">
<div class="s" style="font-size:20px;font-weight:900">בריכת השילוח</div><div style="font:500 11px Heebo;color:#5a4630">בריכה מדורגת · 320 אמה ממך</div>
<div style="display:flex;align-items:center;gap:6px;margin:6px 14px"><div style="flex:1;height:1px;background:{BR}"></div><span style="color:{BR};font-size:10px">◆</span><div style="flex:1;height:1px;background:{BR}"></div></div>
<div class="d" style="font-size:13px;line-height:1.35">אתר טבילה בתחתית עיר דוד. שמועות על קנאים ליד הסטיו המזרחי.</div></div>
<div class="a s" style="left:{cx0:.0f}px;width:{cw:.0f}px;top:{cy0+.63*ch-9:.0f}px;text-align:center;font-size:15px;font-weight:700;color:#F3E3BE">סמן מסלול</div>
<div class="a s" style="left:{cx0:.0f}px;width:{cw:.0f}px;top:{cy0+.81*ch-9:.0f}px;text-align:center;font-size:15px;font-weight:700;color:#3a2a14">רכיבה מהירה</div>'''
mp += f'<div class="a" style="left:14px;bottom:10px;display:flex;gap:14px">' + ''.join(f'<div style="text-align:center">{img(f,0,0,40,extra="position:static")}<div class="t" style="font:800 9px Heebo;color:#F6EEDC;margin-top:1px">{l}</div></div>' for f, l in [('m_index.png', 'אינדקס'), ('m_3d.png', '2D/3D'), ('m_center.png', 'מרכז')]) + '</div>'
write('M-Map', page('M Map', mp))

# ---------- main menu ----------
OM = 100
mm = bg('g01c.jpg', OM) + img('menu_b.png', 28, 10, 228, 370)
F = lambda fy: 10 + fy*370
mm += f'<div class="a" style="left:28px;width:228px;top:{F(.225)-17:.0f}px;text-align:center;color:#2B2118"><div class="s" style="font-size:19px;font-weight:900;line-height:1.1">המשך</div><div style="font:500 9px Heebo;color:#4a3a28">פרק ב׳ · הבית השרוף · 42%</div></div>'
for fy, txt in [(.344, 'משחק חדש'), (.449, 'טעינה'), (.552, 'קודקס ומקורות'), (.656, 'הגדרות'), (.76, 'סטודיו צילום')]:
    mm += f'<div class="a s" style="left:28px;width:228px;top:{F(fy)-12:.0f}px;text-align:center;font-size:18px;font-weight:700;color:#EBD9B0">{txt}</div>'
lx, ly = at(1585, 180, OM)
mm += f'<div class="a s" style="left:{lx-230:.0f}px;width:460px;top:{ly-30:.0f}px;text-align:center;font-size:52px;font-weight:900;line-height:1;color:#7a5a2c;text-shadow:0 1px 0 #F3E3BE,0 2px 6px rgba(255,240,200,.6)">הבית האחרון</div>'
lx, ly = at(1585, 365, OM)
mm += f'<div class="a s" style="left:{lx-200:.0f}px;width:400px;top:{ly-11:.0f}px;text-align:center;font-size:18px;font-weight:700;letter-spacing:3px;color:#5a4020">ירושלים · 66 לספירה</div>'
mm += '<div class="a t" style="right:16px;bottom:10px;font:500 12px Heebo;color:#F6EEDC">מגע או בקר</div>'
write('M-Menu', page('M Menu', mm))
print('M ok')
