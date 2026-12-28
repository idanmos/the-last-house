import json,sys
p=sys.argv[1]; d=json.load(open(p))
H={'bethlehem':60,'bh_upper':30,'bh_lower':30,'gibeon':50,'bethphage':25,'bethany':40,'jericho_pal':0,'temple':0,'herodium':40}
for s in d['sites']:
    s['houses']=H.get(s['id'],0)
d['regions']=[
 {"id":"bethhoron","he":"מעלה בית חורון וגבעון","en":"Beth Horon ascent and Gibeon"},
 {"id":"jericho","he":"הר הזיתים ודרך יריחו","en":"Mount of Olives and the Jericho road"},
 {"id":"herodium","he":"בית לחם והרודיון","en":"Bethlehem and Herodium"},
 {"id":"hebron","he":"הר חברון","en":"Hebron hills"},
 {"id":"benjamin","he":"הרי בנימין וגופנה","en":"Benjamin hills and Gophna"},
 {"id":"samaria","he":"שומרון","en":"Samaria"},
 {"id":"desert","he":"מדבר יהודה וים המלח","en":"Judean desert and Dead Sea"},
 {"id":"jordan","he":"בקעת הירדן","en":"Jordan valley"},
 {"id":"shephelah","he":"השפלה ולוד","en":"Shephelah and Lydda"}]
