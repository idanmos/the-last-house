'use strict';
// The revolt in the north: six missions from the lane at Caesarea (Iyar 66) to the fall of Gamla (Tishri 67). They run on the steps
// of missions.js and stand in the list of stories.js. Events, places and outcomes follow Josephus, War 2.284-292, 3.141-408,
// 3.462-542 and 4.1-83, and the digs at Yodfat, Magdala and Gamla. What Shimon does and says inside them is invented.
(() => {
const M = window.__mission, P = window.__prog, T = window.__storyTools, THREE = window.THREE;
const { flood, pick, npc, meet, ask, tell, doAt, reach, fight, sneak, unwatch, haul, stroke, say, wait, setMark: mark, prop, gone, lit, drop, hail, calm, quake } = M, { rush, persuade, choose } = T;
const kit = (id) => (window.__villageKit || {})[id], pt = (a) => ({ x: a[0], z: a[1], y: a[2] ?? height(a[0], a[1], 1e4) }); // a place of the site's kit; on a wall it has its own height
const clock = (h) => { gameClock = { ms: Date.now(), h, day: 0 }; flow = true; hour = liveTime(); skyStamp = -1; };
const near = (free, a, n, r, from = 0) => { const got = []; for (let i = 0; i < n; i++) { const t = from + i / n * 6.283; pick(free, a.x + Math.sin(t) * r, a.z - Math.cos(t) * r, got); } return got; };
const patrol = (free, spots, name, kind = 'soldier') => spots.map(([a, b], i) => { const s = pick(free, a.x, a.z), e = pick(free, b.x, b.z, [s]); return npc(s, kind, { name, beat: [s, e], speed: 1.05 + 0.1 * i }); });
const mid = (a, b, k, side = 0) => { const L = Math.hypot(b.x - a.x, b.z - a.z) || 1; return { x: a.x + (b.x - a.x) * k - (b.z - a.z) / L * side, z: a.z + (b.z - a.z) * k + (b.x - a.x) / L * side }; };
// walk somewhere unseen; whoever is seen goes back and tries again
async function creep(label, to, r, back, guards, shout) {
  for (let seen = 0; ; seen++) { sneak(guards); if (!await rush('', reach(label, to, r))) { unwatch(); if (!seen) P.add('stealth', 18); return seen; } unwatch(); say(guards[0].name, shout); await wait(1.5); await reach('ראו אתכם. חזרו למחסה', back, 5); await wait(2); }
}

// ---------- things ----------
Object.assign(M.build, {
  stone(g) { const q = new THREE.DodecahedronGeometry(0.2, 0); q.scale(1.3, 0.8, 1); M.add(g, q, 'pale', 0.25, 1.32, -0.12); },
  scroll(g) { for (const x of [0.12, 0.34]) { const q = new THREE.CylinderGeometry(0.08, 0.08, 0.62, 14); M.add(g, q, 'linen', x, 1.32, -0.14); for (const y of [0.94, 1.7]) M.add(g, new THREE.CylinderGeometry(0.018, 0.018, 0.16, 8), 'wood', x, y, -0.14); } M.add(g, new THREE.TorusGeometry(0.17, 0.02, 6, 18), 'red', 0.23, 1.32, -0.14, Math.PI / 2); },
  pot(g) { const q = new THREE.LatheGeometry([[0.02, 0.34], [0.12, 0.33], [0.21, 0.22], [0.2, 0.06], [0.15, 0]].map((v) => new THREE.Vector2(...v)), 20); M.add(g, q, 'clay'); const b = new THREE.SphereGeometry(0.07, 10, 7); b.scale(1.5, 0.8, 0.9); M.add(g, b, 'linen', 0.02, 0.39, 0); },
  wet(g) { M.add(g, new THREE.BoxGeometry(1.1, 0.85, 0.03), 'linen', 0, 0.62, 0.32); M.add(g, new THREE.BoxGeometry(1.1, 0.03, 0.34), 'linen', 0, 1.05, 0.16); },
  ram2(g) { // the great ram of Yodfat, a beam like a ship's mast: drawn back slowly, let go at once
    const q = new THREE.Group(); M.build.ram(q); q.scale.setScalar(1.7); g.add(q); const swing = q.children.filter((o) => o.geometry.type === 'ConeGeometry' || o.geometry.parameters.height === 4.6), z0 = swing.map((o) => o.position.z);
    const f = (t) => { if (!g.parent) { const i = window.__frameFX.indexOf(f); if (i >= 0) window.__frameFX.splice(i, 1); return; } const u = (t / 3.6) % 1, d = u < 0.8 ? u / 0.8 : (1 - u) / 0.2; swing.forEach((o, i) => { o.position.z = z0[i] - 0.75 * d; }); };
    setTimeout(() => (window.__frameFX ||= []).push(f)); },
  headless(g) { const q = new THREE.Group(); M.build.ram(q); q.scale.setScalar(1.7); g.add(q); const h = q.children.find((o) => o.geometry.type === 'ConeGeometry'); q.remove(h); h.geometry.dispose(); },
});
Object.assign(M.colours, { pale: [0xa89c84, 0.95], linen: [0xd8ccb0, 0.95], red: [0x7a2a1c, 0.9] });

// ---------- the stage: date, state of the town, place of the player ----------
const SITE = { caesarea: null, yodfat: 'siege', magdala: 'war', gamla: null };
async function state(site, v) { const S = window.__siteState ||= {}; if (S[site] === v) return; S[site] = v; if (site === 'gamla') return; __siteRebuild(site); for (let i = 0; i < 80 && !__builtSites.has(site); i++) await new Promise((r) => setTimeout(r, 250)); }
async function stage(st) {
  const was = { ...cal }; if (window.triggerTravelFade) triggerTravelFade(st.title); window.__year = st.date[2]; setDate(st.date[0], st.date[1]); if (st.mist) window.__mist = st.mist;
  if (SITE[st.site]) await state(st.site, SITE[st.site]);
  for (let i = 0; i < 80 && __regions.heightAt(...kit(st.site)[st.from]) == null; i++) await new Promise((r) => setTimeout(r, 250)); // the ground first
  const q = pt(kit(st.site)[st.from]); p.x = q.x; p.z = q.z; p.y = q.y; await new Promise((r) => setTimeout(r, 400)); p.y = pt(kit(st.site)[st.from]).y;
  for (let i = 0; i < 80 && flood(12).length < 40; i++) { p.x = q.x; p.z = q.z; await new Promise((r) => setTimeout(r, 250)); p.y = pt(kit(st.site)[st.from]).y; } freeSpot(); // a town that streams in: wait for its floors and doors // the floor of a drawn town comes a few frames after the player
  return () => { window.__year = 66; window.__mist = 0; setDate(was.m, was.d); if ((window.__siteState || {})[st.site]) state(st.site, undefined); };
}

const list = [
  // War 2.284-292
  { id: 'lane', site: 'caesarea', from: 'synagogue_street', date: [1, 14, 66], hour: 8, title: 'המעבר הצר', where: 'קיסריה', src: 'יוספוס, מלחמת היהודים ב׳ 284 עד 292', brief: 'אייר 66. ליד בית הכנסת של קיסריה בונה יווני בתי מלאכה, ומשאיר למתפללים מעבר צר.',
    truth: 'יוספוס כותב שכאן התחילה המלחמה. היהודים שילמו לפלורוס שמונה כיכרות כסף, והוא לקח אותן ונסע. בשבת הקריב איש מקיסריה ציפורים על סיר הפוך ליד הדלת, ופרצה תגרה. יוקונדוס, מפקד הפרשים, לא הצליח לעצור אותה. היהודים לקחו את ספרי התורה לנרבתא, ויוחנן ושנים עשר מנכבדי העיר שהלכו אל פלורוס נאסרו.',
    async play() {
      const k = kit('caesarea'), free = flood(46), at = near(free, p, 6, 8, 0.6), john = npc(at[0], 'local', { name: 'יוחנן המוכס', group: 'publican' });
      await meet(john, 'דברו עם יוחנן המוכס', (n) => tell(n, 'שלום לך, שמעון. זה בית הכנסת שלנו, והמגרש שלידו שייך ליווני. הצענו לו פי כמה ממה שהוא שווה, והוא מסרב למכור.', 'עכשיו הוא בונה שם בתי מלאכה, ומשאיר לנו מעבר צר. לך ראה בעיניך, ודבר איתו.'));
      await doAt('בדקו את המעבר אל בית הכנסת', 'מדידת המעבר', pt(k.passage), 1.4, 3.5); say('שמעון', 'שני אנשים לא יעברו כאן זה ליד זה. ובשבת באים מאות.');
      const owner = npc(pick(free, k.plot[0], k.plot[1], [john]), 'merchant', { name: 'בעל המגרש' });
      const r = await choose(owner, 'דברו עם בעל המגרש', 'היהודים שלחו אותך? כבר עניתי להם. המגרש שלי, ואני בונה עליו מה שאני רוצה.', ['כמה כסף תרצה?', 'אנשים מתפללים כאן. השאר להם מעבר רחב.', 'אם תמשיך לבנות, יהיה כאן דם.'], ['יותר ממה שיש לכם. זו לא שאלה של כסף.', 'את העיר הזאת בנה מלך, עם מקדשים ופסלים. היא של היוונים. כך נגיד גם לקיסר.', 'תודה שאמרת. אספר לנציב שאיימו עליי.']); P.rep('people', [0, 4, -2][r]);
      await meet(john, 'חזרו אל יוחנן', (n) => tell(n, 'ידעתי. הצעירים כבר ניסו לעצור את הפועלים בכוח, ופלורוס אסר עליהם. נשארה דרך אחת, והיא עולה שמונה כיכרות כסף.', 'פלורוס הבטיח לעצור את הבנייה. השליח שלו מחכה בשוק. קח אליו את השק האחרון.'));
      const m = pt(k.market); await doAt('קחו את שק הכסף', 'הרמת השק', john, 0.7, 2.8); M.carry = prop('sack', p); await reach('הביאו את הכסף אל השוק', m, 9); flood(24);
      const clerk = npc(m, 'local', { name: 'שליח הנציב', group: 'publican' }); drop(M.carry); M.carry = null;
      await meet(clerk, 'מסרו את הכסף לשליח', (n) => tell(n, 'שמונה כיכרות. הכול כאן. הנציב יוצא היום לסבסטי.', 'הבנייה? הוא לא אמר מתי יחזור. הוא אמר שתסתדרו לבד.')); say('שמעון', 'הוא לקח את הכסף והלך. זה כמו למכור להם רשות לריב.'); await wait(4);
      mark('חזרו אל בית הכנסת', pt(k.synagogue_street)); await reach('חזרו אל בית הכנסת', pt(k.synagogue_street), 7); clock(8.2); toast('שבת בבוקר'); await wait(1);
      const f2 = flood(46), b = pt(k.birds), pot = prop('pot', pick(f2, b.x, b.z)), c = near(f2, b, 5, 5, 0.4), man = npc(c[0], 'local', { name: 'איש מקיסריה', appearance: 9 }), boy = npc(c[1], 'local', { name: 'צעיר מן הקהילה', group: 'bandit' }); [2, 3].forEach((i) => npc(c[i], 'local', { group: 'bandit' }));
      say('איש מקיסריה', 'ציפורים בשביל המצורעים!'); await doAt('בדקו מה הניחו ליד הדלת', 'הסתכלות', pot.position, 1); say('שמעון', 'סיר הפוך, ועליו ציפור שחוטה. ככה מיטהר מצורע. הוא לועג לנו בשבת, ליד הדלת.'); await wait(3.5);
      await persuade(boy, 'דברו עם הצעירים', 'שמעת אותו? הוא קורא לנו מצורעים, בפתח בית הכנסת! זוז, ותן לנו לטפל בו.', ['תכו אותו.', 'לזה בדיוק הוא מחכה. אם תרימו יד, פלורוס יגיד שאתם התחלתם.', 'תתעלמו. זה רק סיר.'], 1, 'אז מה, נעמוד ונסתכל? רגע אחד. רק רגע אחד.', 'קל לך. אתה לא גר כאן.');
      const cap = npc(c[4], 'soldier', { name: 'יוקונדוס, מפקד הפרשים' }); await meet(cap, 'יוקונדוס מגיע עם הפרשים', (n) => tell(n, 'אני לוקח את הסיר. כולם הולכים הביתה, עכשיו!', 'אתה, דבר עם האנשים שלך. אני מדבר עם שלי. והם לא מקשיבים.')); drop(pot); quake(0.4); say('איש מקיסריה', 'תפסו אותם!'); await wait(2.5);
      await meet(john, 'יוחנן קורא לכם', (n) => tell(n, 'הספרים! אם ייכנסו לבית הכנסת, הם ישרפו אותם. אנחנו לוקחים אותם לנרבתא, שישים ריס מכאן.', 'קח את הספר הזה, וצא מן השער הצפוני. לא בריצה, ולא ליד האספסוף.'));
      const door = pick(f2, k.synagogue_door[0], k.synagogue_door[1]), gate = pt(k.gate_n); await doAt('קחו את ספר התורה', 'הרמת הספר', door, 0.8, 3); M.carry = prop('scroll', p);
      const f3 = flood(150), mob = patrol(f3, [[mid(door, gate, 0.35, 12), mid(door, gate, 0.4, -10)], [mid(door, gate, 0.6, -12), mid(door, gate, 0.62, 10)], [mid(door, gate, 0.82, 9), mid(door, gate, 0.8, -9)]], 'איש מן האספסוף', 'local');
      const seen = await creep('צאו מן השער הצפוני עם הספר', gate, 7, door, mob, 'הוא לוקח משהו מבית הכנסת!'); drop(M.carry); M.carry = null; mob.forEach(gone); flood(24);
      const j2 = npc(pick(f3, gate.x + 2, gate.z + 2), 'local', { name: 'יוחנן המוכס', group: 'publican' });
      await meet(j2, 'מסרו את הספר ליוחנן', (n) => tell(n, 'הספר שלם. תודה לך.', 'אני ועוד שנים עשר הולכים לסבסטי. נזכיר לפלורוס, בנימוס, את שמונה הכיכרות.')); P.rep('people', 10); P.rep('priests', 6); return seen ? 'ספר התורה יצא מקיסריה, אבל ראו אתכם בדרך.' : 'ספר התורה יצא מקיסריה בלי שאיש ראה.';
    } },

  // War 3.141-206
  { id: 'wall', site: 'yodfat', from: 'stair', date: [2, 5, 67], hour: 7, title: 'החומה עולה', where: 'יודפת', src: 'יוספוס, מלחמת היהודים ג׳ 141 עד 206', brief: 'סיוון 67. אספסיאנוס בונה סוללה מול החומה הצפונית של יודפת, והמים בבורות אוזלים.',
    truth: 'יוספוס, שפיקד על העיר, מספר שמאה ושישים מכונות ירי כיסו את הבונים, ושהחומה עלתה לעשרים אמה מאחורי עורות שוורים טריים. הוא גם מספר על הבגדים הנוטפים ועל השליחים שזחלו בנקיק המערבי בעורות כבשים. החפירה מצאה את הסוללה, ראשי חצים ואבני קלע ליד החומה הצפונית.',
    async play() {
      const k = kit('yodfat'), free = flood(40), foot = pick(free, k.stair[0], k.stair[1]), yos = npc(pick(free, foot.x - 5, foot.z + 5, [foot]), 'local', { name: 'יוסף בן מתתיהו, מפקד הגליל', group: 'pharisee' });
      await meet(yos, 'דברו עם יוסף בן מתתיהו', (n) => tell(n, 'הסוללה שלהם עולה מיום ליום. אם לא נגביה את החומה, בעוד שבוע הם יעמדו מעלינו.', 'הבנאים אמרו שאי אפשר לעבוד תחת האבנים שלהם. אז מתחנו מעליהם עורות של שוורים שנשחטו היום. העור רך, והאבן נבלמת בו. עכשיו חסרות רק ידיים.'));
      const heap = pick(free, foot.x - 17, foot.z - 3, [foot], 6); for (let i = 0; i < 6; i++) prop('stone', { x: heap.x + 0.5 * Math.cos(i), z: heap.z + 0.5 * Math.sin(i), y: heap.y }, i).position.y -= 1.2;
      say('יוסף', 'כשצל נופל עליך, אל תעצור לראות מה זה.'); hail(pt(k.bankTop), 2.6); await haul(heap, foot, 3, 'אבנים לבנאים', { kind: 'stone', up: 'הרמת אבן', down: 'הנחת האבן' }); calm(); P.add('craft', 8);
      const top = k.walk.slice(0, 1).concat(k.walk.slice(1, 3)).map(pt); await doAt('עלו לחומה וקשרו את העור', 'קשירת העור', top[0], 1.8, 3); say('בנאי', 'מחזיק! עוד שורה, ואנחנו גבוהים מהם שוב.'); await wait(3);
      await meet(yos, 'רדו אל יוסף', (n) => tell(n, 'לחם יש לנו. מלח אין. ומים אין כאן חוץ מן הבורות. כל אחד מקבל במידה, והרומאים רואים מלמעלה איך עומדים בתור.', 'הם מחכים שנצמא. אז ניתן להם משהו לראות. קח בגדים, טבול אותם בבור, ותלה אותם על החומה שיטפטפו.'));
      const well = pt(k.wells[0]); await doAt('טבלו את הבגדים בבור', 'טבילת הבגדים', well, 1.6, 3); for (const [i, q] of top.entries()) { await doAt('תלו בגדים רטובים על החומה', 'תליית הבגד', q, 1, 3); prop('wet', q, Math.atan2(q.x - p.x, q.z - p.z)); if (i === 0) say('שמעון', 'הקיר רטוב כולו. שיראו.'); } say('יוסף', 'מי שאין לו מים לא שופך אותם על הקירות. כך הם יחשבו.');
      const r = await choose(yos, 'חזרו אל יוסף', 'העיר לא תחזיק לנצח. אם אצא עכשיו, אולי אביא עזרה מן הגליל. אם אשאר, ניפול יחד. מה אתה אומר?', ['תישאר. בלעדיך הם יישברו מחר.', 'צא, והבא עזרה.'], ['הנשים והזקנים אמרו לי אותו דבר, ותפסו לי ברגליים. אני נשאר.', 'גם אני חשבתי כך. אבל הנשים והזקנים תפסו לי ברגליים. אני נשאר.']); P.rep('rebels', r ? 2 : 6);
      clock(22.5); toast('לילה'); await wait(1); await meet(yos, 'קבלו את המכתב מיוסף', (n) => tell(n, 'המכתב הזה צריך לצאת. בנקיק המערבי השביל קשה, והשומרים שם מעטים.', 'שים את עור הכבש על הגב, ולך כפוף. מי שיראה אותך מרחוק יראה כלב.'));
      const gate = pt(k.gateW), out = pt(k.ravine); await reach('אל השער המערבי', gate, 5); const f = flood(90), g = patrol(f, [[mid(gate, out, 0.45, 10), mid(gate, out, 0.5, -10)], [mid(gate, out, 0.8, -12), mid(gate, out, 0.75, 9)]], 'שומר רומי');
      const seen = await creep('רדו אל הנקיק בלי שיראו אתכם', out, 5, gate, g, 'מי שם?'); await doAt('מסרו את המכתב לשליח', 'מסירת המכתב', out, 1); P.rep('rebels', 10); P.rep('romans', -6); return seen ? 'החומה הוגבהה, והמכתב יצא בניסיון שני.' : 'החומה הוגבהה, והמכתב יצא מן העיר.';
    } },

  // War 3.213-282
  { id: 'ram', site: 'yodfat', from: 'stair', date: [2, 20, 67], hour: 9, fighter: true, title: 'האיל', where: 'יודפת', src: 'יוספוס, מלחמת היהודים ג׳ 213 עד 282', brief: 'סיוון 67. הסוללה הגיעה עד החומה, והרומאים מביאים את האיל.',
    truth: 'יוספוס מתאר את שקי המוץ שהורידו מול האיל, ואת אלעזר בן שמי מן הכפר סאב, ששבר את ראש האיל בסלע, קפץ להביא אותו ונפל עם חמישה חצים בגופו. באותו יום נפצע אספסיאנוס בכף הרגל. בלילה הפילה מכה את החומה, והמגינים שפכו שמן רותח על המסתערים וחילבה מבושלת על הקרשים.',
    async play() {
      const k = kit('yodfat'), free = flood(40), foot = pick(free, k.stair[0], k.stair[1]), top = [pt(k.ramWall || k.walk[0])], bank = pt(k.bankTop), face = Math.atan2(top[0].x - bank.x, top[0].z - bank.z); let ram = prop('ram2', bank, face);
      const crew = []; for (let i = 0; i < 8; i++) { const u = (i % 2 ? 1 : -1) * 2.3, v = 1.5 - 1.5 * (i >> 1), x = bank.x + u * Math.cos(face) + v * Math.sin(face), z = bank.z - u * Math.sin(face) + v * Math.cos(face), n = addWalker(x, z, 'soldier', null, 0, height(x, z, 1e4)); if (n) { Object.assign(n, { combat: 'npc', angle: Math.PI - face, name: 'מפעיל האיל' }); M.npcs.push(n); crew.push(n); } } // the men on its ropes
      const yos = npc(pick(free, foot.x - 5, foot.z + 5, [foot]), 'local', { name: 'יוסף בן מתתיהו, מפקד הגליל', group: 'pharisee' }); quake(0.5);
      await meet(yos, 'דברו עם יוסף בן מתתיהו', (n) => tell(n, 'אתה מרגיש את הקיר? זה האיל. קורה כמו תורן של אונייה, ובראשה ברזל בצורת ראש איל. מאה איש מושכים אותה אחורה וזורקים אותה קדימה.', 'יש לי רעיון. שקים מלאים מוץ. נוריד אותם בחבלים בדיוק במקום שהוא מכה בו.'));
      const chaff = pick(free, foot.x - 14, foot.z + 2, [foot], 6); await haul(chaff, foot, 2, 'שקי מוץ אל החומה', { kind: 'sack', up: 'הרמת השק', down: 'הנחת השק' });
      let good = 0; for (let i = 0; i < 3; i++) { quake(0.25); const ok = await stroke('הורידו את השק מול האיל · שחררו בתחום הירוק', 'הורדת השק', top[0], 0.56, 0.84); if (ok) good++; else quake(0.6); say('בנאי', ok ? 'המכה שקעה במוץ!' : 'מאוחר מדי. הקיר נסדק!'); await wait(1.8); }
      say('שמעון', 'הם קשרו מגלים למוטות. הם חותכים את החבלים.'); await wait(3); const f2 = flood(30), el = npc(pick(f2, top[0].x - 2, top[0].z + 3, [top[0]], 2), 'local', { name: 'אלעזר בן שמי, מסאב', group: 'bandit' });
      await meet(el, 'דברו עם אלעזר', (n) => tell(n, 'עזוב את השקים. אתה רואה את הסלע הזה? תרים איתי, ונכוון אל הראש שלו.')); while (!await stroke('הרימו את הסלע עם אלעזר · שחררו בתחום הירוק', 'הרמת הסלע', top[0], 0.6, 0.86)) { say('אלעזר', 'עוד לא. שוב, יחד.'); await wait(1.2); }
      quake(0.9); drop(ram); ram = prop('headless', bank, face); say('אלעזר', 'הראש נשבר! אני מביא אותו!'); gone(el); await wait(3.5); say('בנאי', 'הוא עלה עם הראש ביד, וכולם ירו בו. חמישה חצים. הוא עמד שם עד שנפל.'); await wait(5);
      await meet(yos, 'רדו אל יוסף', (n) => tell(n, 'שמי של אלעזר לא יישכח. עכשיו, לפני שהם מתקנים. יוצאים משלושה שערים, עם אש.', 'שני אחים מרומא שבגליל, נטירא ופיליפוס, כבר הבקיעו שם. לך אחריהם אל הסוללה.'));
      const b = pt(k.bank); await reach('צאו מן השער אל הסוללה', b, 16); crew.forEach(gone); await fight({ at: b, foes: 7, allies: 3, label: 'הדפו את שומרי האיל', near: 60, free: flood(26) });
      await doAt('הציתו את האיל', 'הצתה', pick(flood(80), bank.x + 2, bank.z + 2), 2, 4); lit(bank, 2.4); quake(0.3); say('שמעון', 'זפת, גופרית ועץ יבש. בשעה אחת נשרף כל מה שבנו.'); await wait(4); say('לוחם', 'אספסיאנוס נפגע! חץ, בכף הרגל!'); await wait(4);
      clock(4.8); toast('לפנות בוקר'); await reach('חזרו אל החומה', foot, 6); quake(1); say('יוסף', 'הקיר נפל כאן. הם באים עם מגינים מעל הראש. שמן!'); const f4 = flood(36), pot = pick(f4, foot.x - 10, foot.z + 6, [foot], 5); lit(pot, 0.7);
      await haul(pick(f4, pot.x + 1.6, pot.z), foot, 2, 'שמן רותח אל החומה', { kind: 'jar', up: 'הרמת הכד', down: 'הנחת הכד' }); while (!await stroke('שפכו את השמן · שחררו בתחום הירוק', 'שפיכת השמן', top[0], 0.55, 0.85)) { say('בנאי', 'חכה שיתקרבו.'); await wait(1); } say('שמעון', 'השמן נכנס מתחת לשריון. הם מתגלגלים מן הגשרים.'); await wait(3.5);
      await doAt('שפכו חילבה מבושלת על הקרשים', 'שפיכת החילבה', top[0], 1.4, 3); say('בנאי', 'הם מחליקים! הם לא מצליחים לעמוד!'); await wait(3); P.rep('rebels', 14); P.rep('romans', -14); return good > 1 ? 'האיל נשבר ונשרף, והעיר החזיקה עוד לילה.' : 'האיל נשבר ונשרף, אבל בחומה נשאר סדק.';
    } },

  // War 3.316-408
  { id: 'mist', site: 'yodfat', from: 'court', date: [3, 1, 67], hour: 4.9, mist: 0.3, fighter: true, title: 'הערפל', where: 'יודפת', src: 'יוספוס, מלחמת היהודים ג׳ 316 עד 408', brief: 'א׳ בתמוז 67, היום הארבעים ושבעה. ערפל כבד יורד על יודפת, והשומרים נרדמים.',
    truth: 'טיטוס ודומיטיוס סבינוס עלו לחומה בשקט עם כמה חיילים, אחרי שעריק סיפר שהשומרים נרדמים לפנות בוקר. יוספוס כותב על ארבעים אלף הרוגים ואלף ומאתיים שבויים, מספרים שחוקרים רואים כמוגזמים. בחפירה נמצאו עצמות של הרוגים, גם נשים וילדים, בתוך בורות. יוספוס הסתתר בבור עם ארבעים איש, נכנע לניקנור, ולימים כתב את הסיפור.',
    async play() {
      const k = kit('yodfat'), free = flood(34), at = near(free, p, 3, 7, 0.5); say('שמעון', 'איזה ערפל. אני לא רואה את היד שלי.'); await wait(3.5);
      const mir = npc(at[0], 'local', { name: 'מרים, מן הבית השכן', appearance: 7 }), kid = npc(at[1], 'local', { name: 'הבן של מרים', appearance: 6, kid: true });
      await meet(mir, 'דברו עם מרים', (n) => tell(n, 'ששש. השומרים נרדמו. הרומאים כבר בפנים, והעיר עוד ישנה.', 'יש מחבוא חצוב מתחת לבית בקצה הדרומי. לבד לא אמצא אותו בערפל הזה. קח אותנו.')); mir.follow = 2; kid.follow = 3.2;
      const hd = pt(k.hideDoor), f = flood(190), start = { x: p.x, z: p.z, y: p.y }, g = patrol(f, [[mid(start, hd, 0.3, 10), mid(start, hd, 0.33, -8)], [mid(start, hd, 0.55, -10), mid(start, hd, 0.52, 9)], [mid(start, hd, 0.78, 10), mid(start, hd, 0.8, -9)]], 'חייל רומי'); say('מרים', 'לאט. שומעים כאן כל אבן.'); sneak(g); let seen = false;
      if (await rush('', reach('הובילו את מרים ובנה אל המחבוא', hd, 4))) { seen = true; unwatch(); g.forEach(gone); say('חייל רומי', 'יש כאן עוד!'); await fight({ at: { x: p.x, z: p.z }, foes: 4, allies: 1, label: 'הדפו את החיילים', near: 60, free: flood(20) }); await reach('הובילו את מרים ובנה אל המחבוא', hd, 4); } else { unwatch(); g.forEach(gone); P.add('stealth', 18); }
      const h = pt(k.hide); await reach('היכנסו אל המחבוא', h, 2.2); window.__mist = 0.012; const f2 = flood(9), c = near(f2, p, 3, 1.8, 0.3), yos = npc(c[0], 'local', { name: 'יוסף בן מתתיהו', group: 'pharisee' }), man = npc(c[1], 'local', { name: 'אחד מן המסתתרים', group: 'bandit' });
      await meet(yos, 'דברו עם יוסף', (n) => tell(n, 'שמעון. גם אתה כאן. ניקנור עמד הבוקר בפתח וקרא בשמי. הוא מבטיח לי חיים, בשם אספסיאנוס.', 'אני חושב לצאת אליו.'));
      const r = await choose(man, 'שמעו את המסתתרים', 'אתה, שאמרת לנו למות על החירות, תצא אליהם? לא. איש לא יוצא מכאן חי. מה אתה אומר, זר?', ['מי שחי יכול עוד לספר מה קרה כאן.', 'יש כאן אישה וילד. הם לא החליטו את זה.', 'לא אחליט בשביל אחרים.'], ['לספר? למי? מי ישמע?', 'שילכו. בלילה, אם יש להם מזל. איתם אין לנו דין.', 'אז תשתוק, ותן לנו.']);
      await meet(yos, 'שמעו את יוסף', (n) => tell(n, 'הם לא מוותרים. אמרתי להם שנטיל גורל. אולי אלוהים יחליט, ואולי המספרים.', 'אתה לא חייב להישאר לזה. קח את האישה ואת הילד. מאחוריי יש יציאה, והלילה יהיה חשוך.'));
      clock(22.8); toast('לילה'); window.__mist = 0.012; const out = pt(k.south); say('מרים', 'אנחנו מוכנים. אל תביט אחורה.'); const f3 = flood(110), g2 = patrol(f3, [[mid(h, out, 0.55, 12), mid(h, out, 0.6, -10)]], 'שומר רומי');
      await creep('צאו בחושך אל המדרון', out, 6, hd, g2, 'עצור!'); mir.follow = kid.follow = 0; P.rep('people', 14); P.rep('romans', -4); P.add('speech', r === 1 ? 10 : 4); await meet(mir, 'היפרדו ממרים', (n) => tell(n, 'מכאן אני מכירה את הדרך. אם תגיע למגדל, חפש את הסירות. אומרים שמי שיש לו סירה עוד חופשי.')); return seen ? 'מרים ובנה יצאו מיודפת, אחרי קרב בסמטה.' : 'מרים ובנה יצאו מיודפת בלי שאיש ראה.';
    } },

  // War 3.462-542
  { id: 'boats', site: 'magdala', from: 'court', date: [5, 8, 67], hour: 9, fighter: true, title: 'הסירות', where: 'מגדל, על הכינרת', src: 'יוספוס, מלחמת היהודים ג׳ 462 עד 542', brief: 'אלול 67. טיטוס מול מגדל עם שש מאות פרשים, ובתוך העיר רבים אם להילחם.',
    truth: 'טיטוס שמע את המריבה בתוך העיר, רכב דרך המים, במקום שאין בו חומה, ונכנס. רבים ברחו לסירות. למחרת בנו הרומאים רפסודות וניצחו באגם. יוספוס מונה ששת אלפים וחמש מאות הרוגים, ואחריהם זקנים שהוצאו להורג, צעירים שנשלחו לנירון ושבויים שנמכרו לעבדות.',
    async play() {
      const k = kit('magdala'), free = flood(40), at = near(free, p, 4, 7, 0.4), elder = npc(at[0], 'local', { name: 'זקן מאנשי מגדל', appearance: 21 }), reb = npc(at[2], 'local', { name: 'לוחם שבא מבחוץ', group: 'bandit' });
      await meet(elder, 'דברו עם הזקן', (n) => tell(n, 'המלחמה הזאת לא שלנו. לנו יש רשתות, בתים וסירות. האנשים האלה באו מבחוץ עם ישוע בן שפט, ועכשיו טיטוס עומד מולנו.', 'אם נפתח את השער, אולי יבחין בינינו לבינם. אם הם יישארו כאן, הוא לא יבחין.'));
      await persuade(reb, 'דברו עם הלוחם', 'הזקנים רוצים למכור אותנו. שמעת אותם? לפני שנילחם ברומאים, נצטרך להילחם בהם.', ['הם בוגדים. תתחיל בהם.', 'תצעקו פחות. הרומאים מעבר לשוחה, ושומעים כל מילה.', 'אז תלכו מכאן.'], 1, 'אתה צודק. שקט, כולם! שקט!', 'ואתה מי, שתגיד לי?'); say('שמעון', 'מאוחר. הם שמעו.'); await wait(2.5); quake(0.4); say('לוחם', 'הפרשים! הם רוכבים בתוך המים! שם אין חומה!'); await wait(3);
      const q = pt(k.quay); await reach('אל הרציף', q, 9); await fight({ at: q, foes: 9, allies: 3, label: 'עצרו את הפרשים על הרציף', near: 60, free: flood(30) });
      const f2 = flood(60), c = near(f2, q, 5, 14, 0.8), who = [['רחל, עם תינוקת', 7, 'הסירה של אחי במזח. אבל אני לא עוברת שם לבד.'], ['אליעזר, תופר רשתות', 21, 'את הרשתות אני משאיר. את הידיים אני לוקח.'], ['יואל, בן שתים עשרה', 6, 'אבא אמר לי לחכות כאן. הוא לא חוזר, נכון?']];
      const people = who.map(([name, appearance], i) => npc(c[i], 'local', { name, appearance, kid: i === 2 })); for (let i = 0; i < 3; i++) { await meet(people[i], 'אספו את מי שנשאר על הרציף', (n) => tell(n, who[i][2])); people[i].follow = 1.8 + i * 1.1; }
      const pier = pt(k.pier), fish = npc(pick(flood(120), pier.x - 2, pier.z - 3), 'local', { name: 'שמואל הדייג', appearance: 9 }); say('אליעזר', 'מהר, אל המזח. הם כבר בבתים.'); await reach('הובילו אותם אל המזח', pier, 6);
      const r = await choose(fish, 'דברו עם הדייג', 'יש לי מקום לשלושה, ואולי לעוד אחד. לאן לחתור?', ['צפונה, אל המים העמוקים. מחר הם יבנו רפסודות.', 'מזרחה, אל גמלא.', 'קרוב לחוף, ותחזור לעוד אנשים.'], ['רפסודות? אז נתרחק מן החוף עוד הלילה. טוב שאמרת.', 'גמלא. שם עוד לא נפלו. אבל איתנו או בלעדינו, גם אליה הם יגיעו.', 'אחזור פעם אחת. לא יותר. יש לי ילדים.']);
      const boat = window.__northBoat(pier, k); for (const n of [...people, fish]) { n.follow = 0; n.combat = 'boat'; } await boat.leave([fish, ...people]); boat.gone(); P.rep('people', [12, 12, 16][r]); P.rep('rebels', 4); P.rep('romans', -8); say('שמעון', 'הלילה הם באגם. מחר יהיו שם גם הרומאים.'); await wait(4); return ['הסירה יצאה צפונה, אל המים העמוקים.', 'הסירה יצאה מזרחה, אל גמלא.', 'הסירה יצאה, וחזרה עוד פעם אחת.'][r];
    } },

  // War 4.1-83
  { id: 'tower', site: 'gamla', from: 'street', date: [6, 22, 67], hour: 16, fighter: true, title: 'המגדל', where: 'גמלא', src: 'יוספוס, מלחמת היהודים ד׳ 1 עד 83; שמריה גוטמן, חפירות גמלא', brief: 'כ״ב בתשרי 67. גמלא הדפה את הרומאים פעם אחת, והיא רעבה. בלילה חופרים מתחת למגדל.',
    truth: 'בהסתערות הראשונה קרסו גגות הבתים תחת הרומאים. אחר כך גלגלו שלושה חיילים מן הלגיון החמישה עשר חמש אבנים מיסוד המגדל, והוא נפל. בכ״ג בתשרי נכנסו הרומאים, וסערה נשבה מול המגינים. יוספוס כותב שארבעת אלפים נהרגו, שיותר מחמשת אלפים מתו בצוק, ושרק שתי נשים ניצלו, בנות אחותו של פיליפוס. בחפירה נמצאו אבני בליסטרה, מאות ראשי חצים והפרצה בחומה.',
    async play() {
      const k = kit('gamla'), free = flood(40), at = near(free, p, 4, 6, 0.4), cap = npc(at[0], 'local', { name: 'יוסף, ממפקדי גמלא', group: 'bandit' });
      await meet(cap, 'דברו עם יוסף', (n) => tell(n, 'הם כבר היו בפנים פעם אחת. הם עלו על הגגות, והגגות נפלו איתם. בית על בית, כל המדרון.', 'מאז הם מחכים. מי שיכול היה לברוח ברח דרך הנקיקים. מי שנשאר לא אכל כבר ימים. בבית למטה נשארו שני שקי שעורה. תביא אותם אל בית הכנסת.'));
      const low = pt(k.lowerHouse), syn = pt(k.synagogueDoor); await haul(low, syn, 2, 'שעורה אל בית הכנסת', { kind: 'sack', up: 'הרמת השק', down: 'הנחת השק' }); const f2 = flood(30), w = npc(pick(f2, syn.x + 3, syn.z + 3, [syn]), 'local', { name: 'חנה, המחלקת', appearance: 4 });
      const r = await choose(w, 'דברו עם חנה', 'שני שקים לעיר שלמה. למי לתת קודם?', ['לילדים.', 'ללוחמים. בלי חומה אין ילדים.', 'שווה לכולם.'], ['כך חשבתי. הגדולים יחכו עוד לילה.', 'אולי אתה צודק. תגיד את זה לאימהות.', 'קומץ לכל אחד. זה לא אוכל, זה סימן.']); P.rep('people', [10, -2, 6][r]); P.rep('rebels', [2, 8, 4][r]);
      clock(4.4); toast('האשמורת האחרונה'); const br = pt(k.breach), by = pick(flood(90), k.street[0], k.street[1]); await doAt('הקשיבו לאדמה ליד המגדל', 'הקשבה', by, 2, 3.5); say('שמעון', 'גרירה של אבן. מתחתינו. הם מוציאים את היסוד!'); await wait(3); say('שומר', 'רדו מן המגדל! רדו!'); await wait(2);
      quake(1.6); await state('gamla', 'breached'); say('חנה', 'המגדל נפל!'); await wait(4); clock(8.5); setDate(6, 23); toast('כ״ג בתשרי'); say('יוסף', 'טיטוס בפנים, עם מאתיים פרשים. לפרצה!'); await fight({ at: pick(flood(50), br.x, br.z), foes: 10, allies: 4, label: 'החזיקו את הפרצה', near: 60, free: flood(34) });
      const f3 = flood(30), c = near(f3, p, 3, 7, 0.7), a = npc(c[0], 'local', { name: 'בת אחותו של פיליפוס', appearance: 7 }), b = npc(c[1], 'local', { name: 'אחותה', appearance: 4 }); await meet(a, 'דברו עם שתי האחיות', (n) => tell(n, 'כולם עולים למעלה, אל הצוק. שם אין לאן ללכת. אבל אם נישאר כאן, הם יגיעו תוך רגע.')); a.follow = 2; b.follow = 3.2;
      window.__mist = 0.012; const top = pt(k.summit); say('יוסף', 'הרוח נגדנו! החצים שלנו חוזרים אלינו!'); await reach('הובילו את שתי האחיות אל הפסגה', top, 7); const f4 = flood(26), hole = pick(f4, top.x - 9, top.z + 6); a.follow = b.follow = 0; a.goal = pick(f4, hole.x + 1, hole.z); b.goal = pick(f4, hole.x - 1, hole.z);
      await doAt('מצאו להן מקום מסתור בין הסלעים', 'כיסוי הפתח', hole, 2.4, 3); say('בת אחותו של פיליפוס', 'לא נצא עד שיהיה שקט. גם אם זה יימשך ימים.'); await wait(4); gone(a); gone(b); P.rep('people', 12); P.rep('romans', -8); return 'גמלא נפלה. שתי האחיות נשארו מוסתרות בין הסלעים.';
    } },
];

// Samuel's boat, tied to the end of the pier: it takes its people out on the lake and is gone
window.__northBoat = (pier, k) => {
  const g = new THREE.Group(), WL = window.__seaAt(pier.x, pier.z), x = pier.x, z = pier.z + 6; for (const [geo, dx, dy, dz, c, cloth] of window.__boatParts(THREE, true)) { const m = new THREE.Mesh(geo, cloth ? (window.__leather || new THREE.MeshStandardMaterial({ color: 0xcabf9f, side: THREE.DoubleSide })) : new THREE.MeshStandardMaterial({ color: new THREE.Color(...c), roughness: 0.9 })); if (cloth && !geo.attributes.color) m.material = new THREE.MeshStandardMaterial({ color: 0xcabf9f, side: THREE.DoubleSide }); m.position.set(dx, dy, dz); m.castShadow = true; g.add(m); } g.position.set(x, WL, z); g.rotation.y = -Math.PI / 2; window.__scene.add(g);
  return { leave(crew) { M.label = 'ראו את הסירה יוצאת'; M.mark = null; let t = 0; return M.until((dt) => { t += dt; const d = Math.max(0, t - 1.5); g.position.z = z + d * d * 0.12 * Math.min(1, 12 / Math.max(d, 1)); g.position.y = WL + 0.05 * Math.sin(t * 1.7); g.rotation.z = 0.02 * Math.sin(t * 1.3); crew.forEach((n, i) => { n.x = g.position.x + (i % 2 ? 0.45 : -0.45); n.z = g.position.z - 1.8 + i * 1.2; n.y = n.visualY = g.position.y + 0.25; n.gait = 0; n.angle = Math.PI / 2 * (i === 0 ? 1 : 1); }); return t > 13; }); },
    gone() { window.__scene.remove(g); g.traverse((o) => o.geometry && o.geometry.dispose()); } };
};

{ const later = (document.documentElement.dataset.later || '').split(','); for (let i = list.length; i--;) if (later.includes(list[i].site)) list.splice(i, 1); } // sites this build leaves out (build.mjs --without)
list.forEach((s, i) => Object.assign(s, { group: 'north', after: i ? list[i - 1].id : null, set: () => stage(s), site_ready: () => !!kit(s.site) }));
window.__storyList.push(...list);
{ const m = /[?#&]story[=-](\w+)/.exec(location.search + location.hash); if (m) window.__storyLink(m[1]); } // claude.ai passes on only a plain #name, so #story-ram
})();
