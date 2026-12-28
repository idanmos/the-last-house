# קיסריה, קיץ 66 לספירה

## מה ודאי (חפירות ויוספוס)
- **המקדש לרומא ולאוגוסטוס:** במה של כ-90 על 100 מ', 11.5 מ' מעל הים. בסיס המקדש 28.5 על 46.2 מ', עמודים קורינתיים של כ-22 מ', אבן כורכר מטויחת ולא שיש. לפי יוספוס עמדו בו פסל ענק של אוגוסטוס בדמות זאוס מאולימפיה, ופסל של רומא בדמות הרה מארגוס.
- **הנמל:** שובר גלים ראשי של כ-650 מ' וצפוני של כ-250 מ', רוחב 200 רגל, חציו שובר גלים וחציו חומה עם מגדלים וקמרונות. הכניסה מצפון, שלושה פסלים מכל צד, והמגדל הגדול הוא דרוסיון.
- **ארמון הנציב:** שני מפלסים, בריכה של 35 על 18 מ', חצר עליונה של 65 על 42 מ'.
- **ההיפודרום:** 301 על 50.3 מ', מושבים במזרח ובדרום, 12 שורות ובמת כבוד באמצע.
- **התיאטרון:** קוטר של כ-90 מ', רצפת טיח צבועה.
- **רחובות וחומות:** מבני מגורים של 65 על 95 מ', רחובות מכורכר כתוש, שער צפוני בין שני מגדלים עגולים.
- **הסיפור (מלחמת היהודים ב', 284-292):** בית הכנסת, המגרש שליד, בתי המלאכה, המעבר הצר והקרבת הציפורים.
- **הושמט בכוונה, כי נבנה אחר כך:** ההיפודרום המזרחי, רחוב העמודים משיש, אמת המים של אדריאנוס, ארמון הנציב הפיננסי.

## מה משוער
- מקום בית הכנסת והתוכנית שלו (לפי גמלא ומגדל). לא נמצא בחפירות מהתקופה הזאת.
- מקום השוק, רוחב הרחובות, החומה המזרחית, חזיתות הבתים ומספרם (כ-790).
- גובהי הרציף, התיאטרון והארמון; צורת במת השיפוט; תוכניות החדרים.
- מקומו ומראהו של דרוסיון, מספר המגדלים, אילו פסלים עמדו בכניסה.
- מספר השורות בתיאטרון, הבמה והדגם הצבוע; גג המחסנים; המדרגות המזרחיות של הבמה.
- מצב הנמל ב-66: אין תיעוד. בנינו אותו שלם. תיארוך תעלה א' של אמת המים שנוי במחלוקת.

## מקורות
Porath, NEAEHL "Caesarea"; Patrich 2011; Stabler 2002; ROMACONS 2005; JMSE 2025 13(5) 940; Josephus, War 1.408-415, 2.284-292, 2.457, Ant. 15.331-341.

## For the publishing thread
Base: game/src of v112 with /mnt/project-files/north/north.patch and north/land. Then:
1. `cd game && patch -p1 < /mnt/project-files/caesarea/hooks/hooks.patch` (files.json, index.html, avenue.js, light-volume.js, main.js, save-and-settings.js, new engine/sites/baked.js).
2. Copy `game/assets/baked/` into assets/ (12 files; rock.txt is shared with Masada).
3. In assets/land/sites.json replace the caesarea row by `hooks/sites-row.json`.
4. `node build.mjs`. New files in the build: 13 (the 12 and baked.js). The tested build has 478 files.
- Direct link: `?at=caesarea` (the quay). `?baked=0` turns the drawn sites off.
- What the hooks do: `t:'g'` colliders (walking grid), `__avenue.guests` (standing people, colours from npcDress), the eye opens in dark halls (`__baked.openAt`), and lvU[4] darkens people in dark halls.
- When data changes, run build/mkjs.py again: it puts a new version number on the data files.

## Checks
- Triangles per frame at the market, software drawing: desktop 1.33 M against 2.25 M in the Jerusalem market; phone view 0.50 M against 0.90 M. Page memory on phone view 347 MB against 326 MB.
- Ten walks from the quay (temple, synagogue, market, theatre, palace pool, hippodrome tribunal, three gates, harbour end), up to 940 m, with the game's own floor and wall rules: no blocked step (build/walk.js). The other places are reached on the walking grid (build/route.py).
- tests/game-tests.js on v112 + north + this package: 10 of 10. After that run only the tint of the light in dark rooms changed in baked.js; it was looked at in the synagogue and on the quay, no errors. The seven chapters of the revolt were not run.
- Not measured: a real iPhone.

## Rebuild
`build/` holds the generator (python3 gen.py, about a minute), then ../game-source/baked-sites/README.md. extra2.py: people and lamps. mkjs.py: caesarea.js.

## The theatre (28 December)
`build/theatre.mjs` holds its shape: seats, stairs, gallery, roof, outer wall and side courts, three times over (near, middle, far), each closed in itself. `gen.py` takes it in with the kinds 7, 5 and 6, and `tools/pack.mjs` never makes these lighter, because that tears thin curved walls. Use the same kinds for any other curved building. To change the theatre alone: `build/theatre/theatre.sh` (about 4 minutes, four data files change; from a clean copy the result was equal byte for byte). It needs the finished mesh of the whole site, which a full build leaves behind. After a full build of the site run it too: it traces the light of the middle and far version in their own scenes.