W='Josephus, War'
add=[
# id, region, type, houses, he, en, lat, lon, note66, src
("tekoa","herodium","village",40,"תקוע","Tekoa",31.6353,35.2189,"כפר רועים בשולי המדבר, עירו של עמוס","Amos 1:1; "+W+" 4.518"),
("hebron","hebron","town",250,"חברון","Hebron",31.5245,35.1100,"עיר עתיקה סביב מתחם המכפלה","Genesis 23; "+W+" 4.529-533"),
("machpelah","hebron","monument",0,"מערת המכפלה","Cave of Machpelah",31.5247,35.1107,"המתחם ההרודיאני הבנוי מעל המערה","Genesis 23"),
("mamre","hebron","monument",0,"אלוני ממרא","Mamre",31.5640,35.1060,"מתחם הרודיאני סביב האלה; יריד ומקום פולחן","Genesis 18; "+W+" 4.533"),
("halhul","hebron","village",50,"חלחול","Halhul",31.5800,35.0990,"כפר על דרך ההר","Joshua 15:58"),
("bethzur","hebron","village",20,"בית צור","Beth Zur",31.5893,35.0950,"מבצר חשמונאי לשעבר, כפר קטן","1 Maccabees 4:29"),
("juttah","hebron","village",50,"יוטה","Juttah",31.4470,35.0920,"כפר כוהנים מסורתי בדרום ההר","Joshua 21:16"),
("ziph","hebron","village",30,"זיף","Ziph",31.4840,35.1290,"כפר על גבעה בשולי המדבר","1 Samuel 23:14"),
("carmel","hebron","village",40,"כרמל","Carmel",31.4240,35.1350,"כפר בדרום ההר, מקום נבל ואביגיל","1 Samuel 25"),
("eshtemoa","hebron","village",50,"אשתמוע","Eshtemoa",31.4000,35.0670,"כפר יהודי גדול בדרום הר חברון","Joshua 21:14"),
("emmaus","shephelah","town",150,"אמאוס","Emmaus",31.8390,34.9890,"בירת נפה למרגלות ההר","Luke 24:13; "+W+" 3.55"),
("lydda","shephelah","town",300,"לוד","Lydda",31.9510,34.8950,"בירת נפה; גאלוס שרף אותה בסתיו 66","Acts 9:32; "+W+" 2.515"),
("modiin","shephelah","village",40,"מודיעין","Modi'in",31.9300,35.0150,"כפר החשמונאים וקבריהם","1 Maccabees 2:1; 13:27-30"),
("hadid","shephelah","village",40,"חדיד","Adida",31.9670,34.9370,"כפר מבוצר בשפלה","1 Maccabees 12:38"),
("antipatris","shephelah","town",150,"אנטיפטריס","Antipatris",32.1050,34.9300,"עיר שבנה הורדוס; עד כאן נרדף צבא גאלוס","Acts 23:31; "+W+" 1.417; 2.554"),
("rantis","shephelah","village",40,"רמתיים (רנתיס)","Arimathea (Rantis)",32.0236,35.0170,"כנראה רמתיים־צופים, עירו של יוסף מרמתיים","Luke 23:51"),
("betogabris","shephelah","village",60,"בית גוברין","Beth Govrin",31.6100,34.8970,"כפר ליד מרשה החרבה",""),
("kiriathjearim","bethhoron","village",40,"קריית יערים","Kiriath Jearim",31.8070,35.1080,"כפר על הדרך לאמאוס, מקום ארון הברית","1 Samuel 7:1"),
("motza","bethhoron","village",25,"מוצא","Motza",31.7950,35.1630,"כפר בעמק; ערבות לסוכות נלקחו משם","Mishnah Sukkah 4:5"),
("einkerem","bethhoron","village",30,"עין כרם","Ein Kerem",31.7680,35.1590,"כפר במעיין ממערב לעיר","Jeremiah 6:1"),
("ramah","benjamin","village",30,"הרמה","Ramah",31.8500,35.2310,"כפר על דרך ההר","Jeremiah 31:15"),
("anathoth","benjamin","village",30,"ענתות","Anathoth",31.8110,35.2610,"כפר כוהנים, עירו של ירמיהו","Jeremiah 1:1"),
("geba","benjamin","village",30,"גבע","Geba",31.8580,35.2610,"כפר מעל ואדי סוויניט","1 Samuel 14"),
("michmash","benjamin","village",30,"מכמש","Michmash",31.8730,35.2760,"כפר מעבר למעבר מכמש","1 Samuel 14:4-5"),
("mizpah","benjamin","ruin",0,"המצפה (תל א־נצבה)","Mizpah (Tell en-Nasbeh)",31.8870,35.2160,"תל נטוש ליד דרך ההר","1 Samuel 7"),
("bethel","benjamin","village",60,"בית אל","Bethel",31.9300,35.2380,"כפר על דרך ההר, מקום חלום יעקב","Genesis 28; "+W+" 4.551"),
("ephraim","benjamin","village",40,"אפרים (עפרה)","Ephraim (Ophrah)",31.9550,35.3000,"כפר בשולי המדבר","John 11:54; "+W+" 4.551"),
("gophna","benjamin","town",120,"גופנה","Gophna",31.9640,35.2150,"בירת נפה","Josephus, War 3.55"),
("thamna","benjamin","town",100,"תמנה","Thamna",32.0090,35.1150,"בירת נפה","Josephus, War 3.55"),
("shiloh","benjamin","village",30,"שילה","Shiloh",32.0560,35.2890,"כפר על התל של משכן שילה","Joshua 18:1"),
("lebonah","samaria","village",30,"לבונה","Lebonah",32.0700,35.2380,"כפר על דרך ההר צפונה","Judges 21:19"),
("acraba","samaria","town",100,"עקרבה","Acraba",32.1270,35.3430,"בירת נפה בגבול יהודה ושומרון","Josephus, War 3.55"),
("sebaste","samaria","city",400,"סבסטי","Sebaste",32.2760,35.1950,"העיר של הורדוס, עם מקדש לאוגוסטוס","Josephus, War 1.403"),
("augusteum","samaria","monument",0,"מקדש אוגוסטוס","Temple of Augustus",32.2770,35.1910,"מקדש על הפודיום בפסגת סבסטי","Josephus, War 1.403"),
("gerizim","samaria","ruin",0,"הר גריזים","Mount Gerizim",32.2000,35.2730,"חורבות המקדש השומרוני; מקום תפילה","John 4:20; "+W+" 3.307-315"),
("ebal","samaria","hill",0,"הר עיבל","Mount Ebal",32.2330,35.2730,"מול הר גריזים","Deuteronomy 27"),
("sychar","samaria","village",60,"סוכר","Sychar",32.2200,35.2930,"כפר שומרוני ליד באר יעקב","John 4:5"),
("jacobswell","samaria","monument",0,"באר יעקב","Jacob's Well",32.2090,35.2850,"באר בעמק שכם","John 4:6"),
("balata","samaria","ruin",0,"שכם העתיקה (תל בלאטה)","Old Shechem (Tell Balata)",32.2133,35.2817,"תל חרב מאז הורקנוס","Genesis 12:6"),
("mabartha","samaria","village",60,"מברתא","Mabartha",32.2190,35.2600,"הכפר בעמק שכם לפני ייסוד ניאפוליס","Josephus, War 4.449"),
("tirzah","samaria","ruin",0,"תרצה (תל אל־פרעה)","Tirzah",32.2870,35.3370,"תל נטוש מעל ואדי פרעה","1 Kings 16"),
("thebez","samaria","village",40,"תבץ","Thebez",32.3220,35.3700,"כפר בצפון־מזרח השומרון","Judges 9:50"),
("koreae","jordan","village",30,"קוריאי","Koreae",32.1390,35.4390,"כפר בכניסה ליהודה מבקעת הירדן","Josephus, War 1.134; 4.449"),
("alexandrium","jordan","fortress",0,"אלכסנדריון (סרטבה)","Alexandrium",32.0960,35.4580,"מבצר חשמונאי והרודיאני על פסגה","Josephus, War 1.134; 1.308"),
("phasaelis","jordan","village",60,"פצאליס","Phasaelis",32.0400,35.4400,"עיירה ומטעי תמרים שייסד הורדוס","Josephus, War 1.418"),
("archelais","jordan","village",50,"ארכלאיס","Archelais",31.9930,35.4630,"כפר תמרים שייסד ארכלאוס","Josephus, Antiquities 17.340"),
("doq","jericho","fortress",0,"מבצר דוק","Doq fortress",31.8820,35.4340,"מבצר חשמונאי מעל יריחו","1 Maccabees 16:15"),
("jericho_town","jericho","town",150,"יריחו","Jericho",31.8550,35.4420,"עיר תמרים ואפרסמון, בירת נפה","Josephus, War 4.459-475"),
("hyrcania","desert","fortress",0,"הורקניה","Hyrcania",31.7360,35.3330,"מבצר במדבר","Josephus, War 1.161; 1.364"),
("qumran","desert","settlement",12,"קומראן","Qumran",31.7410,35.4590,"יישוב מבודד ליד ים המלח, פעיל עד 68",""),
("feshkha","desert","village",3,"עין פשחה","Ein Feshkha",31.7110,35.4570,"חווה ומעיין ליד קומראן",""),
("engedi","desert","village",80,"עין גדי","En Gedi",31.4610,35.3880,"כפר אפרסמון ותמרים, בירת נפה","Josephus, War 3.55; 4.402"),
("masada","desert","fortress",0,"מצדה","Masada",31.3156,35.3536,"מבצר הורדוס; המורדים כבשו אותו ב־66","Josephus, War 2.408; 7.280-303"),
]
for i in add:
    k=dict(zip(['id','region','type','houses','he','en','lat','lon','note66','src'],i))
    if not k['src']: del k['src']
    d['sites'].append(k)
