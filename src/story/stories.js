'use strict';
// Stories of the land outside the city. They run on the steps of missions.js (__mission).
// The setting of each comes from a source named on its last page. The people and what they say are invented.
(() => {
const M = window.__mission, P = window.__prog, KEY = 'house.stories'; let done = {}; try { done = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
const { flood, ring, pick, npc, meet, ask, tell, doAt, reach, fight, sneak, unwatch, haul, stroke, say, wait, until, setMark: mark, prop, gone, lit, dist } = M;
const spot = (R = 34, n = 6, r = 11, from = 0.4) => { const free = flood(R); return { free, at: ring(free, n, r, from) }; };
const rush = (who, job) => Promise.race([job.then(() => false), M.sighted()]);
// One question with one right answer; a wrong one can be tried again
async function persuade(n, label, q, a, ok, yes, no) {
  for (;;) { let r = -1; await meet(n, label, async () => { r = await ask(n, q, a); if (r < 0) return false; await ask(n, r === ok ? yes : no, ['המשך']); return true; }); if (r === ok) return P.add('speech', 6); await wait(0.5); }
}
async function choose(n, label, q, a, replies) { let pickd = 0; await meet(n, label, async () => { const r = await ask(n, q, a); if (r < 0) return false; pickd = r; await ask(n, replies[r], ['המשך']); return true; }); return pickd; }

window.__storyTools = { rush, persuade, choose };
const S = window.__storyList = [
  { id: 'tithe', site: 'gophna', title: 'המעשר של העניים', where: 'גופנה', hour: 9, src: 'יוספוס, קדמוניות היהודים כ׳ 181, 206', brief: 'עבדים של משפחות הכוהנים הגדולים לוקחים את המעשר מן הגרנות בכוח.',
    truth: 'יוסף בן מתתיהו מספר שכוהנים גדולים שלחו עבדים אל הגרנות לקחת את המעשר, הכו את מי שסירב, וכוהנים עניים מתו ברעב.',
    async play() {
      const { free, at } = spot(), zadok = npc(at[0], 'local', { name: 'צדוק, כוהן עני', appearance: 21 });
      await meet(zadok, 'דברו עם הכוהן העני', (n) => tell(n, 'שלום לך. אני כוהן, אבל אל תחפש כאן זהב. המעשר הוא כל מה שיש לנו לאכול.', 'הבוקר באו עבדי בית חנן עם מקלות ולקחו אותו מן הגורן. שני שקים שלי עומדים אצלם בקצה הכפר. אני זקן מדי.'));
      const sacks = pick(free, zadok.x + 24, zadok.z + 10, [zadok], 6); prop('sack', sacks).position.y -= 1.28; const b = ring(free.filter((f) => dist(f, sacks) < 14), 4, 7), g = [0, 1].map((i) => npc(b[i * 2] || sacks, 'local', { group: 'bandit', beat: [b[i * 2] || sacks, b[i * 2 + 1] || at[2]], speed: 1 }));
      let seen = false; sneak(g);
      if (await rush('', doAt('ספרו את השקים בלי שיראו אתכם', 'ספירה', sacks, 2.5))) seen = true; unwatch();
      if (!seen) { P.add('stealth', 12); say('שמעון', 'שמות הבעלים עוד כתובים על השקים. זו גניבה, לא מעשר.'); }
      const boss = npc(pick(free, p.x + 3, p.z + 2, [sacks]), 'local', { name: 'ממונה מטעם בית חנן', group: 'publican' });
      await persuade(boss, 'הממונה עוצר אתכם', seen ? 'ראו את מי תפסנו ליד השקים. מה יש לך לומר?' : 'מי אתה, ומה אתה עושה כאן?', ['אתה עבד. תזוז.', 'על השקים כתובים שמות. אקרא אותם בקול בשוק, ונראה מה יאמר על כך האדון שלך.', 'כמה כסף אתה רוצה?'], 1, 'קח. אבל אם ישאלו, לא ראיתי אותך.', 'אני שומע דברים כאלה כל יום. מי יעצור אותי?');
      g.forEach(gone); await haul(sacks, { x: zadok.x, z: zadok.z, y: zadok.y }, 2, 'השיבו את השקים', { kind: 'sack', up: 'הרמת השק', down: 'הנחת השק' });
      const r = await choose(zadok, 'דברו עם צדוק', 'יש כאן יותר ממה שלקחו ממני. שק אחד הוא של שכנים. מה נעשה?', ['לחלק לכל הכוהנים העניים בכפר.', 'קח הכול. סבלת מספיק.', 'להשאיר חלק לי, על הטרחה.'], ['כך צריך. אזכיר את שמך בברכה.', 'אקח את שלי, ואת השאר אחזיר בלילה. אני עוד כוהן.', 'גם אתה, אם כן. קח.']);
      P.rep('people', [10, 6, -4][r]); P.rep('priests', [4, 2, -2][r]); if (r === 2) P.pay(8); return ['שקי המעשר חולקו בין הכוהנים העניים.', 'שקי המעשר חזרו לצדוק.', 'שקי המעשר חזרו, ולקחתם מהם שכר.'][r];
    } },

  { id: 'rope', site: 'gibeon', title: 'החבל שנחתך', where: 'גבעון', hour: 7.5, src: 'מקרא, ירמיהו מ״א 12; ארכאולוגיה', brief: 'מישהו חתך בלילה את חבל הבור, וכל הכפר מחפש אשם.',
    truth: 'בריכת המים החצובה של גבעון נחפרה בידי ג׳יימס פריצ׳רד, והמים הרבים אשר בגבעון נזכרים בירמיהו. בכפר של ימי הבית השני שתו מבורות ומן המעיין. הסיפור עצמו בדוי.',
    async play() {
      const { at } = spot(30, 6, 10), elder = npc(at[0], 'local', { name: 'זקן הכפר', appearance: 21 }), well = at[2]; prop('rope', well);
      await meet(elder, 'דברו עם זקן הכפר', (n) => tell(n, 'בלילה חתכו את חבל הבור. הרועים מאשימים את הקדר, הקדר מאשים את הרועים, ועד הערב יהיו כאן אבנים באוויר.', 'אתה זר, ואין לך כאן אויבים. בדוק מה קרה, ואמור לי מי עשה זאת.'));
      const looks = [['בדקו את קצה החבל', 'בדיקת החבל', well, 'החתך ישר וחלק. סכין חדה, לא שיניים ולא קרע.'], ['בדקו את הקרקע', 'בדיקת העקבות', at[3], 'עקבות של חמור טעון. הרועים כאן הולכים ברגל, ולקדר אין חמור.'], ['בדקו מה נפל כאן', 'הרמת החפץ', at[4], 'פקק של נאד מים. מישהו מילא כאן הרבה נאדות לפני שחתך.']];
      for (const [l, v, pt, line] of looks) { await doAt(l, v, pt, 1.4); say('שמעון', line); P.add('lore', 4); await wait(2.5); }
      const potter = npc(at[1], 'local', { name: 'הקדר' }), seller = npc(at[5], 'merchant', { name: 'מוכר המים' });
      await meet(potter, 'שאלו את הקדר', (n) => tell(n, 'אני? בלי מים אין לי טיט. מי שחתך את החבל חתך גם את הפרנסה שלי.')); await meet(seller, 'שאלו את מוכר המים', (n) => tell(n, 'אסון, אסון. אבל מזל שהחמור שלי טעון נאדות מן המעיין. איסר לנאד, רק היום.'));
      let r, wrong = 0; for (;;) { r = -1; await meet(elder, 'אמרו לזקן מי חתך את החבל', async (n) => { r = await ask(n, 'נו, מי זה היה?', ['הרועים.', 'הקדר.', 'מוכר המים.']); if (r < 0) return false; await ask(n, r === 2 ? 'חמור, סכין ופקק. ברור כשמש. הוא חתך, כדי למכור לנו את המים שלנו.' : 'חשבתי כך, אבל העקבות אינן שלו. חשוב שוב: למי יש חמור?', ['המשך']); return true; }); if (r === 2) break; wrong++; }
      P.add('lore', wrong ? 6 : 16); await doAt('קשרו חבל חדש', 'קשירת החבל', well, 3); P.add('craft', 10);
      r = await choose(elder, 'מה ייעשה במוכר המים', 'הצעירים רוצים לסקול אותו. מה אתה אומר?', ['שיחזיר את הכסף וימלא את הבור חודש בחינם.', 'גרשו אותו מן הכפר.'], ['דין של אדם נבון. כך נעשה.', 'הלך עוד אדם שונא אל הדרכים. אולי לא הייתה ברירה.']);
      P.rep('people', r ? 4 : 10); P.give('ring'); return r ? 'מוכר המים גורש מן הכפר.' : 'מוכר המים נשאר, והוא ממלא את הבור.';
    } },

  { id: 'fifty', site: 'lydda', title: 'חמישים שנשארו', where: 'לוד', hour: 15, fighter: true, src: 'יוספוס, מלחמת היהודים ב׳ 515', brief: 'העיר כולה עלתה לירושלים לחג הסוכות. הצבא של קסטיוס גאלוס כבר בדרך לכאן.',
    truth: 'בסתיו 66 מצא קסטיוס גאלוס את לוד ריקה, כי כולם עלו לירושלים לחג הסוכות. הוא הרג חמישים איש שנראו בה ושרף את העיר. ההצלה בסיפור בדויה.',
    async play() {
      const { free, at } = spot(44, 6, 15), guard = npc(at[0], 'local', { name: 'רבקה, שנשארה לשמור', appearance: 4 });
      await meet(guard, 'דברו עם רבקה', (n) => tell(n, 'כולם בירושלים, בחג. נשארנו חמישים, מי שלא יכול ללכת ומי שלא רצה. ומן המגדל רואים אבק על הדרך מאנטיפטריס.', 'שלושה לא מקשיבים לי. אולי ישמעו לך. הביאו אותם לשביל שמאחורי הכפר, ומשם אני יודעת את הדרך להרים.'));
      const who = [{ name: 'עובדיה העיוור', appearance: 21, q: 'אני שומע אותך, בחור. נולדתי כאן. בשביל מה לעיוור לברוח?', a: ['הם יהרגו אותך.', 'אני צריך מישהו שמכיר את השביל בחושך. לך החושך לא מפריע.', 'אין לי זמן להתווכח.'], ok: 1, yes: 'כבר שנים לא היו צריכים אותי. תן לי את הכתף שלך.', no: 'מוות אני מכיר. לך לדרכך.' },
        { name: 'מרים, שילדה אתמול', appearance: 7, q: 'התינוק ישן. אם אצא לדרך הוא יבכה, וישמעו את כולנו.', a: ['תשאירי אותו כאן.', 'אז אל תבכו.', 'אלך לפנייך ואבדוק כל פינה. וכשיירדם שוב, נעבור.'], ok: 2, yes: 'אם כך, אני באה. לאט.', no: 'אתה לא אבא, נכון?' },
        { name: 'חזקיה הקדר', appearance: 6, q: 'הכבשן דולק כבר יומיים. אם אעזוב עכשיו, הכול אבוד.', a: ['כלים אפשר לעשות שוב. ידיים כמו שלך, לא.', 'הרומאים אוהבים כדים.', 'אשלם לך על הכלים.'], ok: 0, yes: 'אשתי אמרה אותו דבר. בסדר. שיישרף מה שיישרף.', no: 'קל לך לדבר.' }];
      const people = who.map((w, i) => npc(at[i + 1], 'local', { name: w.name, appearance: w.appearance, w }));
      for (let i = 0; i < 3; i++) { const n = people[i], w = n.w; await persuade(n, `שכנעו את הנשארים · ${i} מתוך 3`, w.q, w.a, w.ok, w.yes, w.no); n.follow = 2.2 + i * 1.3; }
      const exit = pick(free, p.x + 40, p.z - 22, at, 8), mid = pick(free, (p.x + exit.x) / 2, (p.z + exit.z) / 2, [exit], 6), b = ring(free.filter((f) => dist(f, mid) < 16), 4, 8), sc = [0, 1].map((i) => npc(b[i * 2] || mid, 'soldier', { name: 'הפרש', beat: [b[i * 2] || mid, b[i * 2 + 1] || exit], speed: 1.2 }));
      say('רבקה', 'הסיירים שלהם כבר כאן. לאט, ומאחוריהם.'); sneak(sc);
      if (await rush('', reach('הובילו אותם אל השביל', exit, 4))) { unwatch(); sc.forEach(gone); say('סייר רומי', 'יש כאן אנשים!'); await fight({ at: { x: p.x, z: p.z }, foes: 4, allies: 1, label: 'הדפו את הסיירים', near: 80, free: flood(18) }); await reach('הובילו אותם אל השביל', exit, 4); } else { unwatch(); P.add('stealth', 18); }
      guard.goal = { x: exit.x + 1, z: exit.z + 1 }; guard.speed = 4; await wait(2);
      const r = await choose(guard, 'דברו עם רבקה', 'במחסן נשארה התבואה של כל העיר. אם נשאיר אותה, היא תאכיל את הלגיון.', ['נשרוף אותה.', 'נשאיר. מי שיחזור יצטרך לאכול.'], ['אז אנחנו שורפים בעצמנו את מה שהם באו לשרוף. עשה זאת מהר.', 'אם יישאר למה לחזור. תודה שבאת.']);
      if (!r) { const q = pick(free, at[4].x, at[4].z); prop('brush', q); await doAt('הציתו את המחסן', 'הצתה', q, 1.6); lit(q, 1.8); await wait(3); }
      P.rep('people', 12); P.rep('rebels', r ? 2 : 8); P.rep('romans', -8); return r ? 'שלושה מן הנשארים יצאו בשלום. התבואה נשארה.' : 'שלושה מן הנשארים יצאו בשלום. התבואה נשרפה לפני שהצבא הגיע.';
    } },

  { id: 'water', site: 'sychar', title: 'מים לזר', where: 'סוכר, ליד באר יעקב', hour: 12, src: 'יוחנן ד׳; יוספוס, קדמוניות היהודים כ׳ 118', brief: 'עולה רגל מן הגליל שוכב פצוע ליד כפר שומרוני, ואיש לא נותן לו מים.',
    truth: 'עולי רגל מן הגליל עברו בשומרון, ובימי הנציב קומאנוס נהרג שם גלילי ופרצו מעשי נקם. בבשורת יוחנן אישה שומרונית תוהה איך יהודי מבקש ממנה מים. הסיפור עצמו בדוי.',
    async play() {
      const { free, at } = spot(36, 6, 12), hurt = npc(at[0], 'local', { name: 'עולה רגל מן הגליל', house: { sit: 0, act: 'rest' } }), tamar = npc(at[2], 'local', { name: 'תמר, מן הכפר', appearance: 13 }), well = at[3]; prop('rope', well);
      await meet(hurt, 'גשו אל הפצוע', (n) => tell(n, 'מים... הלכתי עם השיירה לירושלים. זרקו עלינו אבנים ונפלתי. השיירה המשיכה.', 'ביקשתי מים בכפר. שאלו באיזה הר אני מתפלל, וסגרו את הדלת.'));
      await persuade(tamar, 'בקשו מים מן האישה', 'אתה יהודי. איך אתה מבקש ממני מים? אצלכם אומרים שהכלים שלנו טמאים.', ['תני לי את הכד ואל תדברי.', 'אני אשתה ראשון, מן הכד שלך.', 'אשלם לך.'], 1, 'אף פעם לא ראיתי את זה. קח את הכד. ואת החבל תמשוך בעצמך.', 'אם כך, הבאר שם. בלי חבל ובלי כד.');
      await doAt('שאבו מים', 'משיכת החבל', well, 3); await haul(well, { x: hurt.x, z: hurt.z, y: hurt.y }, 1, 'הביאו מים לפצוע', { kind: 'jar', up: 'הרמת הכד', down: 'הגשת המים' }); say('עולה הרגל', 'ברוך המקום. ומי נתן? היא?'); P.add('craft', 6); await wait(3);
      const men = ring(flood(14), 3, 6, 0.8).map((q, i) => npc(q, 'local', { name: 'צעיר מן הכפר', group: 'bandit', appearance: 3 * i + 6 }));
      const o = ['אנחנו נשב אתו עד הערב. אם מישהו רוצה להכות פצוע, שיתחיל בי.', 'זוזו, או שתצטערו.']; if (P.k.speech >= 2) o.push('גם אצלכם כתוב ואהבתם את הגר. אותה תורה, אותה מילה.');
      const r = await choose(men[0], 'הצעירים חוסמים את הדרך', 'הבאת יהודי אל הבאר שלנו? לפני ארבע עשרה שנה באו מכם ושרפו כאן כפרים.', o, ['אתה משוגע. אבל ישבת אתו, וזה יותר ממה שעשו האנשים שלו.', 'היד שלו כבר על האבן. טוב שתמר נעמדה ביניכם.', 'את זה למדת? גם אנחנו. לכו, לפני שאבא שלי יראה.']);
      P.rep('people', [10, 0, 14][r]); men.forEach(gone);
      const e = await choose(hurt, 'דברו עם עולה הרגל', 'בירושלים ישאלו מי זרק. מה אומר להם?', ['שאישה שומרונית נתנה לך מים.', 'את האמת כולה. גם האבן וגם המים.', 'את השם של הכפר. שידעו.'], ['על זה אספר גם לילדים שלי.', 'שני הדברים קרו באותו יום. כך אומר.', 'ואז מישהו יבוא לכאן עם לפידים. אתה בטוח? אספר, אם כך.']);
      P.rep('people', [4, 4, -8][e]); P.add('speech', 8); return ['הפצוע המשיך לירושלים וסיפר על המים.', 'הפצוע סיפר גם על האבן וגם על המים.', 'שמו של הכפר נאמר בירושלים, ואיש לא יודע מה יבוא אחר כך.'][e];
    } },

  { id: 'balsam', site: 'jericho_town', title: 'שרף יקר מכסף', where: 'יריחו', hour: 16.6, src: 'פליניוס, תולדות הטבע י״ב 111; יוספוס, מלחמת היהודים א׳ 138', brief: 'מישהו גונב בלילות שרף אפרסמון מן המטע היקר בעולם.',
    truth: 'האפרסמון גדל ביריחו ובעין גדי. פליניוס ויוספוס כותבים שחורצים את הקליפה בזכוכית או באבן, כי ברזל ממית את השיח, והשרף נמכר ביותר ממשקלו בכסף. הסיפור עצמו בדוי.',
    async play() {
      const { free, at } = spot(40, 6, 10), boss = npc(at[0], 'local', { name: 'יהודה, הממונה על המטע', group: 'publican' }); const bush = [at[1], at[2], at[3]]; bush.forEach((q, i) => prop('bush', q, i));
      await meet(boss, 'דברו עם הממונה', (n) => tell(n, 'טיפה מן השרף הזה שווה יותר מכסף במשקלה. וכל לילה חסר לי כד קטן.', 'אבל קודם אראה אם אתה יודע לגעת בשיח. באבן חדה, לא בברזל. ברזל הורג אותו. עומק מדויק: מעט מדי ולא ייצא דבר, יותר מדי והענף ימות.'));
      let good = 0; for (let i = 0; i < 3; i++) { const ok = await stroke(`חרצו את הקליפה · ${i} מתוך 3 · שחררו בתחום הירוק`, 'חריצה', bush[i], 0.58 - 0.03 * P.k.lore, 0.82); if (ok) good++; say('יהודה', ok ? 'יפה. הנה הטיפה הראשונה.' : 'לא כך. הענף הזה כבר לא ייתן השנה.'); await wait(1.6); }
      P.add('craft', 6 + good * 5); if (good === 3) P.give('knife');
      say('יהודה', 'השמש שוקעת. חכה כאן, ותראה מי בא.'); gameClock = { ms: Date.now(), h: 20.2, day: 0 }; hour = liveTime(); skyStamp = -1; await wait(3);
      const far = free.slice().sort((a, b) => dist(b, p) - dist(a, p)).slice(0, 40), end = far[Math.floor(far.length / 2)], from = pick(free, bush[1].x + 5, bush[1].z + 5, bush, 3), thief = npc(from, 'local', { name: 'דמות בחושך', group: 'beggar' });
      for (;;) { thief.x = from.x; thief.z = from.z; thief.goal = end; thief.speed = 1.25; sneak([thief]); mark('עקבו אחרי הדמות מרחוק', thief); let lost = 0; const seen = await rush('', until((dt) => { lost = dist(p, thief) > 32 ? lost + dt : 0; return dist(thief, end) < 1.2 || lost > 8; })); unwatch(); if (!seen && lost < 8) { P.add('stealth', 16); break; } say('שמעון', seen ? 'הוא ראה אותי. אחכה שיחזור.' : 'איבדתי אותו. אחכה שיחזור.'); await wait(3); }
      thief.name = 'ישוע, פועל במטע'; await meet(thief, 'גשו אליו', (n) => tell(n, 'אל תקרא להם. הבת שלי חולה, והרופא רוצה כסף. יהודה משלם לי בלחם. כד אחד קטן, זה הכול.'));
      const r = await choose(thief, 'החליטו מה לעשות', 'מה תעשה איתי?', ['אתן לך כסף לרופא, ואתה תחזיר את הכדים.', 'תבוא איתי אל הממונה.', 'לא ראיתי דבר.'], ['אתה... אחזיר. עוד הלילה. נשבע בחיי הבת שלי.', 'אז לפחות תגיד לו למה.', 'הלילה הזה לא היה. תודה.']);
      if (r === 0) { P.pay(-Math.min(3, trip.state.coins)); P.rep('people', 12); } else P.rep('people', r === 1 ? -4 : 4); if (r === 1) P.pay(10); await wait(1);
      return ['הכדים חזרו למטע, והרופא קיבל את שכרו.', 'הפועל נמסר לממונה, וקיבלתם עשרה איסרים.', 'הגנב הלך לביתו, והממונה עוד מחפש.'][r];
    } },

  { id: 'jars', site: 'qumran', title: 'הכדים', where: 'קומראן', hour: 17.6, src: 'יוספוס, מלחמת היהודים ב׳ 119 עד 161; ארכאולוגיה', brief: 'אנשי העדה שליד ים המלח מבקשים עזרה בדבר שאינם רוצים לומר בקול.',
    truth: 'במערות סביב קומראן נמצאו מגילות, חלקן בכדים גבוהים עם מכסה. רוב החוקרים קושרים אותן לאיסיים, אבל יש חולקים. איש אינו יודע מתי בדיוק הוחבאו. היישוב חרב בסביבות שנת 68.',
    async play() {
      const { free, at } = spot(46, 6, 10), over = npc(at[0], 'local', { name: 'המבקר', group: 'essene' });
      await meet(over, 'דברו עם המבקר', (n) => tell(n, 'שלום לך. כאן מדברים אחד אחרי השני, ובשקט. שמענו מה קרה בירושלים.', 'שלושה כדים צריכים להגיע אל המערה לפני הלילה. מה שבתוכם יקר לנו מן הבתים שלנו. פרשים עוברים בדרך התחתונה, ואסור שיראו.'));
      const jars = at[1], cave = pick(free, p.x - 40, p.z - 6, at, 8); prop('mine', cave, Math.atan2(p.x - cave.x, p.z - cave.z)); prop('jar', jars).position.y -= 1.28;
      const mid = pick(free, (jars.x + cave.x) / 2, (jars.z + cave.z) / 2, [cave, jars], 6), b = ring(free.filter((f) => dist(f, mid) < 18), 4, 11), g = [0, 1].map((i) => npc(b[i * 2] || mid, 'soldier', { name: 'הפרש', beat: [b[i * 2] || mid, b[i * 2 + 1] || at[4]], speed: 1.3 }));
      let caught = false; sneak(g); if (await rush('', haul(jars, cave, 3, 'שאו את הכדים אל המערה', { kind: 'jar', up: 'הרמת הכד', down: 'הנחת הכד' }))) caught = true; unwatch();
      if (caught) {
        if (M.carry) { M.drop(M.carry); M.carry = null; } await persuade(g[0], 'הפרש קורא לכם', 'עצור. מה בכד?', ['זהב.', 'גרעיני תמרים לזריעה. תריח, אם אתה רוצה.', 'ספרי קודש. אל תיגע.'], 1, 'תמרים. במדבר הזה אין אפילו מה לשדוד. לך.', 'עכשיו אני סקרן. נסה שוב, ובזהירות.');
        g.forEach(gone); await haul(jars, cave, 1, 'סיימו את המשא', { kind: 'jar', up: 'הרמת הכד', down: 'הנחת הכד' });
      } else { P.add('stealth', 20); g.forEach(gone); }
      const peek = P.k.lore >= 1; if (peek) say('שמעון', 'המכסה של הכד האחרון זז. רואים קצה של יריעה.');
      over.goal = { x: cave.x + 2, z: cave.z + 2 }; over.speed = 5; await wait(3);
      const r = await choose(over, 'דברו עם המבקר', 'לא שאלת מה בכדים. מדוע?', ['כי ביקשתם בשקט.', 'ראיתי יריעה. אלה ספרים.', 'שאלתי את עצמי מי יקרא אותם, אם איש לא יחזור.'], ['מעטים יודעים לשתוק. לך בשלום.', 'ספרים, ודברים שכתבנו על אחרית הימים. עכשיו גם אתה שומר סוד.', 'גם אני שואל. אולי מישהו שעוד לא נולד.']);
      P.rep('priests', 2); P.rep('people', 6); P.add('lore', 14); return 'שלושת הכדים מונחים במערה.' + (caught ? '' : ' איש לא ראה.');
    } },

  { id: 'road', site: 'hebron', title: 'הדרך לחברון', where: 'חברון', hour: 8, fighter: true, src: 'יוספוס, מלחמת היהודים ב׳ 253, ד׳ 529; קדמוניות היהודים י״ג 257', brief: 'סוחרים אדומים צריכים ליווי. בדרכים שורצים שודדים.',
    truth: 'האדומים התייהדו בימי יוחנן הורקנוס וישבו בחברון ובדרום. יוסף בן מתתיהו מתאר דרכים מלאות שודדים בשנים שלפני המרד. שמעון בר גיורא עצמו כבש את חברון אחר כך, בסביבות שנת 69. הסיפור עצמו בדוי.',
    async play() {
      const { free, at } = spot(50, 6, 9), lead = npc(at[0], 'merchant', { name: 'קוסנתן, סוחר אדומי' }), boy = npc(at[1], 'local', { name: 'הבן שלו', appearance: 12, group: 'courier' });
      await meet(lead, 'דברו עם הסוחר', (n) => tell(n, 'שלום! אני אדומי, ואתה יהודי. הסבא של סבא שלי נימול בימי הורקנוס, אז גם אני. בוא לא נתווכח מי יותר.', 'יש לי עורות וצמר לשוק, ובמעבר מחכים אנשים עם סכינים. לך לפנינו. אם משהו זז, אנחנו נעצור.'));
      lead.follow = 3; boy.follow = 4.6; const way = [[20, 8], [38, -6]].map(([a, b]) => pick(free, p.x + a, p.z + b, at, 5));
      await reach('הובילו את הסוחרים · המעבר הראשון', way[0], 3); say('קוסנתן', 'השקט הזה לא מוצא חן בעיניי.'); await wait(1.5);
      const spare = P.standing('rebels') > 20; lead.follow = boy.follow = 0; lead.goal = boy.goal = null;
      await fight({ at: way[1], foes: 5, allies: spare ? 2 : 1, bandits: true, label: 'הדפו את השודדים', near: 60, free: flood(20) }); if (spare) say('חבר למרד', 'שמענו שאתה בדרך, שמעון.');
      lead.follow = 3; boy.follow = 4.6; const cap = npc(pick(flood(10), p.x + 3, p.z + 2), 'local', { name: 'שודד שנתפס', group: 'bandit', house: { sit: 0, act: 'rest' } });
      const r = await choose(cap, 'השודד מבקש לדבר', 'היה לי שדה. המלווה לקח אותו, ואז בא המס. מה אתה עושה איתי עכשיו?', ['לך הביתה, ואל תחזור לדרך הזאת.', 'בוא איתי. אנשים כמוך צריכים מפקד.', 'אתה הולך אל זקני חברון.'], ['אין לי בית. אבל אלך.', 'שמעון, אמרת? אזכור. יש עוד הרבה כמוני בגבעות.', 'הם יתלו אותי. אתה יודע את זה.']);
      P.rep('rebels', [2, 12, -2][r]); P.rep('people', [4, -2, 6][r]); await reach('אל שער חברון', way[1], 4); await meet(lead, 'דברו עם הסוחר', (n) => tell(n, 'הגענו, ועם כל העורות. את המגן הזה קניתי מחייל שהפסיד בקוביות. לך הוא יועיל יותר.')); P.give('shield'); P.pay(6);
      return ['השודד שוחרר.', 'השודד הצטרף אל אנשיו של שמעון.', 'השודד נמסר לזקני חברון.'][r];
    } },

  { id: 'net', site: 'magdala', title: 'הקשר האחרון', where: 'מגדל שעל הכינרת', hour: 6.5,
    src: 'יוסף בן מתתיהו, מלחמת היהודים ג׳, 462–466. מרקוס א׳, 16–20.',
    brief: 'רשת אחת נקרעה. שני צוותים טוענים שהבוקר תורם לצאת לדיג.',
    truth: 'יוסף בן מתתיהו מתאר סירות בחוף טריכאי, המזוהה לרוב עם מגדל. הבשורה על פי מרקוס מזכירה דייגים המתקנים רשתות בכינרת. המריבה וסדר התורנות הומצאו למשחק.',
    async play() {
      const {at}=spot(36,6,12);
      const fisher=npc(at[0],'local',{name:'יונה הדייג',appearance:15});
      const mender=npc(at[3],'local',{name:'מרים קולעת הרשתות',appearance:7});
      const rack=prop('fishnet',at[2],Math.atan2(at[0].x-at[2].x,at[0].z-at[2].z));
      await meet(fisher,'גשו אל יונה',(n)=>tell(n,
        'כל הלילה משכנו בחבל. עם אור ראשון יצאה הרשת, ובאמצע שלה חור בגודל של סל.',
        'שילמתי למרים מראש על התיקון. אם תעזור לה, נספיק עוד לצאת.'));
      await doAt('בדקו את הקרע ברשת','בדיקה',at[2],1.2);
      await meet(mender,'שאלו את מרים על הרשת',(n)=>tell(n,
        'יונה שילם על החוט. הסירה השנייה הביאה את הרשת. שניהם חושבים שזה קונה להם את הבוקר.',
        'קח את החוט ולך לקשור. תשאיר בין העיניים מקום לשתי אצבעות.'));
      await doAt('חברו את קצות הקרע','קשירה',at[2],3);
      rack.getObjectByName('repair').visible=true;
      const choice=await choose(fisher,'חזרו אל יונה','הרשת שוב שלמה. למי אתה מוסר אותה?',
        ['לך. שילמת על החוט.', 'לבעלי הרשת. היא שלהם.', 'צאו יחד וחלקו את השלל.'],
        ['הנה שכרך. את החשבון איתם אסגור בערב.', 'אז מה נשאר לי? לגלגל את החבל ולחכות.', 'שתי סירות ורשת אחת. נקיף את הלהקה משני הצדדים.']);
      if(!done.net){
        P.add('craft',10);
        if(choice===0)P.pay(5);
        if(choice===2)P.add('speech',4);
        P.rep('people',[-2,4,7][choice]);
      }
      return ['יונה קיבל את הרשת ויצא לדיג לבדו.', 'הרשת הוחזרה לבעליה. יונה נשאר בחוף.', 'שתי הסירות יצאו יחד לדיג. השלל יחולק בין הצוותים.'][choice];
    } },
  { id: 'flock', site: 'bethlehem', title: 'הכבשים של מגדל עדר', where: 'בית לחם', hour: 18.5, src: 'משנה, שקלים ז, ד', brief: 'שלוש כבשים אבדו לפני החשכה. מקשיבים בחושך, ומוצאים אותן.',
    truth: 'לפי המשנה, בהמה שנמצאה בין ירושלים למגדל עדר נחשבת לקרבן: זכרים לעולות, נקבות לזבחי שלמים. מכאן למדו חוקרים שעדרים למקדש רעו באזור בית לחם. הסיפור עצמו בדוי.',
    async play() {
      const { free, at } = spot(48, 6, 9), shep = npc(at[0], 'local', { name: 'אבישי הרועה', appearance: 15 });
      await meet(shep, 'דברו עם הרועה', (n) => tell(n, 'שלוש ברחו כשהתנים יללו. אם לא ימצאו עד החשכה, לא יהיה מה למצוא.', 'אל תרוץ, הן נבהלות. עמוד, הקשב לפעייה, ולך אליה לאט.'));
      const spots = ring(free, 3, 34, 0.9), sheep = spots.map((q, i) => { const L = { x: q.x, z: q.z, angle: 0, kind: 'stray', id: 7 + i, home: [q.x, q.z] }, b = { leader: L, x: q.x, z: q.z, y: q.y, ox: 0, oz: 0, heading: i * 2, phase: 0, gait: 0, wait: 1e9, id: i, s: 1, roam: 1 }; flock.push(b); return b; });
      const clear = () => { for (const b of sheep) { const i = flock.indexOf(b); if (i >= 0) flock.splice(i, 1); } }; M.onEnd = clear;
      let got = 0, call = 0; while (got < 3) {
        const left = sheep.filter((b) => !b.led); M.label = `הקשיבו לפעייה · ${got} מתוך 3`; M.mark = null; let near = null, spook = 0;
        await until((dt) => { for (const b of sheep) if (b.led) { b.leader.x = p.x - Math.sin(p.heading) * (1.6 + b.led * 0.7); b.leader.z = p.z + Math.cos(p.heading) * (1.6 + b.led * 0.7); b.wait = 1; }
          near = left.reduce((a, b) => (dist(b, p) < dist(a, p) ? b : a)); const d = dist(near, p); M.mark = d < 13 || P.k.lore >= 3 && d < 22 ? near : null;
          if ((call -= dt) <= 0) { call = 2.6; animalCall('sheep', near.x, near.z, 1.2); const a = deltaTurn(yaw, Math.atan2(near.x - p.x, p.z - near.z)); window.__caption && __caption('פעייה ' + (Math.abs(a) < 0.6 ? 'מלפנים' : Math.abs(a) > 2.5 ? 'מאחור' : a > 0 ? 'מימין' : 'משמאל')); }
          if (d < 7 && running && spook <= 0) { spook = 3; const q = pick(free, near.x + (near.x - p.x) * 1.4, near.z + (near.z - p.z) * 1.4, [], 1); near.leader.x = q.x; near.leader.z = q.z; say('שמעון', 'לאט. הבהלתי אותה.'); } spook -= dt; return d < 2; });
        near.led = ++got; animalCall('sheep', near.x, near.z, 0.9); P.add('lore', 4); say('שמעון', ['בואי. לאט, לאט.', 'עוד אחת.', 'זו האחרונה. הביתה.'][got - 1]);
      }
      const home = { x: shep.x, z: shep.z }; mark('החזירו את הכבשים אל הרועה', home); await until(() => { for (const b of sheep) { b.leader.x = p.x - Math.sin(p.heading) * (1.6 + b.led * 0.7); b.leader.z = p.z + Math.cos(p.heading) * (1.6 + b.led * 0.7); b.wait = 1; } return dist(p, home) < 4; });
      const r = await choose(shep, 'דברו עם הרועה', 'כולן כאן. רק שאחת מהן אינה שלי. זכר, בלי מום. מה שנמצא בין מגדל עדר לירושלים שייך לקרבנות. אבל איש לא ראה.', ['הוא שייך למקדש. נעלה אותו בבוקר.', 'הבית שלך רעב. איש לא ראה.'], ['ידעתי שתגיד את זה. אז בבוקר, יחד.', 'גם כוהנים אוכלים בשר, אה? לא אספר, אם לא תספר.']);
      P.rep('priests', r ? -3 : 8); P.rep('people', r ? 8 : 4); P.give('cloak'); return r ? 'הכבש הזר נשאר אצל הרועה.' : 'הכבש הזר עלה לירושלים.';
    } },
];

// ---------- offering, tracking and the pages ----------
let track = null, close = null, at = 0, since = 0;
const where = (st) => { if (st.xz) return st.xz; const s = (window.__landSites || []).find((q) => q.id === st.site); return s ? (st.s = s, st.xz = landGame(s.lat, s.lon)) : null; };
let staging = false;
async function begin(st) { if (staging) return; if (panel.open) panel.close(); track = null; revoltTracking = false; staging = true; let back; try { back = st.set && await st.set(); } finally { staging = false; } const end = await M.play({ ...st, play: async () => { st.end = await st.play(); } }); if (back) back(); if (M.onEnd) { M.onEnd(); M.onEnd = null; } if (!end) return; done[st.id] = st.end; try { localStorage.setItem(KEY, JSON.stringify(done)); } catch {} P.add('speech', 6); last(st); }
function last(st) { const { add, go } = sheetPage(NAME(st)), L = of(st.group), next = st.group && L[L.indexOf(st) + 1]; add('span', st.where, 'muted'); add('h2', st.title); add('p', done[st.id]); add('h3', 'מה ידוע'); add('p', st.truth); add('div', st.src, 'clue'); add('p', 'האנשים והשיחות בסיפור בדויים.', 'muted'); if (next) go('המשימה הבאה: ' + next.title, () => one(next)); go(ALL(st), () => page(st.group), next ? 'secondary' : undefined); go('ציוד והתקדמות', P.page, 'secondary'); }
// the stories of one group: '' is one for each region, 'north' the chapter of north.js, told in order
// a mission of a town that has not been built yet stays out of the list, and does not lock the one after it
const built = (id) => !!window.__builtSites?.has(id) || !!window.__baked?.sites.get(id)?.on; // drawn sites (baked.js) keep their own list
const town = (id) => (window.__siteBuild || {})[id] || (window.__landSites || []).some((s) => s.id === id && (s.file || s.asked)), here = (s) => !s.group || !!town(s.site);
const of = (g) => S.filter((s) => (s.group || '') === (g || '') && here(s)), NAME = (st) => st.group ? 'המרד בצפון' : 'סיפורי הארץ', ALL = (st) => st.group ? 'לכל משימות הפרק' : 'לכל סיפורי הארץ', open = (st) => { const a = here(st) && st.after && S.find((s) => s.id === st.after); return here(st) && (!a || (here(a) ? !!done[a.id] : open(a))); };
function page(g) {
  const L = of(g), { add, go } = sheetPage(NAME({ group: g })), n = L.filter((s) => done[s.id]).length; add('p', g ? 'משימות מאייר 66 ועד תשרי 67.' : 'סיפורים ברחבי הארץ.'); add('p', n + ' מתוך ' + L.length + ' הושלמו.', 'muted');
  for (const st of L) { const b = go(st.title, () => one(st), 'questCard'), m = document.createElement('small'); m.textContent = st.where + ' · ' + (done[st.id] ? 'הושלם' : st.brief); b.append(m); } go('לכל המשימות', () => adventureBook(), 'secondary');
}
function one(st) { const { add, go } = sheetPage(NAME(st)); add('span', st.where, 'muted'); add('h2', st.title); add('p', st.brief); if (done[st.id]) add('p', done[st.id]);
  go('מסע אל ' + st.where, () => { where(st); track = st; revoltTracking = tracking = false; sealTarget = ''; panel.close(); travelLand(st.s.he, st.s.lat, st.s.lon); window.__arriveAt = null; }); go(track === st ? 'הסתרת היעד' : 'סימון היעד בעולם', () => { track = track === st ? null : st; revoltTracking = tracking = false; sealTarget = ''; panel.close(); updateObjective(); }, 'secondary'); if (M.on && M.story) go('עצירת הסיפור', () => { M.leave(); panel.close(); }, 'secondary'); go(ALL(st), () => page(st.group), 'secondary'); }
window.__stories = { page, one, begin, list: S, done: () => done, track: (id) => { track = S.find((s) => s.id === id); } };
// a direct link, ?story=<id>: travels there and begins as soon as the place stands
window.__storyLink = (id) => { const q = S.find((s) => s.id === id); if (!q) return; const go = setInterval(() => { if (!window.__landSites || !window.__regions || !$('load')?.hidden || !where(q)) return; clearInterval(go); if (!here(q)) return; track = q; travelLand(q.s.he, q.s.lat, q.s.lon); window.__arriveAt = null; const on = setInterval(() => { if (M.on || track !== q) clearInterval(on); else if (built(q.site) && (!q.site_ready || q.site_ready())) { clearInterval(on); begin(q); } }, 500); }, 500); };
const book0 = adventureBook; adventureBook = function () { book0(); const view = $('quests'), first = view.querySelector('.questCard'); if (!first) return; const card = (t, m, f) => { const b = document.createElement('button'), s = document.createElement('small'); b.className = 'questCard'; b.textContent = t; s.textContent = m; b.append(s); b.onclick = f; return b; };
  first.after(card('סיפורי הארץ', of('').filter((s) => done[s.id]).length + ' מתוך ' + of('').length + ' · סיפורים ברחבי הארץ', () => page()), ...(of('north').length ? [card('המרד בצפון', of('north').filter((s) => done[s.id]).length + ' מתוך ' + of('north').length + ' · קיסריה, יודפת, מגדל וגמלא', () => page('north'))] : []), card('ציוד והתקדמות', 'כישורים, מוניטין וציוד', P.page)); };
// the offer stands while the player is in the village for a few seconds: by then its houses are in place
window.__room.extra = () => { if (M.on || staging || tour || !window.__landSites) return null; const t = performance.now(); if (t - at > 1000) { at = t; const c = S.find((s) => (!done[s.id] && open(s) || track === s) && where(s) && Math.hypot(s.xz[0] - p.x, s.xz[1] - p.z) < 130 && built(s.site) && (!s.site_ready || s.site_ready())); if (c !== close) { close = c; since = t; } } return close && t - since > 1500 ? { label: 'סיפור: ' + close.title, run: () => begin(close) } : null; };
const hud0 = revoltHud; revoltHud = function () {
  const st = M.on && M.story || track; if (!st || tour || speaking) return M.on && M.story ? false : hud0(); let x, z, label;
  if (M.on && M.story) { label = M.label || st.title; if (M.mark) { x = M.mark.x; z = M.mark.z; } } else { const q = where(st); if (!q) return hud0(); [x, z] = q; label = st.title + ' · ' + st.where; if (Math.hypot(p.x - x, p.z - z) < 130) label = close === st ? 'הקישו על הכפתור כדי להתחיל' : 'מגיעים אל ' + st.where; }
  const d = x == null ? 0 : Math.hypot(p.x - x, p.z - z), text = label + (x == null ? '' : ' · ' + (d > 2000 ? (d / 1000).toFixed(1) + ' ק״מ' : Math.ceil(d) + ' מ׳')); if ($('goalLabel').textContent !== text) $('goalLabel').textContent = text;
  $('goalArrow').style.visibility = x == null ? 'hidden' : ''; if (x != null) $('goalArrow').style.transform = 'rotate(' + deltaTurn(yaw, Math.atan2(x - p.x, p.z - z)) + 'rad)'; $('goal').hidden = false; return true;
};
})();
