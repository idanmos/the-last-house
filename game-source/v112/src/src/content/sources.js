// sources.js
'use strict';
const sourceNotes=[
 [
  "הרחוב המדורג בעיר דוד",
  "https://hadashot.iaa.org.il/Report_Detail_Eng.aspx?id=26274&previewit=TrUe"
 ],
 [
  "העיר התחתונה ועמק הטירופויון",
  "https://www.megalim.org.il/wp-content/uploads/2016/12/A-New-Look-at-the-Lower-City-of-Jerusalem-in-the-end-of-the-Second-Temple-Period.pdf#page=3"
 ],
 [
  "מלחמת היהודים, ספר ה׳",
  "https://penelope.uchicago.edu/josephus/war-5.html"
 ],
 [
  "החומה השלישית במגרש הרוסים",
  "https://publications.iaa.org.il/atiqot/vol111/iss1/6/"
 ],
 [
  "השלבים של קשת וילסון",
  "https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0233307"
 ],
 [
  "רחוב סמוך לפינה הדרום־מערבית של הר הבית",
  "https://publications.iaa.org.il/ha-esi/vol138/iss1/3/"
 ],
 [
  "תעלת הניקוז שמתחת לרחוב",
  "https://hadashot.iaa.org.il/Report_Detail_Eng.aspx?id=1884"
 ],
 [
  "דרך העלייה לרגל והבריכה שבדרום",
  "https://link.springer.com/article/10.1007/s12520-024-02079-1"
 ],
 [
  "שילוח או בריכת שלמה",
  "https://publications.iaa.org.il/atiqot/vol113/iss1/3/"
 ],
 [
  "החפירות החדשות בברכת אל־חמרה",
  "https://cityofdavid.org.il/hamra/"
 ],
 [
  "בריכות בית חסדא",
  "https://www.academia.edu/22894959/The_Excavations_at_the_Bethesda_Pool_in_Jerusalem_Preliminary_Report_on_a_Project_of_Stratigraphic_and_Structural_Analysis_Text"
 ],
 [
  "הפסיפסים ברובע ההרודיאני",
  "https://hadashot.iaa.org.il/Report_Detail_Eng.aspx?id=539"
 ],
 [
  "חותמת אבן ועיטור טיח ביתי",
  "https://publications.iaa.org.il/atiqot/vol121/iss1/7/"
 ],
 [
  "חפירות ליד השער המשולש",
  "https://publications.iaa.org.il/atiqot/vol85/iss1/9/"
 ],
 [
  "משנה, מידות ד׳ ז׳",
  "https://he.wikisource.org/wiki/%D7%9E%D7%A9%D7%A0%D7%94_%D7%9E%D7%99%D7%93%D7%95%D7%AA_%D7%93_%D7%96"
 ],
 [
  "משנה, מידות ב׳ ב׳",
  "https://he.wikisource.org/wiki/%D7%9E%D7%A9%D7%A0%D7%94_%D7%9E%D7%93%D7%95%D7%AA_%D7%91_%D7%91"
 ],
 [
  "משנה, ברכות ט׳ ה׳",
  "https://www.sefaria.org/Mishnah_Berakhot.9.5?lang=bi"
 ],
 [
  "משנה, כלים א׳ ט׳",
  "https://he.wikisource.org/wiki/%D7%9E%D7%A9%D7%A0%D7%94_%D7%9B%D7%9C%D7%99%D7%9D_%D7%90_%D7%98"
 ],
 [
  "שולחן המידות ומשקולות אבן",
  "https://cityofdavid.org.il/en/mahane/"
 ],
 [
  "שבר אבן עם רשימת שמות וסכומים",
  "https://publications.iaa.org.il/atiqot/vol110/iss1/7/"
 ],
 [
  "הבמה המדורגת שעל הרחוב",
  "https://publications.iaa.org.il/atiqot/vol120/iss1/7/"
 ],
 [
  "כתובת תאודוטוס",
  "https://image-database.nes.lsa.umich.edu/items/show/196"
 ],
 [
  "בתי היוצר ממערב לעיר",
  "https://publications.iaa.org.il/iaareports/85/"
 ],
 [
  "סירי בישול בירושלים הרומית הקדומה",
  "https://publications.iaa.org.il/atiqot/vol112/iss1/5/"
 ],
 [
  "ממצאים מתעלת הניקוז",
  "https://cityofdavid.org.il/channel-discoveries/"
 ],
 [
  "תושבי העיר התחתונה דרך שרידי בעלי חיים",
  "https://cris.tau.ac.il/en/publications/the-faunal-evidence-from-early-roman-jerusalem-the-people-behind-/"
 ],
 [
  "לבוש וחפצים אישיים בעולם היהודי הרומי",
  "https://www.posenlibrary.com/guide/early-jewish-dress-and-adornment"
 ],
 [
  "אבן בית התקיעה",
  "https://www.imj.org.il/en/node/6580950"
 ],
 [
  "משנה, ערכין ב׳ ג׳",
  "https://he.wikisource.org/wiki/%D7%9E%D7%A9%D7%A0%D7%94_%D7%A2%D7%A8%D7%9B%D7%99%D7%9F_%D7%91_%D7%92"
 ],
 [
  "אספקת המים לירושלים הקדומה",
  "https://pmc.ncbi.nlm.nih.gov/articles/PMC12271988/"
 ],
 [
  "הקדרון כנחל אכזב",
  "https://www.gov.il/BlobFolder/aboutoffice/about_water_authority/he/%D7%93%D7%95%D7%97%20%D7%A4%D7%A2%D7%99%D7%9C%D7%95%D7%AA%20%D7%94%D7%A8%D7%A9%D7%95%D7%AA%20%D7%94%D7%9E%D7%9E%D7%A9%D7%9C%D7%AA%D7%99%D7%AA%20%D7%9C%D7%9E%D7%99%D7%9D%20%D7%95%D7%9C%D7%91%D7%99%D7%95%D7%91%20%D7%9C%D7%A9%D7%A0%D7%AA%202023%20-%20%D7%A0%D7%98%D7%A2%D7%9F%20%D7%9E%D7%97%D7%93%D7%A9%20%28%D7%9E%D7%95%D7%A0%D7%92%D7%A9%29.pdf#page=50"
 ],
 [
  "בית חווה בגבעה הצרפתית",
  "https://publications.iaa.org.il/atiqot/vol54/iss1/3/"
 ],
 [
  "חוות ומתקנים מצפון לירושלים",
  "https://publications.iaa.org.il/atiqot/vol54/iss1/4/"
 ],
 [
  "מערת קבורה בהר הזיתים",
  "https://publications.iaa.org.il/cgi/viewcontent.cgi?article=2154&context=atiqot#page=4"
 ],
 [
  "דגם ירושלים במוזיאון ישראל",
  "https://www.imj.org.il/ar/node/104"
 ],
 [
  "ארמון הורדוס והקישלה",
  "https://www.tod.org.il/en/event/herods-palace-and-the-kishle-2/"
 ],
 [
  "מחצבה ומערה לייצור כלי קירטון בהר הצופים",
  "https://publications.iaa.org.il/atiqot/vol113/iss1/9/"
 ],
 [
  "השלבים השונים מצפון לעיר",
  "https://publications.iaa.org.il/atiqot/vol80/iss1/9/"
 ],
 [
  "נגד אפיון, ספר ב׳, סעיפים 103 עד 107",
  "https://www.posenlibrary.com/entry/temple-courts"
 ],
 [
  "מבנה הסעודה והמזרקה למרגלות הר הבית",
  "https://publications.iaa.org.il/atiqot/vol119/iss1/12/"
 ],
 [
  "במדבר ט״ו, ל״ח · פתיל תכלת",
  "https://www.sefaria.org/Numbers.15.38?lang=he"
 ],
 [
  "דברים כ״ב, י״ב · ארבע כנפות",
  "https://www.sefaria.org/Deuteronomy.22.12?lang=he"
 ]
];
const placeNotes=[[16, 3, 35], [15, 18, 3, 39], [5, 16, 17, 28], [3, 6, 28], [14, 16], [1, 2, 6, 7, 8], [8, 9, 10], [12, 13, 35], [36, 3], [3, 38], [15, 18, 39, 29], [2, 3, 35], [31, 34], [32, 33], [34, 3], [12, 13, 30], [19, 20, 21], [12], [11, 30], [11, 30], [11, 30], [23, 24, 26], [27, 41, 42, 22], [5, 6], [40, 5, 30], [21, 25], [1, 2, 7], [37, 38, 4], [5, 12, 27]];