d['roads']+= [
 {"id":"r_ridge_s","he":"דרך ההר דרומה","en":"Ridge road south","path":[[31.7044,35.2077],[31.672,35.170],[31.640,35.137],[31.600,35.105],[31.5800,35.0990],[31.5245,35.1100]]},
 {"id":"r_ridge_n","he":"דרך ההר צפונה","en":"Ridge road north","path":[[31.905,35.218],[31.9300,35.2380],[31.960,35.250],[32.000,35.262],[32.0700,35.2380],[32.120,35.250],[32.170,35.265],[32.2190,35.2600],[32.245,35.230],[32.2760,35.1950]]},
 {"id":"r_gophna","he":"אל גופנה","en":"To Gophna","path":[[31.9300,35.2380],[31.9640,35.2150]]},
 {"id":"r_emmaus","he":"דרך אמאוס","en":"Emmaus road","path":[[31.7816,35.2300],[31.7950,35.1630],[31.8070,35.1080],[31.820,35.050],[31.8390,34.9890],[31.900,34.940],[31.9510,34.8950]]},
 {"id":"r_bethhoron_w","he":"מבית חורון ללוד","en":"Beth Horon to Lydda","path":[[31.8932,35.0838],[31.915,35.040],[31.9300,35.0150],[31.9670,34.9370],[31.9510,34.8950]]},
 {"id":"r_antipatris","he":"מלוד לאנטיפטריס","en":"Lydda to Antipatris","path":[[31.9510,34.8950],[32.030,34.910],[32.1050,34.9300]]},
 {"id":"r_valley","he":"דרך הבקעה","en":"Jordan valley road","path":[[31.8550,35.4420],[31.9930,35.4630],[32.0400,35.4400],[32.1390,35.4390]]},
 {"id":"r_engedi","he":"דרך ים המלח","en":"Dead Sea shore path","path":[[31.8550,35.4420],[31.7410,35.4590],[31.7110,35.4570],[31.600,35.440],[31.4610,35.3880],[31.3156,35.3536]]},
 {"id":"r_acraba","he":"מיריחו לעקרבה ולשכם","en":"Jericho to Acraba and Shechem","path":[[31.8550,35.4420],[31.950,35.400],[32.050,35.370],[32.1270,35.3430],[32.180,35.300],[32.2190,35.2600]]},
]
json.dump(d,open(p,'w'),ensure_ascii=False,indent=1)
print(len(d['sites']),'sites',len(d['roads']),'roads')
