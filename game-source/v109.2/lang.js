// The last faults on this device, kept only here, for the report button in the settings (access.js). Nothing is ever sent.
(() => {
let list = []; try { list = JSON.parse(localStorage.getItem('house.faults') || '[]'); } catch {}
const note = (m) => { m = String(m || '').slice(0, 300); if (!m || (list[0] && list[0].m === m && ++list[0].n)) return; list.unshift({ m, n: 1, at: new Date().toISOString().slice(0, 16) }); list.length = Math.min(list.length, 10); try { localStorage.setItem('house.faults', JSON.stringify(list)); } catch {} };
addEventListener('error', (e) => note(e.message ? e.message + ' @' + String(e.filename).split('/').pop() + ':' + e.lineno : e.target && e.target.src ? 'not loaded: ' + e.target.src.split('/').pop() : ''), true);
addEventListener('unhandledrejection', (e) => note('promise: ' + (e.reason && e.reason.message || e.reason)));
addEventListener('webglcontextlost', () => note('graphics context lost'), true);
window.__faults = { note, get list() { return list; } };
})();
// The English version. The game's own text stays Hebrew in the code; when English is chosen every text on the page, every label
// and every word drawn on a canvas passes through one dictionary (lang_en.js). Runs first, before any other script.
(() => {
'use strict';
let en = false;
try { const q = /[?&]lang=(en|he)/.exec(location.search); if (q) localStorage.setItem('house.lang', q[1]); en = localStorage.getItem('house.lang') === 'en'; } catch {}
const src = new WeakMap(); // text node -> its Hebrew original
window.__lang = en ? 'en' : 'he';
window.__setLang = v => { try { localStorage.setItem('house.lang', v); } catch {} window.dispatchEvent(new Event('pagehide')); setTimeout(() => location.reload(), 250); };
// the original text of an element, for code that needs to read what it wrote
window.__src = e => { if (!e) return ''; if (!en) return e.textContent; let s = '', n; const w = document.createTreeWalker(e, 4); while ((n = w.nextNode())) s += src.has(n) ? src.get(n)[0] : n.nodeValue; return s; };
if (!en) return;
const root = document.documentElement; root.lang = 'en'; root.dir = 'ltr';
document.write('<script src="lang_en.js?v=1092"><\/script>');

const HEB = /[\u05d0-\u05ea]/, isH = c => c !== undefined && c >= '\u0591' && c <= '\u05f4' && c !== '\u05be';
const MONTHS = 'ניסן|אייר|סיוון|תמוז|אב|אלול|תשרי|מרחשוון|כסלו|טבת|שבט|אדר', VAL = { א: 1, ב: 2, ג: 3, ד: 4, ה: 5, ו: 6, ז: 7, ח: 8, ט: 9, י: 10, כ: 20, ל: 30, מ: 40, נ: 50, ס: 60, ע: 70, פ: 80 };
const PRE = { ב: 'in ', ל: 'to ', מ: 'from ', ה: 'the ', ו: 'and ', ש: 'that ', כ: 'about ' };
let keys = null; const miss = window.__langMiss = new Set(), cache = new Map();
function index() { keys = new Map(); for (const k of Object.keys(window.__EN)) { const c = k.slice(0, 2); (keys.get(c) || keys.set(c, []).get(c)).push(k); } for (const l of keys.values()) l.sort((a, b) => b.length - a.length); }
const find = (s, i) => (keys.get(s.slice(i, i + 2)) || []).find(k => s.startsWith(k, i) && !(isH(k[k.length - 1]) && isH(s[i + k.length])));
const number = w => { let n = 0; for (const c of w) n += VAL[c] || 0; return n; };
function tr(s) {
  if (!HEB.test(s)) return s;
  const hit = cache.get(s); if (hit !== undefined) return hit;
  if (!keys) { if (!window.__EN) return s; index(); }
  const E = window.__EN, t = s.trim(); let out;
  if (E[t] !== undefined) out = s.replace(t, () => E[t]);
  else {
    // dates ("ט״ו בניסן"), prices and small prefixes joined to numbers
    const q = s.replace(new RegExp('([א-ל][׳״]?[א-ט]?׳?) ב(' + MONTHS + ')(?![א-ת])', 'g'), (m, a, b) => number(a) + ' ' + E[b])
      .replace(/ב־(\d+) פרוטות/g, 'for $1 prutot').replace(/יום (?=ראשון|שני|שלישי|רביעי|חמישי|שישי)/g, '');
    out = '';
    for (let i = 0; i < q.length;) {
      if (!isH(q[i - 1]) || !isH(q[i])) {
        const k = find(q, i); if (k) { out += E[k]; i += k.length; continue; }
        if (q[i + 1] === '־' && PRE[q[i]] && /\d/.test(q[i + 2] || '')) { out += PRE[q[i]]; i += 2; continue; }
        if (isH(q[i])) {
          let j = i; while (isH(q[j])) j++;
          const w = q.slice(i, j), k2 = PRE[w[0]] && find(q, i + 1);
          if (k2) { out += PRE[w[0]] + E[k2]; i += 1 + k2.length; continue; }
          if (/^[א-ת]{1,3}[׳״][א-ת]?$/.test(w)) out += number(w); else { out += w; miss.add(w + ' <' + s.slice(0, 80) + '>'); }
          i = j; continue;
        }
      }
      out += q[i++];
    }
    out = out.replace(/On the way To /g, 'On the way to ').replace(/ +([.,;!?])(?=\s|$)/g, '$1').replace(/([.!?]) ([a-z])/g, (m, a, b) => a + ' ' + b.toUpperCase());
  }
  if (cache.size > 4000) cache.clear();
  cache.set(s, out); return out;
}
window.__tr = tr;

const ATTR = ['aria-label', 'title', 'placeholder', 'alt'];
const text = n => { const v = n.nodeValue; if (HEB.test(v)) { if (n.parentNode && n.parentNode.closest && n.parentNode.closest('[data-keep],script,style')) return; const o = tr(v); if (o !== v) { src.set(n, [v, o]); n.nodeValue = o; } } else if (src.has(n) && src.get(n)[1] !== v) src.delete(n); };
const attrs = e => { for (const a of ATTR) { const v = e.getAttribute(a); if (v && HEB.test(v)) { const o = tr(v); if (o !== v) e.setAttribute(a, o); } } };
function sweep(n) {
  if (n.nodeType === 3) return text(n);
  if (n.nodeType !== 1 && n.nodeType !== 9) return;
  if (n.nodeType === 1) attrs(n);
  const w = document.createTreeWalker(n, 5); let c; while ((c = w.nextNode())) c.nodeType === 3 ? text(c) : attrs(c);
}
new MutationObserver(L => { if (!window.__EN) return; for (const m of L) { if (m.type === 'childList') m.addedNodes.forEach(sweep); else if (m.type === 'characterData') text(m.target); else attrs(m.target); } })
  .observe(document, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ATTR });
document.addEventListener('DOMContentLoaded', () => sweep(document));

const C = CanvasRenderingContext2D.prototype;
for (const f of ['fillText', 'strokeText', 'measureText']) { const raw = C[f]; C[f] = function (t, ...r) { return raw.call(this, typeof t === 'string' ? tr(t) : t, ...r); }; }
})();