function roomSources(i){
 const area=$('placeRefs');area.replaceChildren();
 for(let k of placeNotes[i]||[]){
  const [title,url]=sourceNotes[k-1],el=document.createElement('a');
  el.href=url;el.target='_blank';el.rel='noopener noreferrer';el.textContent=title+' ↖';area.append(el)
 }
 $('refDrawer').open=false
}

placeNotes.push([32,34],[32,34],[34],[3,16,35],[3,16,28],[1,2,6,7],[1,2,8],[3,15,18],[3,14],[3,16],[3,32],[32,34],[32,34],[3,16],[1,2,8],[3,38],[3,36],[3,15,18],[3,16,35],[3,16],[3,32],[3,16],[32,34]);
// Append without changing the earlier source IDs in journals or place notes.
function citePlaces(title,url,places){
 const id=sourceNotes.push([title,url]);
 for(const i of places)placeNotes[i].push(id)
}
citePlaces('משנה, שקלים ו׳ ג׳ · הפשפשים','https://www.sefaria.org/Mishnah_Shekalim.6.3?lang=he',[0,1]);
citePlaces('משנה, מידות ב׳ ו׳ · כלי השיר','https://www.sefaria.org/Mishnah_Middot.2.6?lang=he',[0]);
citePlaces('מכון המקדש · איורי עזרת הנשים','https://templeinstitute.org/illustrated-tour-the-womens-court/',[0,1]);
citePlaces('תבליט מודרני · Copernicus GLO-30','https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM',[11,12,13,14,29,30,31]);
citePlaces('נתוני גובה להשוואה · Terrain Tiles','https://registry.opendata.aws/terrain-tiles/',[11,12,13,14,29,30,31]);
citePlaces('מקורות לדגמי התלת־ממד ולפני השטח','credits.txt',[11,12,13,14,22]);
citePlaces('כתובת תאודוטוס · יוונית ולינת אורחים בירושלים','https://image-database.nes.lsa.umich.edu/items/show/196',[6,16,22,23]);
citePlaces('בבא מציעא כ״ח ע״ב · מסורת אבן הטוען','https://www.sefaria.org/Bava_Metzia.28b?lang=he',[5,16,25]);
citePlaces('מעשי השליחים ב׳ · עולי רגל מן התפוצות','https://bible.usccb.org/bible/acts/2',[0,4,16,23]);
citePlaces('יוסף בן מתתיהו · מלחמת היהודים ב׳, ימי פלורוס','https://penelope.uchicago.edu/Josephus/war-2.html',[7,8,22]);
citePlaces('אונסק״ו · הנבטים ודרך הבשמים בנגב','https://whc.unesco.org/en/list/1107/',[22,23]);

// =========================================================================
// AAA SYSTEMS MODULE (Stages A-D: Artifacts, Compass, Weather, Cinema,
// Mobile Inertia/Share, Auto-Save, Living Crowd Greetings, Title Screen)
// =========================================================================
// === SUPER-AAA v20 ===

