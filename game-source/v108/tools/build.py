import json,re
S=json.load(open('strings.json'));d=json.load(open('en_map.json'))
for f in ['e1.txt','e2.txt','e3.txt','e4.txt']:
  for l in open(f):
    i,t=l.rstrip('\n').split('|',1);h=S[int(i)]
    if '|' in h: 
      for a,b in zip(h.split('|'),t.split('|')): d[a]=b
    elif h.startswith('">'): d[h[2:]]=t[2:]
    else: d[h]=t
# books and other sources
G={'א':1,'ב':2,'ג':3,'ד':4,'ה':5,'ו':6,'ז':7,'ח':8,'ט':9,'י':10,'כ':20,'ל':30,'מ':40,'נ':50,'ס':60}
num=lambda s:str(sum(G.get(c,0) for c in s))
W={'יוספוס, מלחמת היהודים':'Josephus, Jewish War','יוספוס, קדמוניות היהודים':'Josephus, Antiquities','יוספוס, חיי יוסף':'Josephus, Life','סטרבון':'Strabo','פליניוס, תולדות הטבע':'Pliny, Natural History','מתי':'Matthew','מעשי השליחים':'Acts','יוחנן':'John','לוקס':'Luke','מרקוס':'Mark','משנה':'Mishnah','מקרא':'Bible','ארכאולוגיה':'Archaeology',
'שמואל א':'1 Samuel','דברי הימים ב':'2 Chronicles','מלכים א':'1 Kings','ספר מקבים א':'1 Maccabees','עזרא':'Ezra','יהושע':'Joshua','שופטים':'Judges','נחמיה':'Nehemiah','דברים':'Deuteronomy','במדבר':'Numbers',
'מנחות':'Menahot','סוכה':'Sukkah','מידות':'Middot','נידה':'Niddah','ראש השנה':'Rosh Hashanah','פסחים':'Pesahim','מעשר שני':'Maaser Sheni','אבות':'Avot','מגילה':'Megillah','ערכין':'Arakhin','גיטין':'Gittin','בכורות':'Bekhorot','כלאיים':'Kilayim','סוטה':'Sotah','בבא מציעא':'Bava Metzia','שביעית':'Sheviit','יבמות':'Yevamot','חגיגה':'Hagigah','מכשירין':'Makhshirin','פאה':'Peah','תמיד':'Tamid','עבודה זרה':'Avodah Zarah','חלה':'Hallah','דמאי':'Demai','תענית':'Taanit',
'(יוסי בן יועזר איש צרידה)':'(Yose ben Yoezer of Zeredah)','(שזפר ראש גדר)':'(Shazpar, head of Gader)','אונומסטיקון של אוסביוס':"Eusebius's Onomasticon",'תלמוד ירושלמי':'Jerusalem Talmud','תלמוד':'Talmud','ותלמוד':'and Talmud','תוספתא':'Tosefta','(שיחין)':'(Shihin)','מסורת נוצרית מהמאה הרביעית':'fourth-century Christian tradition','מסורת':'tradition','יוסטינוס מרטיר, אפולוגיה א':'Justin Martyr, First Apology','כתובות נבטיות':'Nabatean inscriptions','כתובת נבטית משנת':'Nabatean inscription of the year','כתובת נבטית':'Nabatean inscription','כתובת מימי אגריפס':'inscription from the days of Agrippa','כתובות':'inscriptions','פולמי':'Ptolemy','מסמכי מערת האיגרות':'documents of the Cave of Letters','מסעות ימיים קדומים':'ancient sea itineraries','מסעות רומיים':'Roman itineraries','מקורות חז״ל':'rabbinic sources','"תרעלה"':'"Tarela"','ומטבעות':'and coins','מטבעות מאוחרים':'late coins',
'וארכאולוגיה':'and archaeology','ומקרא':'and Bible','ואונומסטיקון של אוסביוס':"and Eusebius's Onomasticon",'וכתובת':'and an inscription',
'מחצבה ובית מלאכה מהמאה הראשונה':'first-century quarry and workshop','מקוואות וכבשני חרס מהמאה הראשונה':'first-century ritual baths and pottery kilns','מגדל ומזח חשמונאיים־הרודיאניים':'Hasmonean-Herodian tower and quay','מגדל ומעלון סירות':'tower and boat ramp','בית כנסת מימי הבית השני':'Second Temple period synagogue','בית כנסת מהמאה הראשונה':'first-century synagogue','תחנה מהתקופות החשמונאית וההרודיאנית':'Hasmonean and Herodian station','בית מלאכה מימי הבית השני':'Second Temple period workshop','מגדל ותחנה':'tower and station','מקוואות שומרוניים':'Samaritan ritual baths','וילה הרודיאנית ומשק מבוצר':'Herodian villa and fortified farm','כפר ובית כנסת קדום':'village and early synagogue','מחצבת כלי אבן מהמאה הראשונה':'first-century stone vessel quarry','מקדש מימי הורדוס ואחריו':'temple from the days of Herod and after','מתחם מקדש מהמאה הראשונה':'first-century temple precinct','מקדש בעל שמין':'temple of Baal Shamin','מקדש נבטי קטן':'small Nabatean temple','מקדש נבטי':'Nabatean temple','מקדש אללאת':'temple of Allat','תחנה עם ארמון דרכים':'station with a roadside palace','אתר מתועד משלהי התקופה הרומית':'site recorded from the late Roman period','תקופה הלניסטית־רומית':'Hellenistic-Roman period'}
KW=sorted(W,key=len,reverse=True)
def src(s):
  for k in KW: s=re.sub(r'(?<![א-ת"(])'+re.escape(k)+r'(?![א-ת])',lambda m:'\0'+W[k]+'\0',s)
  s=s.replace('\0','')
  s=re.sub(r'(?<![א-ת])([א-ת]{1,2}(?:[׳״][א-ת]?)?), ([א-ת]{1,2})(?![א-ת])',lambda m:num(m[1])+':'+num(m[2]),s) # chapter, mishnah
  s=re.sub(r'([א-ת]+[׳״][א-ת]?) ([א-ת]+[׳״][א-ת]?)',lambda m:num(m[1])+':'+num(m[2]),s)
  s=re.sub(r'([א-ת]+[׳״][א-ת]?) (\d+)',lambda m:num(m[1])+'.'+m[2],s)
  s=re.sub(r'[א-ת]+[׳״][א-ת]?',lambda m:num(m[0]),s)
  return re.sub(r'^(Mishnah|Bible), (\S.*)',r'\1, \2',s)
bad=[]
for x in json.load(open('data.json')):
  if x[2]=='src':
    d[x[0]]=src(x[0])
    if re.search('[א-ת]',d[x[0]]): bad.append((x[0],d[x[0]]))
print('bad src',bad);
for k in ['ב־','כ־','· כ־','יום']: d.pop(k,None)
print([src(x) for x in ['משנה, אבות א, ד (יוסי בן יועזר איש צרידה)','מקרא, שמואל א י״ד','פליניוס, תולדות הטבע ה׳ 70','יוספוס, חיי יוסף 188','מקרא, דברי הימים ב כ״ח','משנה, ראש השנה א, ז (שזפר ראש גדר)']])
extra=json.load(open('extra.json')) if __import__('os').path.exists('extra.json') else {}
d.update(extra)
open('../gnew/lang_en.js','w').write('// Hebrew to English, used by lang.js\nwindow.__EN='+json.dumps(d,ensure_ascii=False,separators=(',',':'))+';\n');print(len(d))
