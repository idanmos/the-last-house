import re
F={f:open(f'src/sites_{f}.txt').read() for f in 'abc'}
def r(id,old,new):
    for f in F:
        L=F[f].split('\n')
        for i,l in enumerate(L):
            if l.startswith(id+'|'):
                assert old in l,(id,old); L[i]=l.replace(old,new,1);F[f]='\n'.join(L);return
    raise Exception(id)
X=[('bethhakerem','M:בית הכרם','M@Mishnah Middot 3:4~בית כרם;M@Mishnah Niddah 2:7~בית כרם'),
('acraba','M:עקרבה','M@Mishnah Maaser Sheni 5:2~עקרבת'),
('bethrima','M:בית רימה','M@Mishnah Menachot 8:6~בית רמה'),
('zereda','M:צרידה','X:משנה, אבות א, ד (יוסי בן יועזר איש צרידה)'),
('emmaus',';M:אמאוס',''),('bethshemesh','J:Βηθσαμ','X:ארכאולוגיה'),
('capharsaba','J:Χαβαρσαβα','=A16.142'),('jamnia','P:Iamneae','P@68'),('jamniaport','P:Iamneae','P@68'),
('ebal','J:Γιβαλ','=A5.69;M@Mishnah Sotah 7:5~עיבל'),('caesarea','N:Καισαρει','N@מעשי השליחים 23:33'),
('sepphoris','M:ציפורי','M@Mishnah Arakhin 9:6~צפורים;M@Mishnah Bava Metzia 8:8~צפורי'),
('sogane','M:סכנין','M@Mishnah Menachot 8:6~סגנה'),('huqoq','; ארכאולוגיה',' וארכאולוגיה'),('bethlehem_g','; ארכאולוגיה',' וארכאולוגיה'),
('jezreel','J:Ιεζραηλ','X:מקרא ואונומסטיקון של אוסביוס'),('hammath','=B4.11;J:Αμμαθ;M:חמי טבריה','=B4.11,A18.36'),
('magdala','S:Ταριχε','S@16.2.45'),('paneas','N:Καισαρειας της Φιλιππου','N@מרקוס 8:27'),('karnaim','J:Καρναι','X:ספר מקבים א ה׳'),
('abila_lys','J:Αβιλ;P:Abila;N:Αβιληνης','=A19.275,A20.138;P@74;N@לוקס 3:1'),
('julias_l','M:בית הרן','X:תלמוד ירושלמי ומקרא, במדבר ל״ב ל״ו'),('machaerus','M:מכוור','X:משנה, תמיד ג, ח בחלק מהנוסחים'),
('nebo','J:Ναβαυ','=A4.325'),('sarepta','J:Σαρεφθ;',''),('aila','J:Αιλαν','=A8.163'),('lysa','J:Λυσσ','X:Pleiades'),
('gedrus','J:Κεδρων','X:ספר מקבים א ט״ו'),('motza','M:מוצא','M@Mishnah Sukkah 4:5~מוצא'),('dok','J:Δαγων','=B1.56'),
('gerizim','N:ορει τουτω','N@יוחנן 4:20;M@Mishnah Sotah 7:5~גרזים'),('cana','N:Κανα','N@יוחנן 2:1;N@יוחנן 21:2'),
('asochis','M:שיחין','X:תוספתא ותלמוד (שיחין)'),('baca',';M:בקע',''),('socho','M:סוכו','M@Pirkei Avot 1:3~סוכו'),
('michmash','M:מכניס','M@Mishnah Menachot 8:1~מכמס'),('michmash',' שם הכפר משובש בחלק מכתבי היד של המשנה.',''),
('tyrus','J:Τυρον','=A12.233'),('bethabara','N:περαν του Ιορδανου','N@יוחנן 1:28'),
('hippos','P:Hippo','P@71'),('ptolemais','P:Ptolemais','P@75'),('ptolemais','S:Πτολεμαι','S@16.2.25'),('apollonia','P:Apollonia','P@69'),
('joppa','P:Iope','P@69'),('gaza','P:Gaza','P@68'),('gaza','S:Γαζ','S@16.2.30'),('gaba','P:Gab','P@75'),
('azotus','S:Αζωτ','S@16.2.29'),('tyre','S:Τυρ','S@16.2.23'),('sidon','S:Σιδων','S@16.2.22'),('damascus','S:Δαμασκ','S@16.2.20'),('berytus','S:Βηρυτ','S@16.2.19'),
('apheka','J:Αφεκ','=A8.381'),('dium','J:Διον','=A14.75,A13.393'),('thebez','J:Θηβας','=A5.251'),('shunem','J:Σουν','=A6.327'),
('rabbathmoba','J:Ραβαθ','X:פולמי, מסמכי מערת האיגרות'),('beersheba','J:Βηρσουβαι;J:Βηρσαβη','=A1.212'),('adasa','J:Αδασ','=A12.408'),
('meron','J:Μηρω','X:ארכאולוגיה'),('elusa','X:פולמי','=A14.18;X:פולמי'),('ethri','=B4.448','X:ארכאולוגיה'),('ethri',' הזיהוי עם Καφαρθα/כפר עתרא משוער.',''),
('sychar','N:Συχαρ','N:Συχαρ;M@Mishnah Menachot 10:2~עין סוכר'),('scythopolis','M:בית שאן','M@Mishnah Avodah Zarah 1:4~בית שאן'),
('gadara','M:גדר','X:משנה, ראש השנה א, ז (שזפר ראש גדר)'),('madaba','M:מידבא','=A13.397'),('zoara','M:צוער','=A14.18'),
('petra','M:הרקם','M@Mishnah Gittin 1:1~הרקם'),('hadid','J:Αδιδ','=B4.486,A13.392'),('gamala','M:גמלא','M@Mishnah Arakhin 9:6~גמלא'),
('samaga','=B1.63','=B1.63'),('esbus','J:Εσεβων','=A15.294,A13.397'),('jericho','P:Hiericunt','P:Hiericunt;M@Mishnah Pesachim 4:8~יריחו;N@לוקס 19:1'),
('bathyra','J:Βαθυρ','=A17.26'),('tabor','M:תבור','M@Mishnah Sheviit 5:9~תבור') ]
for a in X:
    try:r(*a)
    except Exception as e: print('!!',e)
