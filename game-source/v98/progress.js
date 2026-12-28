'use strict';
// What the player has become: five skills, the standing with four groups, and gear. Kept in localStorage (house.prog).
// Every value does something in play: see k below, read by missions.js, combat.js, street.js and stories.js.
(() => {
const KEY = 'house.prog', STEPS = [0, 20, 50, 95, 155, 230];
const SKILLS = { speech: ['דיבור', 'נפתחות תשובות נוספות בשיחות'], stealth: ['הסתרה', 'שומרים מבחינים בך לאט יותר'], fight: ['לחימה', 'המכות חזקות יותר, והפגיעות בך קלות יותר'], craft: ['מלאכה', 'עבודת כפיים מסתיימת מהר יותר'], lore: ['ידע', 'רמזים נוספים בסיפורים'] };
const GROUPS = { priests: 'הכוהנים', rebels: 'המורדים', romans: 'הרומאים', people: 'אנשי הארץ' };
// gear: name, what it does, price in prutot (0 = only received in a story)
const GEAR = { cloak: ['גלימת צמר כהה', 'שומרים מבחינים בך פחות', 14], sandals: ['סנדלי עור כפולים', 'הכוח מתאושש מהר יותר', 10], bread: ['צידה לדרך', 'הכוח חוזר מהר יותר בקרב', 6], shield: ['מגן עץ ועור', 'פגיעות קלות יותר בקרב', 0], knife: ['סכין של חוצב', 'מלאכה מהירה יותר', 0], ring: ['טבעת חותם', 'אנשים מקשיבים לך יותר', 0] };
let D = { s: {}, r: {}, g: [] }; try { D = Object.assign(D, JSON.parse(localStorage.getItem(KEY)) || {}); } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch {} };
const level = (k) => { let l = 0; while (l < 5 && (D.s[k] || 0) >= STEPS[l + 1]) l++; return l; }, has = (g) => D.g.includes(g), k = {};
function tune() {
  k.craft = (1 + 0.12 * level('craft')) * (has('knife') ? 1.2 : 1); k.seen = (1 - 0.09 * level('stealth')) * (has('cloak') ? 0.82 : 1) * ((D.r.romans || 0) < -30 ? 1.12 : 1);
  k.hit = 1 + 0.07 * level('fight'); k.hurt = (1 - 0.06 * level('fight')) * (has('shield') ? 0.8 : 1); k.speech = level('speech') + (has('ring') ? 1 : 0); k.lore = level('lore'); k.rest = has('sandals') ? 1.35 : 1; k.stamina = has('bread') ? 0.25 : 0;
}
tune();
const mood = (v) => v <= -40 ? 'עוינים' : v < -10 ? 'חושדים' : v < 15 ? 'אדישים' : v < 45 ? 'מכבדים' : 'נאמנים לך';
const P = window.__prog = { k, level, has, get coins() { return trip.state.coins; },
  add(s, n) { const a = level(s); D.s[s] = Math.min(STEPS[5], (D.s[s] || 0) + n); save(); const b = level(s); if (b > a) { tune(); setTimeout(() => { toast(SKILLS[s][0] + ' · דרגה ' + b + ' · ' + SKILLS[s][1]); note(784, 1046, 0.3, 0.05); }, 900); } },
  rep(g, n) { if (!n) return; D.r[g] = Math.max(-100, Math.min(100, (D.r[g] || 0) + n)); save(); tune(); }, standing: (g) => D.r[g] || 0,
  give(g) { if (has(g)) return; D.g.push(g); save(); tune(); toast(GEAR[g][0] + ' · ' + GEAR[g][1]); },
  pay(n) { trip.state.coins += n; saveBag(); },
  page() {
    const { view, add, go } = sheetPage('ציוד והתקדמות');
    add('h2', persona === 'fighter' ? 'שמעון בר גיורא' : 'חנוך'); add('span', trip.state.coins + ' פרוטות', 'wallet');
    add('h3', 'כישורים'); for (const s in SKILLS) { const l = level(s), row = add('div', '', 'pRow'), b = document.createElement('b'), i = document.createElement('i'), t = document.createElement('small'); b.textContent = SKILLS[s][0]; t.textContent = 'דרגה ' + l + ' · ' + SKILLS[s][1]; const lo = STEPS[l], hi = STEPS[Math.min(5, l + 1)]; i.style.setProperty('--v', l === 5 ? 1 : ((D.s[s] || 0) - lo) / (hi - lo)); row.append(b, i, t); }
    add('h3', 'איך רואים אותך'); for (const g in GROUPS) { const v = D.r[g] || 0, row = add('div', '', 'pRow rep'), b = document.createElement('b'), i = document.createElement('i'), t = document.createElement('small'); b.textContent = GROUPS[g]; t.textContent = mood(v); i.style.setProperty('--v', (v + 100) / 200); row.append(b, i, t); }
    add('h3', 'ציוד'); if (!D.g.length) add('p', 'עוד אין לך ציוד מיוחד. קונים אותו בחנויות, או מקבלים אותו בסיפורי הארץ.', 'muted');
    for (const g of D.g) { const row = add('div', '', 'pRow'), b = document.createElement('b'), t = document.createElement('small'); b.textContent = GEAR[g][0]; t.textContent = GEAR[g][1]; row.append(b, t); }
    go('גלגל הציוד', () => { panel.close(); window.__wheel(); }); go('סיפורי הארץ', () => window.__stories.page(), 'secondary'); go('לכל המשימות', () => adventureBook(), 'secondary');
  },
  shop: () => Object.keys(GEAR).filter((g) => GEAR[g][2] && !has(g)).map((g) => [g, ...GEAR[g]]),
};
document.head.append(Object.assign(document.createElement('style'), { textContent: `
.pRow{display:grid;grid-template-columns:7.5em 1fr;gap:2px 12px;align-items:center;margin:10px 0}.pRow small{grid-column:2;opacity:.8;font-size:max(13px,.85em)}.pRow i{height:7px;border-radius:4px;background:linear-gradient(to left,#a9762f calc(var(--v)*100%),rgba(90,60,25,.25) 0)}[dir=ltr] .pRow i{background:linear-gradient(to right,#a9762f calc(var(--v)*100%),rgba(90,60,25,.25) 0)}
.pRow.rep i{background:linear-gradient(to left,#8d3427,#b99a5c 50%,#4f7046);position:relative}[dir=ltr] .pRow.rep i{background:linear-gradient(to right,#8d3427,#b99a5c 50%,#4f7046)}.pRow.rep i:after{content:'';position:absolute;top:-4px;width:4px;height:15px;border-radius:2px;background:#2c1b0c;inset-inline-start:calc(var(--v)*100% - 2px)}` }));
})();
