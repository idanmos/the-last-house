# מפת הארץ, 66 לספירה
- `data/sites.csv`, `sites.json`: 332 אתרים (WGS84, גובה, שיוך, אוכלוסייה, ודאות A/B/C, מקורות).
- `data/units.json`, `regions.json`, `routes.json`, `rivers.json`, `water.json`: רשימות GeoJSON Features. עטיפה: `{"type":"FeatureCollection","features":[...]}`.
- `data/extra.json`: 196 אתרי Pleiades שלא נבדקו פרטנית. `lost.json`: מקומות שמקומם אבד.
- `src/`: מקורות הנתונים והסקריפטים. סדר: dem, hydro, build_sites, geo2, units, tiles, pack. `hydro.py` דורס את אגם החולה שצויר ידנית ב־water.npy, ששמור ב־src/water.npz.
- משוער: גבולות, תוואי דרכים, מפלס ים המלח (−395 מ').
- הפניות ליוספוס, פליניוס, סטרבון, הברית החדשה והמשנה נבדקו מול הטקסט. הפניות אחרות לא.
- רישיונות: Pleiades CC BY 3.0; Perseus CC BY-SA; Copernicus GLO-30 © DLR/Airbus, EU/ESA; Leaflet BSD-2.