F['b']+='''asamon|הר אסמון|Asamon|32.823,35.255|gl.lower|J|mount|4|C|=B2.511|"בלב הגליל מול ציפורי". לכאן ברחו המורדים מפני גאלוס ב־66.
capharecho|כפר עכו|Kapharekcho|32.955,35.163|gl.lower|J|village|4|C|=B2.573|מהמקומות שביצר יוספוס. מוצע בכפר יאסיף.
'''
F['a']+='''tzrifin|צריפין|Sariphaia|31.957,34.845|ju.lydda|J|village|4|C|M@Mishnah Menachot 10:2~צריפין|מגגות צריפין הובא פעם העומר, כשחרבה הארץ סביב.
'''
for f in F: open(f'src/sites_{f}.txt','w').write(F[f])
s=open('build_sites.py').read()
s=s.replace("""        elif p[1:2]==':' and""","""        elif p[1:2]=='@':
            k,q=p[0],p[2:];key,_,tx=q.partition('~')
            src={'M':Mp,'N':NT,'S':sb}.get(k)
            if k=='P':
                x=[a for a in pl if a.split('.')[2]==key]
                if not x: bad.append((id,'P@',key))
                oth.append(f"פליניוס, תולדות הטבע ה׳ {key}")
            elif key not in src or (tx and tx not in src[key]): bad.append((id,k+'@',q))
            elif k=='M':
                t,cv=key.rsplit(' ',1);c,v=cv.split(':');oth.append(f"משנה, {MN.get(t,t)} {heb(int(c))}, {heb(int(v))}")
            else: oth.append(('סטרבון ' if k=='S' else '')+key)
        elif p[1:2]==':' and""")
s=s.replace('''"Mishnah Taanit"''','''"Mishnah Ta'anit"''')
open('build_sites.py','w').write(s)
t=open('src/tractates.json').read().replace('"Mishnah Taanit"','"Mishnah Ta\'anit"');open('src/tractates.json','w').write(t)
