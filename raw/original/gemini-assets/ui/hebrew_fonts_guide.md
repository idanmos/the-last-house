מדריך גופנים עבריים למשחק "הבית האחרון" (ירושלים, שנת 66 לספירה)
מדריך זה מרכז 3 גופנים עבריים ברישיון פתוח המתאימים במיוחד לאסתטיקה של ירושלים בשלהי תקופת בית שני — כותרות חקוקות באבן, מגילות קלף, תפריטי משימות וטקסט ממשק (UI) קריא ונקי בתלת־ממד (Three.js / HTML Overlay).


________________


1. Frank Ruhl Libre (פרנק ריהל חופשי) — הבחירה הראשית לטקסטים, מגילות וכותרות היסטוריות
* שם הגופן המדויק: Frank Ruhl Libre
* עיצוב: יאנק יונטף (Fontef), עיבוד פתוח ומשופר לגופן הקלאסי של רפאל פרנק ואוטו ריהל (1908–1910).
* מקור והורדה: Google Fonts — Frank Ruhl Libre | מאגר קוד: github.com/fontef/frankruhllibre
* רישיון: SIL Open Font License 1.1 (OFL-1.1) — חופשי לשימוש מסחרי ולא־מסחרי, הטמעה באתרים, במשחקים ובחבילות הפצה (Netlify/WebGL), ללא צורך בתמלוגים.
* למה מתאים לירושלים 66 לספירה: סריף עברי קלאסי בעל קונטרסט אלגנטי וקריאות גבוהה במיוחד. תומך ב־7 משקלים (Variable Font, 300–900), כך שהוא מתפקד מעולה גם בכותרות דרמטיות בסגנון "המקדש והעיר" (700–900) וגם בטקסט רץ של יומן משימות ודיאלוגים (400–500).


________________


2. David Libre (דוד ליבר) — טקסט ממשק, תיאורי חפצים ודיאלוגים
* שם הגופן המדויק: David Libre
* עיצוב: מאיר סדן (בהשראת גופן "דוד" הקלאסי של איתמר דוד, בשיתוף Monotype ו־Google Fonts).
* מקור והורדה: Google Fonts — David Libre | מאגר קוד: github.com/meirsadan/david-libre
* רישיון: SIL Open Font License 1.1 (OFL-1.1) — חופשי לחלוטין לשימוש, הטמעה והפצה עצמית (self-hosting) במשחקים ובאתרים.
* למה מתאים לירושלים 66 לספירה: מבוסס על מסורת כתיבה עברית רשמית ובהירה עם תגים עדינים ומאוזנים. משקלים 400, 500 ו־700 מעניקים תחושת "ספר היסטוריה / כרוניקה עתיקה" בלי להכביד על העין בתיבות טקסט קטנות (HUD, תיאורי מקומות על המפה, שמות דמויות).


________________


3. Bona Nova (בונה נובה) — כותרות מונומנטליות ואלטרנטיבה דו־לשונית (עברית + לטינית/אנגלית)
* שם הגופן המדויק: Bona Nova
* עיצוב: אנדז'יי היידריך ומטאוש מחלסקי (2021).
* מקור והורדה: Google Fonts — Bona Nova
* רישיון: SIL Open Font License 1.1 (OFL-1.1) — חופשי לשימוש מלא והטמעה במשחקים.
* למה מתאים לירושלים 66 לספירה: גופן סריף פיסולי וחד בעל אופי רומי־קלאסי המתחבר בצורה טבעית לארכיטקטורה ההרודיאנית ולכתובות האבן של המאה ה־1. יתרון מרכזי: התאמה הרמונית מושלמת בין עברית לאנגלית/לטינית (כגון שמות לגיונות רומיים כמו Legio X Fretensis לצד כותרות בעברית).
חלופה מסורתית עם ניקוד וטעמים מלאים (לקטעי מגילות/מקורות):
* Taamey Frank CLM מתוך פרויקט קולמוס (Culmus) — מבוסס על פרנק ריהל עם תמיכה מלאה בניקוד וטעמי המקרא.
* שים לב לרישיון: גופני קולמוס מופצים לרוב תחת GNU GPL v2 (עם Font Exception) ולא OFL — יש לוודא את תנאי הרישיון של החבילה הספציפית לפני הטמעה בהפצה מסחרית.


________________


שילוב מהיר ב־HTML / CSS עבור Three.js UI
1. טעינה מ־Google Fonts (index.html)
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bona+Nova:wght@400;700&family=David+Libre:wght@400;500;700&family=Frank+Ruhl+Libre:wght@400;500;700;900&display=swap" rel="stylesheet">
2. הגדרות CSS מומלצות (ui.css)
:root {
  --font-title: 'Frank Ruhl Libre', 'Bona Nova', Georgia, serif;
  --font-body: 'David Libre', 'Frank Ruhl Libre', serif;
  --font-bilingual: 'Bona Nova', 'Frank Ruhl Libre', serif;
}


.hud-root {
  direction: rtl;
  font-family: var(--font-body);
  color: #2b1d0e; /* דיו חום־עתיק על קלף */
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
}


.hud-title,
.map-header {
  font-family: var(--font-title);
  font-weight: 700;
  letter-spacing: 0.02em;
  color: #3a2310;
  text-shadow: 0 1px 0 rgba(255, 245, 220, 0.65);
}


.quest-scroll-text {
  font-family: var(--font-body);
  font-weight: 400;
  line-height: 1.65;
  font-size: 1.05rem;
}


.roman-label {
  font-family: var(--font-bilingual);
  letter-spacing: 0.06em;
}
טיפים להטמעה אופטימלית במשחק
* הטמעה מקומית (Self-Hosting): להבטחת פעולה מהירה ואופליין ב־Netlify Drop, מומלץ להוריד קובצי .woff2 (דרך Google Fonts או @fontsource/frank-ruhl-libre ו־@fontsource/david-libre) ולהגדיר @font-face עם font-display: swap;.
* שימוש בטקסטורות Canvas ב־Three.js: לפני ציור טקסט עברי על CanvasTexture (שלטים, תוויות מפה), יש להמתין ל־await document.fonts.ready; כדי שהדפדפן יטען את הגופן לפני הרינדור.