'use strict';
// What the player has become: five skills, the standing with four groups, and gear. Kept in localStorage (house.prog).
// Every value does something in play: see k below, read by missions.js, combat.js, street.js and stories.js.
(() => {
const KEY = 'house.prog', STEPS = [0, 20, 50, 95, 155, 230];
const SKILLS = { speech: ['דיבור', 'נפתחות תשובות נוספות בשיחות'], stealth: ['הסתרה', 'שומרים מבחינים בך לאט יותר'], fight: ['לחימה', 'המכות חזקות יותר, והפגיעות בך קלות יותר'], craft: ['מלאכה', 'עבודת כפיים מסתיימת מהר יותר'], lore: ['ידע', 'רמזים נוספים בסיפורים'] };
const GROUPS = { priests: 'הכוהנים', rebels: 'המורדים', romans: 'הרומאים', people: 'אנשי הארץ' };
// gear: name, what it does, price in issars (24 to the denarius, a day's wage) (0 = only received in a story)
const GEAR = { cloak: ['גלימת צמר כהה', 'שומרים מבחינים בך פחות', 14], sandals: ['סנדלי עור כפולים', 'הכוח מתאושש מהר יותר', 10], bread: ['צידה לדרך', 'הכוח חוזר מהר יותר בקרב', 6], shield: ['מגן עץ ועור', 'פגיעות קלות יותר בקרב', 12], axe: ['גרזן', 'מכה כבדה', 9], spear: ['חנית', 'דקירה ארוכה', 16], bow: ['קשת מורכבת', 'פגיעה מרחוק', 26], cap: ['כובע לבד', 'כובע של עובדים', 4], knife: ['סכין של חוצב', 'מלאכה מהירה יותר', 0], ring: ['טבעת חותם', 'אנשים מקשיבים לך יותר', 0] };
let D = { s: {}, r: {}, g: [] }; try { D = Object.assign(D, JSON.parse(localStorage.getItem(KEY)) || {}); } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch {} };
const level = (k) => { let l = 0; while (l < 5 && (D.s[k] || 0) >= STEPS[l + 1]) l++; return l; }, has = (g) => D.g.includes(g), k = {};
function tune() {
  const worn = window.__gear.sum(); // only what is worn counts (gear.js)
  k.craft = (1 + 0.12 * level('craft')) * (has('knife') ? 1.2 : 1); k.seen = (1 - 0.09 * level('stealth')) * worn.seen * ((D.r.romans || 0) < -30 ? 1.12 : 1);
  k.hit = 1 + 0.07 * level('fight'); k.hurt = (1 - 0.06 * level('fight')) * worn.hurt; k.speech = level('speech') + (has('ring') ? 1 : 0); k.lore = level('lore'); k.rest = worn.rest; k.stamina = has('bread') ? 0.25 : 0;
}
tune();
const mood = (v) => v <= -40 ? 'עוינים' : v < -10 ? 'חושדים' : v < 15 ? 'אדישים' : v < 45 ? 'מכבדים' : 'נאמנים לך';
const P = window.__prog = { k, level, has, tune, GEAR, get coins() { return trip.state.coins; },
  add(s, n) { const a = level(s); D.s[s] = Math.min(STEPS[5], (D.s[s] || 0) + n); save(); const b = level(s); if (b > a) { tune(); setTimeout(() => { toast(SKILLS[s][0] + ' · דרגה ' + b + ' · ' + SKILLS[s][1]); note(784, 1046, 0.3, 0.05); }, 900); } },
  rep(g, n) { if (!n) return; D.r[g] = Math.max(-100, Math.min(100, (D.r[g] || 0) + n)); save(); tune(); }, standing: (g) => D.r[g] || 0,
  give(g, quiet) { if (has(g)) return; D.g.push(g); save(); window.__gear.got(g); tune(); if (quiet) return; toast(GEAR[g][0] + ' · ' + GEAR[g][1]); },
  pay(n) { trip.state.coins += n; saveBag(); },
  page(skills) {
    if (skills !== true && window.__threeEng) return window.__gear.page();
    const { view, add, go } = sheetPage('כישורים ומוניטין');
    go('חזרה לציוד', () => window.__gear.page(), 'secondary'); add('span', trip.state.coins + ' איסרים', 'wallet');
    add('h3', 'כישורים'); for (const s in SKILLS) { const l = level(s), row = add('div', '', 'pRow'), b = document.createElement('b'), i = document.createElement('i'), t = document.createElement('small'); b.textContent = SKILLS[s][0]; t.textContent = 'דרגה ' + l + ' · ' + SKILLS[s][1]; const lo = STEPS[l], hi = STEPS[Math.min(5, l + 1)]; i.style.setProperty('--v', l === 5 ? 1 : ((D.s[s] || 0) - lo) / (hi - lo)); row.append(b, i, t); }
    add('h3', 'איך רואים אותך'); for (const g in GROUPS) { const v = D.r[g] || 0, row = add('div', '', 'pRow rep'), b = document.createElement('b'), i = document.createElement('i'), t = document.createElement('small'); b.textContent = GROUPS[g]; t.textContent = mood(v); i.style.setProperty('--v', (v + 100) / 200); row.append(b, i, t); }
    const own = D.g.filter((g) => ['bread', 'knife', 'ring'].includes(g)); if (own.length) add('h3', 'בתרמיל');
    for (const g of own) { const row = add('div', '', 'pRow'), b = document.createElement('b'), t = document.createElement('small'); b.textContent = GEAR[g][0]; t.textContent = GEAR[g][1]; row.append(b, t); }
    go('סיפורי הארץ', () => window.__stories.page(), 'secondary'); go('לכל המשימות', () => adventureBook(), 'secondary');
  },
  shop: () => Object.keys(GEAR).filter((g) => g === 'bread' && !has(g)).map((g) => [g, ...GEAR[g]]),
};
document.head.append(Object.assign(document.createElement('style'), { textContent: `
.pRow{display:grid;grid-template-columns:7.5em 1fr;gap:2px 12px;align-items:center;margin:10px 0}.pRow small{grid-column:2;opacity:.8;font-size:max(13px,.85em)}.pRow i{height:7px;border-radius:4px;background:linear-gradient(to left,#a9762f calc(var(--v)*100%),rgba(90,60,25,.25) 0)}[dir=ltr] .pRow i{background:linear-gradient(to right,#a9762f calc(var(--v)*100%),rgba(90,60,25,.25) 0)}
.pRow.rep i{background:linear-gradient(to left,#8d3427,#b99a5c 50%,#4f7046);position:relative}[dir=ltr] .pRow.rep i{background:linear-gradient(to right,#8d3427,#b99a5c 50%,#4f7046)}.pRow.rep i:after{content:'';position:absolute;top:-4px;width:4px;height:15px;border-radius:2px;background:#2c1b0c;inset-inline-start:calc(var(--v)*100% - 2px)}` }));
})();
