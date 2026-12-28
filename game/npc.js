// npc.js: every person and every animal is somebody.
//   People: a name, a father, a trade and a home that stay theirs, and a memory of the player. Who only stood about at the stalls and in the towns
//   (avenue.js) wakes as the player comes near and joins the crowd, with the same clothes, in the same place, and the mind of mind.js.
//   Animals: each has its own temper and comes to trust a calm hand. Sheep, goats, dogs, donkeys, mules and camels can be stroked, hens fed.
// Names: the commonest ones on ossuaries and in Josephus. The trades are those of the Mishnah and of the finds in the city. Who has which is made up.
(() => {
'use strict';
const phone = matchMedia('(pointer: coarse)').matches, R = (a, b) => a + (b - a) * Math.random();
const hash = (id, k) => { const v = Math.sin((id % 99991) * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
const NAMES = {
  jew: [['שמעון', 'יוסף', 'אלעזר', 'יהודה', 'יוחנן', 'יהושע', 'חנניה', 'יונתן', 'מתתיה', 'מנחם', 'חנן', 'יעקב', 'לוי', 'זכריה', 'ישמעאל'], ['מרים', 'שלומציון', 'שלומית', 'מרתא', 'יוחנה', 'שפירא', 'חנה', 'אימא']],
  greek: [['פילון', 'ניקנור', 'דמטריוס', 'תאודורוס', 'אפולוניוס', 'זנון', 'הראקלידס'], ['בריניקי', 'קלאופטרה', 'אירנה']],
  nabatean: [['מליכו', 'עבדת', 'חרתת', 'ואאלו', 'שלי'], ['שקילת', 'חלדו']],
  idumean: [['קוסנתן', 'קוסגבר', 'שמעון', 'יעקב', 'פנחס'], ['מרים', 'קיפרוס']] };
const TRADE = { // [he, she]
  local: [['נפח', 'אורגת'], ['נגר', 'טווה צמר'], ['סתת', 'אופה'], ['סנדלר', 'תופרת'], ['סבל', 'מוכרת ירק'], ['שואב מים', 'שואבת מים'], ['קדר', 'קולעת סלים'], ['צורף', 'כובסת'], ['סופר', 'רוקחת בשמים']],
  pilgrim: [['מציפורי', 'מציפורי'], ['מכפר נחום', 'מכפר נחום'], ['מחברון', 'מחברון'], ['מיפו', 'מיפו'], ['מבבל', 'מבבל'], ['מלוד', 'מלוד'], ['מעבר הירדן', 'מעבר הירדן']],
  traveler: [['מיריחו', 'מיריחו'], ['מבית לחם', 'מבית לחם'], ['ממודיעין', 'ממודיעין'], ['מעין גדי', 'מעין גדי']],
  merchant: [['סוחר שמן', 'סוחרת שמן'], ['סוחר תבלינים', 'סוחרת תבלינים'], ['סוחר בדים', 'סוחרת בדים'], ['סוחר כדים', 'סוחרת כדים'], ['סוחר פירות', 'סוחרת פירות']],
  villager: [['איכר', 'איכרה'], ['כורם', 'כורמת'], ['בעל בית בד', 'בעלת בית בד'], ['רועה', 'רועה']] };
const FIXED = { priest: 'כהן', soldier: 'חייל בחיל העזר', shepherd: 'רועה', farmer: 'איכר', publican: 'מוכס', changer: 'שולחני', beggar: 'עני', bandit: 'שודד', pharisee: 'מן הפרושים', essene: 'מן האיסיים', greek: 'סוחר מקיסריה', nabatean: 'סוחר מפטרה' };
const HOME = ['בעיר העליונה', 'בעיר התחתונה', 'ליד השוק העליון', 'ליד בריכות בית חסדא', 'בסמטה שמתחת לחומה'];

// ---------- people ----------
const she = n => !n.kid && n.kind !== 'priest' && n.kind !== 'soldier' && !n.shepherd && (!n.group || n.group === 'villager') && (n.appearance ?? n.id) % 3 === 1;
function who(n) { // the same person every time one asks
  if (n.who) return n.who;
  const id = n.appearance ?? n.id, f = n.kid ? id % 2 === 1 : she(n), set = NAMES[n.group === 'greek' || n.kind === 'soldier' ? 'greek' : n.group === 'nabatean' ? 'nabatean' : n.people === 'idumean' ? 'idumean' : 'jew'];
  const of = (a, k) => a[Math.floor(hash(n.id * 7 + id, k) * a.length)], name = of(set[f ? 1 : 0], 1); let father = of(set[0], 2); if (father === name) father = set[0][(set[0].indexOf(father) + 1) % set[0].length];
  const trade = n.kid ? null : n.shepherd ? 'רועה' : FIXED[n.group] || FIXED[n.kind] || of(TRADE[n.group === 'villager' ? 'villager' : n.kind] || TRADE.local, 3)[f ? 1 : 0];
  return n.who = { name, father, f, trade, home: n.kind === 'local' && !n.group ? of(HOME, 4) : null, met: 0 };
}
const say = (el, parts) => el.replaceChildren(...parts.filter(Boolean).map(t => Object.assign(document.createElement('span'), { textContent: t }))); // each part by itself, so that it is found in the English list
const title = w => [w.name, w.f ? ' בת ' : ' בן ', w.father, w.trade && ' · ', w.trade];
const mood = n => { // how he is just now: what he wants most, and what the day does to him
  const W = __mind.look(), m = n.mind, f = who(n).f;
  if (W.rain > .45) return 'הגשם הזה טוב לבורות, אבל נרטבתי עד העצם.';
  if (W.night) return 'כבר לילה, והעיניים נסגרות.';
  if (W.fast) return 'יום צום היום. קשה, אבל מחזיקים.';
  let best = null, top = .55; if (m) for (const k of ['water', 'eat', 'shade', 'pray', 'kin', 'talk']) { const v = m.need[k] || 0; if (v > top) { top = v; best = k; } }
  if (best === 'shade' && W.heat < .4) best = null;
  return { water: f ? 'אני צמאה. עוד מעט אלך אל הבאר.' : 'אני צמא. עוד מעט אלך אל הבאר.', eat: f ? 'אני רעבה. לא אכלתי מאז הבוקר.' : 'אני רעב. לא אכלתי מאז הבוקר.', shade: 'חם לי. צריך למצוא צל.', pray: 'הלב שלי בתפילה היום.', kin: 'אני רוצה לחזור אל המשפחה.', talk: 'טוב לדבר עם מישהו. היום עוד לא דיברתי עם איש.' }[best] || (f ? 'ברוך השם, אני מרוצה מן היום.' : 'ברוך השם, אני שבע רצון מן היום.');
};
let ask = null;
function meet(n) { // called when a talk begins (journey.js)
  if (!ask) { ask = Object.assign(document.createElement('button'), { id: 'asks3' }); $('choices').prepend(ask); ask.onclick = answer; }
  const w = who(n), words = $('words'), old = w.met && w.known; ask.hidden = false; ask.textContent = w.known ? 'מה שלומך?' : 'איך קוראים לך?';
  if (w.known) say($('speaker'), title(w));
  const pre = n.mind && n.mind.scared && time - n.mind.scared < 90 ? 'כמעט נפגעתי ממך קודם! ' : old ? 'שוב נפגשנו. ' : ''; // people remember
  if (pre) words.prepend(Object.assign(document.createElement('span'), { textContent: pre })); w.met++;
}
function answer() {
  const n = speaking; if (!n) return; const w = who(n); n.talk = 36;
  if (w.known) { say($('words'), [mood(n)]); return; }
  w.known = true; const kin = n.kin && !n.kin.gone && who(n.kin);
  say($('words'), ['אני ', w.name, w.f ? ' בת ' : ' בן ', w.father, w.trade && ', ', w.trade, '. ', n.kid && (w.f ? 'אני עוזרת לאמא בבית. ' : 'אני עוד לומד לקרוא. '), w.home && 'הבית שלי ', w.home, w.home && '. ', kin && 'באתי לכאן יחד עם ', kin && kin.name, kin && '.']);
  say($('speaker'), title(w)); ask.textContent = 'מה שלומך?';
}

// ---------- those who stand at the stalls and in the towns wake when the player comes ----------
const awake = new Set(), MOST = phone ? 10 : 20, WAKE = phone ? 14 : 16;
function wake(q) {
  const f = q.kind[0] === 'f', app = q.app ?? 3 * 7001 + (f ? 1 : 0), y = height(q.x, q.z, q.y); if (y == null || Math.abs(y - q.y) > 0.7) return;
  const n = { x: q.x, z: q.z, y, visualY: y, id: 300000 + app, appearance: app, kind: q.job === 'seller' ? 'merchant' : 'local', job: q.job, home: [q.x, q.z], path: q.tour ? q.tour.map(a => [a[0], a[2]]) : null, index: q.leg || 0, phase: R(0, 6.28), angle: -q.yaw, look: 0, wave: 0, wait: R(4, 25),
    vx: 0, vz: 0, gait: 0, grace: 0, s: q.scale / (f ? 0.96 : 1), pace: q.pace || R(0.9, 1.3), cool: R(5, 20), stuck: 0, color: npcCloth[app % npcCloth.length], talk: 0, chat: 0, buddy: null, stood: q, who: q.who, _av: Object.assign(Object.create(null), q, { b: q.a, v: 0, w: 0, t: 0, extra: false, tour: null }) };
  if (n.path) n.wait = 0; q.woke = n; awake.add(n); crowd.push(n);
}
function sleep(n) { const i = crowd.indexOf(n); if (i >= 0) crowd.splice(i, 1); __mind.quit(n); awake.delete(n); n.stood.who = n.who; n.stood.woke = null; }
let look = 0;
(window.__frameFX ||= []).push(() => {
  if (time < look && look - time < 1 || !window.__avenue || window.__arriving) return; look = time + 0.25;
  const L = __avenue.stood ? __avenue.stood() : [], here = new Set(L), up = window.__flight?.on;
  for (const n of awake) if (n !== speaking && (!here.has(n.stood) || Math.hypot(n.x - p.x, n.z - p.z) > WAKE * 2.2 && __mind.gone(n) && Math.hypot(n.home[0] - p.x, n.home[1] - p.z) > WAKE)) sleep(n);
  if (up || awake.size >= MOST) return;
  const near = L.filter(q => !q.woke && q.seen && q.job !== 'soldier' && Math.hypot(q.x - p.x, q.z - p.z) < WAKE && Math.abs(q.y - p.y) < 4).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z)).slice(0, MOST - awake.size), born = [];
  for (const q of near) { wake(q); if (q.woke) born.push(q.woke); }
  for (const n of born) if (!n.chat && n.kind !== 'merchant' && !n.path) { const o = born.find(o => o !== n && !o.chat && o.kind !== 'merchant' && !o.path && Math.hypot(o.x - n.x, o.z - n.z) < 1.8); if (o) { n.chat = o.chat = R(8, 30); n.buddy = o; o.buddy = n; n.wait = o.wait = n.chat; } } // they stood in talk: they finish it
});

// ---------- animals ----------
const KIND = { sheep: ['ליטוף הכבשה', 'sheep', ['הכבשה נצמדת אל היד.', 'הכבשה מרחרחת את השרוול שלך.', 'הכבשה עומדת רגע בשקט, וחוזרת לעשב.']],
  goat: ['ליטוף העז', 'sheep', ['העז דוחפת את הראש אל היד.', 'העז מנסה לנגוס בשולי הבגד.', 'העז מביטה בך בלי פחד.']],
  dog: ['ליטוף הכלב', 'dog', ['הכלב מכשכש בזנב, ויוצא איתך לדרך.', 'הכלב מלקק את היד, ומתלווה אליך.']],
  guard: ['ליטוף הכלב', 'dog', ['הכלב נרגע. עכשיו הוא מכיר אותך.', 'הכלב מרחרח את היד, וחוזר לשמור על העדר.']],
  donkey: ['ליטוף החמור', 'donkey', ['החמור מזיז אוזן ומרכין את הראש.', 'החמור נושף חם אל כף היד.']],
  mule: ['ליטוף הפרד', 'donkey', ['הפרד עומד יציב ונותן ללטף את הצוואר.']],
  camel: ['ליטוף הגמל', 'camel', ['הגמל נאנח, וממשיך ללעוס.', 'הגמל מביט בך מלמעלה, ולא זז.']] };
function nearest() {
  let best = null, bd = 1.9; const see = (o, k, r = 0) => { const dx = o.x - p.x, dz = o.z - p.z, d = Math.hypot(dx, dz) - r; if (d < bd && Math.abs((o.y ?? p.y) - p.y) < 1.2 && dx * Math.sin(p.heading) - dz * Math.cos(p.heading) > -0.3) { bd = d; best = [o, k]; } };
  for (const b of flock) see(b, b.dog ? (b.roam ? 'dog' : 'guard') : b.goat ? 'goat' : 'sheep');
  for (const b of beasts) see(b, b.beast === 'mule' ? 'mule' : 'donkey', 0.4);
  for (const V of window.__caravan?.list || []) for (const c of V.camels) see(c, 'camel', 0.8);
  if (best) return best;
  if (window.__hens?.flocks) for (const F of __hens.flocks.values()) if (!F.feed && !F.roost && F.birds.some(b => Math.hypot(b.x - p.x, b.z - p.z) < 5)) return [F, 'hens'];
  return null;
}
function stroke(b, k) {
  const [, call, lines] = KIND[k]; b.trust = Math.min(1, (b.trust || 0) + 0.4); const face = [p.x, p.z];
  if (k === 'dog') { b.tame = 1; b.friend = time + 240; } else if (k === 'guard') b.tame = 1;
  if (b.st !== undefined) { b.st = 'alert'; b.until = time + 4; b.want = 0; b.turnTo = face; } if (b.beast) { b.calm = time + 60; b.balk = 0; }
  if (k === 'camel') b.call = 1; animalCall(call, b.x, b.z, k === 'camel' ? 0.45 : 0.3); toast(lines[Math.floor(Math.random() * lines.length)]);
}
function feed(F) { F.feed = { x: p.x + Math.sin(p.heading) * 1.5, z: p.z - Math.cos(p.heading) * 1.5, t: 14 }; for (const b of F.birds) { b.tm = 0; b.st = 'stand'; } toast('פיזרת חופן שעורה. התרנגולות רצות אליך.'); }
const room = window.__room, before = room.extra;
room.extra = () => { const e = before && before(); if (e || p.riding || window.__sail?.aboard || window.__flight?.on || p.pace > 1.6) return e; const q = nearest(); return q ? q[1] === 'hens' ? { label: 'פיזור גרעינים לתרנגולות', run: () => feed(q[0]) } : { label: KIND[q[1]][0], run: () => stroke(...q) } : null; };
window.__npc = { who, meet, she, awake, nearest, stroke, feed, mood };
})();
