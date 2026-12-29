'use strict';
// The ambush in the ascent of Beth Horon, 8 Marheshvan 66 (Josephus, War 2.546-555), as a fight the player takes part in.
// The feel follows Vesper Sunfall and Sandline (ideas only, written anew here): a three-cut combo that hits at 42% of the
// swing, a buffered press in the last 0.23 s, a soft lock that turns to the nearest foe within 14 m and closes the gap,
// a short hit-stop, a perfect parry with the shield that gives back strength; foes that keep their distance and take turns
// (one attack token), a 1.2 s warning before each lunge, legionaries whose scutum takes most of a blow from the front;
// sling stones on a true arc; pressure from near misses that makes the Romans close up under their shields; and morale:
// when a third of the column has fallen, the rest break and run, as they did, leaving their baggage on the road.
// Reads street.js globals: p, yaw, crowd, addWalker, height, valid, landGame, revolt, revoltTracking, revoltSteps, toast, cal.
(() => {
  const fx = window.__frameFX || (window.__frameFX = []);
  const phone = /Mobi|Android|iPhone|iPad/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.userAgent));
  const $ = (id) => document.getElementById(id);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ang = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  // the ambush ground: the narrow descent between Upper and Lower Beth Horon
  const SPOT = [31.88554, 35.11082], ROUTE = [31.88621, 35.10849]; // where the column stands, and where it flees
  const B = window.__battle = { on: false, won: false, foes: [], allies: [], token: null, tokenCd: 0, hp: 1, weapon: 'sword', stamina: 1, losses: 0, pressure: 0 };
  const me = { swing: null, queue: 0, combo: 0, comboT: 0, parryT: -9, hold: false, block: null, push: 0, inv: 0, hurt: null, fall: 0, down: 0, stop: 0 };

  // ---- the battle starts when Shimon comes down the ascent on the day, or from ?battle=1
  function near() {
    if (typeof landGame !== 'function' || typeof p === 'undefined') return Infinity;
    const [x, z] = B.arena ? [B.arena.at.x, B.arena.at.z] : landGame(SPOT[0], SPOT[1]); return Math.hypot(p.x - x, p.z - z);
  }
  function due() {
    if (B.won || typeof revolt === 'undefined') return false;
    return !(window.__mission && window.__mission.on) && /[?&]battle=1/.test(location.search);
  }
  // arena: { at: {x, z}, dir: [x, z] the way they flee, foes, allies, free: open ground to stand on (walls around), done(won) }
  function start(arena) {
    const [sx, sz] = landGame(SPOT[0], SPOT[1]), [rx, rz] = landGame(ROUTE[0], ROUTE[1]);
    const A = arena || { at: { x: sx, z: sz }, dir: [rx - sx, rz - sz], foes: 12, allies: 5 }, cx = A.at.x, cz = A.at.z;
    if (window.__regions && Math.hypot(cx, cz) > 2500 && window.__regions.heightAt(cx, cz) == null) { B.retry = performance.now() + 1000; return false; } // the land is still loading
    const dir = A.dir || [cx - p.x + 0.01, cz - p.z], L = Math.hypot(dir[0], dir[1]), ux = dir[0] / L, uz = dir[1] / L;
    const N = phone ? Math.min(10, A.foes) : A.foes, boss = Math.min(4, N - 1), used = [];
    // in the open the column stands in files; between walls each man takes the free ground nearest his wish, 6 m or more away
    const seatAt = (x, z, gap) => {
      if (!A.free) return [x, z];
      let best = null, bd = 1e9; for (const f of A.free) { const d = Math.hypot(f.x - x, f.z - z); if (d < bd && Math.hypot(f.x - p.x, f.z - p.z) > 6 && !used.some((u) => Math.hypot(u.x - f.x, u.z - f.z) < gap)) { bd = d; best = f; } }
      if (!best) return null; used.push(best); return [best.x, best.z];
    };
    for (let i = 0; i < N; i++) {
      const row = Math.floor(i / 3), col = i % 3 - 1;
      const s = seatAt(cx + ux * (row * 2.2 - 6) - uz * col * 1.6, cz + uz * (row * 2.2 - 6) + ux * col * 1.6, 1.4), n = s && place(s[0], s[1], A.bandits ? 'local' : 'soldier'); if (!n) continue; if (A.bandits) Object.assign(n, { group: 'bandit', kid: false, appearance: 3 * (i + 1) });
      Object.assign(n, { combat: 'foe', hp: i === boss ? 3 : 1, poise: i === boss ? 4 : 1, chief: i === boss, pilum: i % 4 === 1 && !A.bandits ? 1 : 0, state: 'hold', t: 0, ring: 4.7 + (i % 3) * 0.4, side: i % 2 ? 1 : -1, angle: Math.atan2(-ux, uz), fallDir: 1 });
      if (n.chief) n.title = A.bandits ? 'ראש השודדים' : 'קנטוריון';
      n.blade = !n.pilum; // the sword is out; who has a javelin throws it first
      B.foes.push(n);
    }
    // rebels with slings on the slope above the road
    for (let i = 0; i < A.allies; i++) {
      const s = seatAt(cx + ux * (i * 5 - A.allies * 2) + uz * 18, cz + uz * (i * 5 - A.allies * 2) - ux * 18, 2), n = s && place(s[0], s[1], 'local'); if (!n) continue;
      Object.assign(n, { combat: 'ally', group: 'bandit', t: i * 0.7, angle: Math.atan2(uz, ux) }); B.allies.push(n);
    }
    if (B.foes.length < Math.min(3, N)) { // the ground is not loaded yet: try again shortly
      for (const n of B.foes.concat(B.allies)) drop(n);
      B.foes = []; B.allies = []; B.retry = performance.now() + 2000; return false;
    }
    Object.assign(B, { on: true, won: false, rout: false, token: null, losses: 0, falls: 0, hp: 1, stamina: 1, flee: [ux, uz], arena: A, start: performance.now() });
    const G = window.__gear, W = G.W, lent = {}; if (!W.shield) lent.shield = 'round'; if (W.melee === 'sica') lent.melee = 'gladius'; // nobody goes in with a dagger and no shield: his friends lend him theirs until it is over
    G.lend(lent);
    if (typeof toast === 'function') { toast(phone ? 'קרב! מכה, הדיפה, החלפת נשק' : 'קרב! E מכה · Q הדיפה · X החלפת נשק'); setTimeout(() => { if (B.on) toast(lent.shield ? 'חבריך נתנו לך מגן לקרב. החזיקו את ההדיפה כדי להישאר מאחוריו.' : 'החזיקו את ההדיפה כדי להישאר מאחורי המגן.'); }, 4500); }
    buttons(true); weaponMesh(); return true;
  }
  function drop(n) { const i = crowd.indexOf(n); if (i >= 0) crowd.splice(i, 1); }
  function place(x, z, kind) {
    for (let k = 0; k < 8; k++) {
      const n = typeof addWalker === 'function' ? addWalker(x + k * 0.4, z, kind, null, 0) : null;
      if (n) { n.wait = 1e7; n.gait = 0; n.phase = 0; if (kind === 'soldier') n.color = 0x9c5038; return n; }
    }
    return null;
  }
  let fallen = [];
  function end(won) {
    const A = B.arena; B.on = false; B.won = won; B.arena = null; buttons(false); weaponMesh(); window.__gear.lend(null);
    // the fallen of this fight stay on the ground; the living are gone, and so are the fallen of the fight before
    for (const n of fallen) drop(n); fallen = [];
    for (const n of B.foes.concat(B.allies)) if (n.fall) fallen.push(n); else drop(n);
    B.foes = []; B.allies = []; flying.length = 0; if (stones) stones.count = shafts.count = 0; chips.length = 0;
    Object.assign(me, { swing: null, queue: 0, fall: 0, down: 0, guard: 0, hurt: null, hold: false, block: null, push: 0, kb: null }); p.strike = null; p.guard = 0; p.hurt = p.block = null; p.push = 0;
    window.hudHP = 1;
    if (won && window.__prog) { __prog.add('fight', 12); }
    if (A && A.done) A.done(won);
    else if (won && typeof toast === 'function') toast('הטור הרומי נשבר ונמלט במורד בית חורון. כלי המצור והמשא נשארו על הדרך.');
  }

  // ---- input: E strike, Q parry (with the shield), X the other weapon; on the phone, buttons
  const swap = () => { B.weapon = B.weapon === 'sword' ? 'sling' : 'sword'; weaponMesh(); buttons(true); };
  const act = B.pad = (code) => { const f = { KeyE: press, KeyQ: parry, KeyX: swap }[code]; if (f) f(); return !!f; }; // the gamepad comes here too (core/motion.js)
  addEventListener('keydown', (e) => {
    if (!B.on || e.repeat || (typeof panel !== 'undefined' && panel.open)) return;
    if (act(e.code)) { e.stopImmediatePropagation(); if (e.code === 'KeyQ') me.hold = true; }
  }, { capture: true });
  const letGo = () => { me.hold = false; }; addEventListener('keyup', (e) => { if (e.code === 'KeyQ') letGo(); }, { capture: true }); addEventListener('blur', letGo);
  let ui = null;
  function buttons(on) {
    if (!ui) {
      ui = document.createElement('div'); ui.id = 'jFight';
      ui.innerHTML = '<button class="a med" id="jStrike"><img src="ui/m_sword.webp" alt=""><span>מכה</span><kbd>E</kbd></button>' +
        '<button class="a med" id="jParry"><img src="ui/m_hand.webp" alt=""><span>הדיפה</span><kbd>Q</kbd></button>' +
        '<button class="a med" id="jWeapon"><img src="ui/m_sling.webp" alt=""><span>קלע</span><kbd>X</kbd></button><div id="jHurt"></div>';
      const hud = $('jhud') || document.body; hud.append(ui);
      const st = document.createElement('style');
      st.textContent = `#jFight{position:absolute;inset:0;pointer-events:none;z-index:6}#jFight .med{position:absolute;pointer-events:auto;width:calc(var(--u,1px)*64);height:calc(var(--u,1px)*64)}
        
        #jHurt{position:absolute;inset:0;background:radial-gradient(ellipse at center,transparent 45%,rgba(120,10,0,.55));opacity:0;transition:opacity .35s}
        #jhud.fight #jHand,#jhud.fight #jLamp,#jhud.fight #jCam,#jhud.fight #jMount,#jhud.fight #jSpur{visibility:hidden}`;
      document.head.append(st);
      const tap = (id, f) => $(id).addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); f(); });
      tap('jStrike', press); tap('jParry', () => { me.hold = true; parry(); }); tap('jWeapon', swap); for (const k of ['pointerup', 'pointercancel']) addEventListener(k, (e) => { if (e.target.closest && e.target.closest('#jParry') || k === 'pointercancel') letGo(); });
    }
    ui.hidden = !on; const hud = $('jhud'); if (hud) hud.classList.toggle('fight', on);
    if (on) seat();
    if (on) { const G = window.__gear, W = G.now, other = B.weapon === 'sword' ? W.range : W.melee; G.medal(B.weapon === 'sword' ? W.melee : W.range, $('jStrike').querySelector('img')); G.medal(other, $('jWeapon').querySelector('img')); $('jWeapon').querySelector('span').textContent = G.ITEMS[other].name; }
  }
  // the fight medallions take the places of talk, focus and lamp, in whatever layout the HUD has now
  function seat() {
    const hud = $('jhud'); if (!hud || !ui) return; const H = hud.getBoundingClientRect();
    for (const [mine, theirs] of [['jStrike', 'jHand'], ['jParry', 'jCam'], ['jWeapon', 'jLamp']]) {
      const o = $(theirs), m = $(mine); if (!o || !m) continue; const r = o.getBoundingClientRect(); if (!r.width) continue;
      Object.assign(m.style, { left: r.left - H.left + 'px', top: r.top - H.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    }
  }
  setInterval(() => { if (B.on) seat(); }, 1000);
  function weaponMesh() { if (B.on && !window.__gear.weapon()) B.weapon = 'sword'; } // the weapon itself is drawn by gear.js

  // ---- the player's blows
  function lockTarget(range) {
    let best = null, bd = range;
    for (const n of B.foes) { if (n.fall) continue; const d = Math.hypot(n.x - p.x, n.z - p.z); const front = Math.cos(ang(Math.atan2(n.x - p.x, p.z - n.z) - (p.heading ?? yaw))); const s = d - front * 2; if (s < bd) { bd = s; best = n; } }
    return best;
  }
  function press() {
    if (me.fall || me.down > 0) return;
    if (me.swing) { if (me.swing.k > 1 - 0.23 / me.swing.dur) me.queue = 1; return; } // buffered: the next cut starts when this one ends
    swing();
  }
  function swing() {
    const sling = B.weapon === 'sling';
    if (B.stamina < 0.08) return;
    if (!sling && performance.now() / 1000 - me.comboT > 1.3) me.combo = 0;
    const w = window.__gear.weapon(), dur = sling ? w.dur : [0.75, 0.75, 1.07][me.combo] * w.dur; // what he holds (gear.js) sets the pace, the reach and the weight of the blow
    me.swing = { k: 0, dur, kind: w.kind || 'sword', w, far: sling, hit: false, n: me.combo };
    B.stamina -= w.tire * window.__gear.sum().tire;
    const t = lockTarget(14);
    if (t) { me.face = { a: Math.atan2(t.x - p.x, p.z - t.z), left: 0.25 }; const d = Math.hypot(t.x - p.x, t.z - p.z); if (!sling && d > 2.2 && d < 4.9) me.lunge = { x: t.x, z: t.z, left: 0.28 }; }
    me.target = t;
  }
  function strikeLands() {
    const w = me.swing.w, h = p.heading ?? yaw, dmg = [1, 1, 1.6][me.swing.n] * w.dmg * (window.__prog ? __prog.k.hit : 1);
    if (me.swing.far) { const t = me.target || lockTarget(w.range); if (t) { throwStone(p.x, p.y + 1.55, p.z, t, w.speed, 'player'); Object.assign(flying[flying.length - 1], { arrow: w.kind === 'bow', dmg: w.dmg * (window.__prog ? __prog.k.hit : 1), w }); } return; }
    // a fan of five rays: straight ahead and 0.12 and 0.24 rad to each side, out to the reach of the weapon
    let hitAny = null;
    for (const a of [0, 0.12, -0.12, 0.24, -0.24]) {
      const dx = Math.sin(h + a), dz = -Math.cos(h + a);
      for (const n of B.foes) {
        if (n.fall || n === hitAny) continue;
        const rx = n.x - p.x, rz = n.z - p.z, along = rx * dx + rz * dz, off = Math.abs(rx * dz - rz * dx);
        if (along > 0 && along < w.reach && off < 0.45 && Math.abs(n.y - p.y) < 1.4) { hitAny = n; break; }
      }
      if (hitAny) break;
    }
    if (hitAny) damage(hitAny, dmg, Math.atan2(p.x - hitAny.x, hitAny.z - p.z), w);
  }
  function damage(n, amount, fromAng, w) {
    // the scutum takes most of a blow that comes from in front of the legionary
    const front = Math.cos(ang(fromAng - n.angle)) > 0.35 && !(n.stagger > 0) && n.state !== 'lunge', side = Math.sin(ang(fromAng - n.angle)) > 0 ? 1 : -1, near = w && !w.speed;
    const d = amount * (front ? (w ? w.front : 0.39) : 1) * (n.stagger > 0 ? 2 : 1);
    n.hp -= d * 0.55; n.poise -= amount * 0.5 * (w && w.poise || 1); n.hurt = { a: front ? 0.35 : 1, side };
    if (front) { // the shield takes it: it gives way, he is pushed back, and the blade springs off the board
      n.block = { a: 1, side }; n.guard = 1; contact(n.x + Math.sin(fromAng) * 0.45, n.y + 1.2, n.z - Math.cos(fromAng) * 0.45);
      if (near) { n.kb = { a: fromAng + Math.PI, left: 0.14, v: 1.2 + amount * 1.4 }; if (me.swing && !me.swing.w.kind) me.swing.off = 1; }
      if (near && n.state === 'ring' && !B.token && !window.__easy && n.poise > 0 && Math.random() < 0.35) { B.token = n; n.state = 'warn'; n.t = warnT(n) * 0.4; } // and he answers from behind it
    }
    if (n.poise <= 0 && !(n.stagger > 0)) { n.stagger = n.chief ? 2.5 : 1.1; n.poise = n.chief ? 4 : 1; if (B.token === n) { n.state = 'rest'; n.t = 0; n.warn = 0; } } // blow after blow and his guard breaks: a window to finish him
    me.stop = n.hp <= 0 ? 0.079 : 0.044; // hit-stop
    if (front) shieldThud(); else fleshHit();
    if (n.hp <= 0) kill(n);
  }
  function kill(n) {
    n.fall = 0.001; n.state = 'dead'; n.combat = 'dead'; B.losses++;
    n.fallDir = Math.cos(ang(Math.atan2(p.x - n.x, n.z - p.z) - n.angle)) > 0 && Math.random() < 0.6 ? -1 : 1; // struck from the front, over on his back; else down on his knees and his face
    if (B.token === n) B.token = null;
  }
  function parry() {
    if (me.fall) return;
    me.parryT = performance.now() / 1000; me.guard = 1;
  }
  // a blow taken on his own shield: it gives way under it and he goes back half a step
  function takeOn(fromAng, hard) { me.block = { a: 1, side: Math.sin(ang(fromAng - (p.heading ?? yaw))) > 0 ? 1 : -1 }; me.kb = { a: fromAng + Math.PI, left: 0.12, v: hard }; contact(p.x + Math.sin(fromAng) * 0.45, p.y + 1.2, p.z - Math.cos(fromAng) * 0.45); shieldThud(); }
  // chips of wood and leather fly where a blade meets a board
  const chips = [];
  function contact(x, y, z) { for (let i = 0; i < 7 && chips.length < 28; i++) { const a = Math.random() * 6.28, v = 0.6 + Math.random() * 1.6; chips.push({ x, y: y + Math.random() * 0.2, z, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: 0.8 + Math.random() * 1.6, t: 0.45 + Math.random() * 0.25 }); } }
  function pushed(o, dt) { const k = o.kb; if (!k) return; const s = Math.min(k.left, dt) * k.v, x = o.x + Math.sin(k.a) * s, z = o.z - Math.cos(k.a) * s, y = height(x, z, o.y); if (valid(x, z, y, 0.4) && Math.abs(y - o.y) < 0.5) { o.x = x; o.z = z; o.y = y; } if ((k.left -= dt) <= 0) o.kb = null; }

  // ---- sling stones and pila on a true arc: the time to arrive is distance / speed, and the upward speed follows from it
  let stones = null; const flying = [];
  function throwStone(x, y, z, target, speed, who, pilum) {
    const lead = 0.25, tx = target.x + (target.vx || 0) * lead, tz = target.z + (target.vz || 0) * lead, ty = (target.y || 0) + 1.2;
    const d = Math.hypot(tx - x, tz - z), T = Math.max(0.25, d / speed), g = 9.8;
    flying.push({ x, y, z, vx: (tx - x) / T, vz: (tz - z) / T, vy: (ty - y + 0.5 * g * T * T) / T, t: 0, T, who, target, pilum: !!pilum, near: false });
  }
  function stepStones(dt) {
    const THREE = window.THREE, scene = window.__scene; if (!THREE || !scene) return;
    if (!stones) { stones = new THREE.InstancedMesh(new THREE.SphereGeometry(0.045, 6, 4), new THREE.MeshStandardMaterial({ color: 0x8d8575, roughness: 0.9 }), 64); stones.frustumCulled = false; scene.add(stones); }
    if (!shafts) { const g = new THREE.CylinderGeometry(0.004, 0.004, 0.74, 5); g.rotateX(Math.PI / 2); shafts = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ color: 0xb9a57c, roughness: 0.8 }), 6); shafts.frustumCulled = false; scene.add(shafts); }
    const M = new THREE.Matrix4(); let k = 0; shaftN = 0;
    for (let i = flying.length - 1; i >= 0; i--) {
      const s = flying[i]; s.t += dt; s.x += s.vx * dt; s.z += s.vz * dt; s.vy -= 9.8 * dt; s.y += s.vy * dt;
      // a stone that whistles past a legionary raises the column's pressure (Sandline)
      if (s.who !== 'foe') for (const n of B.foes) if (!n.fall && Math.hypot(n.x - s.x, n.z - s.z) < 2.2 && !s.near) { s.near = true; B.pressure = Math.min(1, B.pressure + 0.24); }
      if (s.t >= s.T) {
        const tg = s.target, dd = Math.hypot(tg.x - s.x, tg.z - s.z);
        if (s.who === 'foe') { if (dd < 1.0) hurtMe(s.pilum ? 0.22 : 0.08, Math.atan2(s.x - p.x, p.z - s.z), true); }
        else if (!tg.fall && dd < 1.1 && tg.hp != null && (s.who === 'player' || Math.random() < 0.25)) damage(tg, s.who === 'player' ? s.dmg || 0.8 : 0.15, Math.atan2(s.x - tg.x, tg.z - s.z), s.w); // the rebels' stones mostly ring off the shields
        flying.splice(i, 1); continue;
      }
      if (s.arrow) { arrow(s); continue; }
      if (k < 64) { M.makeTranslation(s.x, s.y, s.z); if (s.pilum) M.scale(new THREE.Vector3(0.5, 0.5, 12)); stones.setMatrixAt(k++, M); }
    }
    for (let i = chips.length - 1; i >= 0; i--) { const c = chips[i]; if ((c.t -= dt) <= 0) { chips.splice(i, 1); continue; } c.vy -= 9.8 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; if (k < 64) { M.makeScale(0.35, 0.12, 0.5); M.setPosition(c.x, c.y, c.z); stones.setMatrixAt(k++, M); } }
    stones.count = k; stones.instanceMatrix.needsUpdate = true; shafts.count = shaftN; shafts.instanceMatrix.needsUpdate = true;
  }

  // arrows in the air: a few thin shafts turned along their flight
  let shafts = null, shaftN = 0; const _d = window.THREE && new THREE.Object3D();
  function arrow(s) { if (shaftN < 6) { _d.position.set(s.x, s.y, s.z); _d.lookAt(s.x + s.vx, s.y + s.vy, s.z + s.vz); _d.updateMatrix(); shafts.setMatrixAt(shaftN++, _d.matrix); } }

  // ---- being hit
  function hurtMe(amount, fromAng, missile) {
    if (me.inv > 0 || me.fall) return;
    const now = performance.now() / 1000;
    // the shield: raised in time it turns a blow (a perfect parry in the last 0.35 s gives strength back and staggers the foe)
    const easy = window.__easy, facing = Math.cos(ang(fromAng - (p.heading ?? yaw))) > (easy ? -0.3 : 0.2);
    if (facing && now - me.parryT < (easy ? 0.6 : 0.35)) { B.stamina = Math.min(1, B.stamina + 0.3); takeOn(fromAng, 0.4); if (!missile && B.token) { me.push = 1; B.token.kb = { a: fromAng, left: 0.16, v: 2.6 }; B.token.stagger = 1.2; B.token.state = 'rest'; B.token.t = 0; } return 'perfect'; }
    if (facing && (me.hold && B.stamina > 0.15 || now - me.parryT < (easy ? 1.4 : 0.9) * ((window.__gear.ITEMS[window.__gear.now.shield] || {}).block || 0.9))) { B.stamina = Math.max(0, B.stamina - 0.15); takeOn(fromAng, 2.2); return 'blocked'; }
    B.hp -= amount * (easy ? 0.45 : 1) * (window.__prog ? __prog.k.hurt : 1); me.hurt = { a: 1, side: Math.sin(ang(fromAng - (p.heading ?? yaw))) > 0 ? 1 : -1 }; me.inv = 0.4; fleshHit();
    const h = $('jHurt'); if (h) { h.style.opacity = 1; setTimeout(() => { h.style.opacity = 0; }, 260); }
    if (B.hp <= 0) { me.fall = 0.001; me.down = 3; p.rise = 0; p.fallDir = 1; if (typeof toast === 'function') toast('נפצעת. עוד רגע תקום.'); }
  }

  // ---- the foes: keep a ring round the player, slide sideways away from each other, and take turns to attack
  const ease = (a, b, dt) => (a || 0) + (b - (a || 0)) * Math.min(1, dt * 8);
  const warnT = (n) => (n.chief && n.hp < 1.5 ? 0.8 : 1.2) * (window.__easy ? 1.7 : 1);
  function stepFoes(dt) {
    const now = performance.now() / 1000; B.tokenCd -= dt; B.pressure = Math.max(0, B.pressure - 0.38 * dt);
    const alive = B.foes.filter((n) => !n.fall), total = B.foes.length;
    // morale (The Free Game): a third of the column fallen and the rest break
    if (!B.rout && total && B.losses / total >= 0.35) { B.rout = true; for (const n of alive) n.state = 'flee'; if (typeof toast === 'function') toast('הרומאים נשברים! הם משליכים את המשא ונמלטים.'); }
    for (const n of B.foes) {
      n.hurt && (n.hurt.a = Math.max(0, n.hurt.a - dt * 13 * n.hurt.a - dt)); if (n.block && (n.block.a -= dt * (6 * n.block.a + 1)) <= 0) n.block = null; pushed(n, dt); if (n.push) n.push = Math.max(0, n.push - dt * 3.5);
      if (n.fall) { n.fall = Math.min(1, n.fall + dt / (n.fallDir < 0 ? 1 : 1.7)); n.gait = 0; n.strike = null; continue; }
      if (n.stagger > 0) { n.stagger -= dt; n.strike = null; n.guard = 0; n.gait = 0; continue; }
      const dx = p.x - n.x, dz = p.z - n.z, d = Math.hypot(dx, dz) || 0.01, toMe = Math.atan2(dx, -dz);
      let vx = 0, vz = 0, speed = 0; n.t += dt; if (Math.abs(p.y - n.y) > 20) n.y = height(n.x, n.z);
      if (n.state === 'flee') { vx = B.flee[0]; vz = B.flee[1]; speed = 3.6; n.guard = 0; n.strike = null; if (n.t > 22) { n.fall = 0; n.combat = 'gone'; } }
      else if (n.state === 'hold') { n.guard = 1; if (d < 60) n.state = 'ring'; }
      else if (n.state === 'ring') {
        n.guard = B.pressure > 0.5 || d < 3.4 && (me.swing && me.swing.k < 0.55 || n.block) ? 1 : 0.6; // under the stones they close up behind their shields, and the man before a raised blade covers himself
        const want = n.ring + (B.pressure > 0.5 ? 0.8 : 0);
        const radial = (d - want) * 1.4, sx = -dz / d * n.side, sz = dx / d * n.side;
        vx = dx / d * radial + sx * 0.7; vz = dz / d * radial + sz * 0.7;
        for (const o of alive) if (o !== n) { const ox = n.x - o.x, oz = n.z - o.z, od = Math.hypot(ox, oz); if (od < 2.2 && od > 0.01) { vx += ox / od * (2.2 - od) * 2; vz += oz / od * (2.2 - od) * 2; } }
        speed = Math.min(2.2, Math.hypot(vx, vz)); if (n.t > 3 + (n.id % 3)) { n.side = -n.side; n.t = 0; }
        if (n.pilum && d > 8 && d < 22 && B.tokenCd <= 0) { n.pilum = 0; n.state = 'throw'; n.t = 0; B.tokenCd = 1.5; }
        else if (!B.token && B.tokenCd <= 0 && d < 7 && !me.fall && !B.rout) { B.token = n; n.state = 'warn'; n.t = 0; }
      } else if (n.state === 'warn') { // 1.2 s of warning (2 s in the gentler fights): the sword drawn back behind the shield
        n.guard = 0.4; n.strike = { k: Math.min(0.4, n.t / warnT(n) * 0.4), kind: 'spear', hit: 0.66 }; n.warn = 1;
        if (d > 2.2) { vx = dx / d; vz = dz / d; speed = 2.2; }
        if (n.t > warnT(n)) { n.state = 'lunge'; n.t = 0; n.warn = 0; }
      } else if (n.state === 'lunge') { // 0.39 s: the step in and the thrust
        n.strike = { k: 0.4 + (n.off ? 0.31 - (n.t - 0.2) * 0.9 : n.t / 0.39 * 0.6), kind: 'spear', hit: 0.66 }; vx = dx / d; vz = dz / d; speed = d > 1.2 ? 6.5 : 0;
        if (!n.struck && n.t > 0.2) { n.struck = true; if (d < 1.9) n.off = hurtMe(n.chief ? 0.2 : 0.12, toMe + Math.PI, false) === 'blocked'; } // off his shield the blade springs back
        if (n.t > 0.39) { n.state = 'rest'; n.t = 0; n.struck = n.off = false; n.strike = null; }
      } else if (n.state === 'rest') { // 1.8 s back out to the ring before anyone else may come
        vx = -dx / d; vz = -dz / d; speed = d < n.ring ? 1.8 : 0; n.guard = 0.8;
        if (n.t > (n.chief && n.hp < 1.5 ? 1.2 : 1.8)) { n.state = 'ring'; n.t = 0; if (B.token === n) { B.token = null; B.tokenCd = 0.35; } }
      } else if (n.state === 'throw') {
        n.strike = { k: Math.min(1, n.t / 0.9), kind: 'pilum', hit: 0.66 };
        if (n.t > 0.6 && !n.thrown) { n.thrown = true; n.blade = true; throwStone(n.x, n.y + 1.8, n.z, { x: p.x, z: p.z, y: p.y, vx: p.vx || 0, vz: p.vz || 0 }, 18, 'foe', true); }
        if (n.t > 1) { n.state = 'ring'; n.t = 0; n.strike = null; }
      }
      const L = Math.hypot(vx, vz);
      if (L > 0.01 && speed > 0) {
        const nx = n.x + vx / L * speed * dt, nz = n.z + vz / L * speed * dt, ny = height(nx, nz);
        if (valid(nx, nz, ny, 0.4)) { n.x = nx; n.z = nz; n.y = ny; }
        else if (n.state === 'flee') { // round a wall: the first clear heading away from the flight line
          for (const a of [0.8, -0.8, 1.6, -1.6]) { const c = Math.cos(a), s = Math.sin(a), ex = (vx * c - vz * s) / L, ez = (vx * s + vz * c) / L, qx = n.x + ex * speed * dt, qz = n.z + ez * speed * dt, qy = height(qx, qz); if (valid(qx, qz, qy, 0.3)) { n.x = qx; n.z = qz; n.y = qy; break; } }
        }
        n.gait = ease(n.gait, Math.min(1.3, speed / 1.5), dt); n.phase = (n.phase || 0) + speed * dt * 4.2;
      } else n.gait = ease(n.gait, 0, dt);
      n.angle += Math.max(-8 * dt, Math.min(8 * dt, ang((n.state === 'flee' ? Math.atan2(B.flee[0], -B.flee[1]) : toMe) - n.angle)));
    }
    if (B.token && (B.token.fall || B.token.state === 'ring')) B.token = null;
    if (B.rout && alive.every((n) => n.state === 'flee' && n.t > 6)) end(true);
  }
  // rebels on the slope sling stones down at the column
  function stepAllies(dt) {
    for (const a of B.allies) {
      a.t += dt; const tg = B.foes.find((n) => !n.fall && n.state !== 'flee' && Math.hypot(n.x - a.x, n.z - a.z) < 45);
      if (!tg) { a.strike = null; continue; }
      a.angle = Math.atan2(tg.x - a.x, a.z - tg.z); const k = (a.t % 3.2) / 1.1; a.strike = k < 1 ? { k, kind: 'sling' } : null;
      if (k >= 0.6 && !a.thrown) { a.thrown = true; throwStone(a.x, a.y + 1.8, a.z, tg, 26, 'ally'); }
      if (k >= 1) a.thrown = false;
    }
  }

  // ---- sounds made on the spot (Web Audio), quiet and short
  let ac = null;
  function noise(dur, f, q, gain) {
    try {
      ac = ac || (window.audio && window.audio.ctx) || new (window.AudioContext || window.webkitAudioContext)();
      const n = ac.sampleRate * dur, buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
      const s = ac.createBufferSource(), bp = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = buf; bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q; g.gain.value = gain;
      s.connect(bp).connect(g).connect(ac.destination); s.start();
    } catch (e) { /* no sound */ }
  }
  const shieldThud = () => { noise(0.18, 180, 1.2, 0.45); noise(0.05, 700, 1.5, 0.22); noise(0.16, 2900 + Math.random() * 500, 14, 0.12); }, // the board, the crack of the wood and the ring of the iron
     fleshHit = () => noise(0.12, 900, 0.8, 0.35);

  // ---- every frame
  let last = performance.now();
  fx.push((t) => {
    const now = performance.now(), rdt = Math.min(0.1, (now - last) / 1000); last = now;
    if (!B.on && p.fall) { p.fall = Math.min(1, p.fall + rdt / 1.7); if (p.fall >= 1) { p.rise = Math.min(1, (p.rise || 0) + rdt / 2.2); if (p.rise >= 1) p.fall = p.rise = 0; } } // the fight ended with him on the ground: he gets up
    if (!B.on) { if (due() && near() < 140 && !p.riding && !(B.retry > now)) start(); return; }
    if (near() > (B.arena.free ? 120 : 320)) { end(false); return; } // walked away: the column marches on
    let dt = rdt; if (me.stop > 0) { me.stop -= rdt; dt = rdt * 0.19; } // hit-stop
    B.stamina = Math.min(1, B.stamina + dt * (me.hold ? 0.03 : 0.12) * (1 + (window.__prog ? __prog.k.stamina : 0)));
    // the player's swing
    if (me.face) { const e = ang(me.face.a - (p.heading ?? yaw)); p.heading = ang((p.heading ?? yaw) + e * Math.min(1, dt / Math.max(dt, me.face.left))); if ((me.face.left -= dt) <= 0) me.face = null; } // he turns to him in a quarter of a second, before the blow lands
    if (me.swing) {
      const s = me.swing, before = s.k; s.k += dt / s.dur;
      if (me.lunge && me.lunge.left > 0) { const step = Math.min(me.lunge.left, dt); me.lunge.left -= step; const dx = me.lunge.x - p.x, dz = me.lunge.z - p.z, L = Math.hypot(dx, dz);
        if (L > 1.6) { const nx = p.x + dx / L * 9 * step, nz = p.z + dz / L * 9 * step, ny = height(nx, nz); if (valid(nx, nz, ny, 0.4)) { p.x = nx; p.z = nz; p.y = ny; } } }
      if (before < 0.42 && s.k >= 0.42) strikeLands();
      if (s.k >= 1) { me.swing = null; me.combo = (me.combo + 1) % 3; me.comboT = now / 1000; if (me.queue) { me.queue = 0; swing(); } }
    }
    // a blade that met a shield springs back a little way and is drawn in; the next blow comes no sooner for it
    { const s = me.swing; p.strike = !s || s.off && s.k > 0.66 ? null : { k: s.off ? 0.42 - 0.2 * Math.sin((s.k - 0.42) / 0.24 * Math.PI / 2) : s.k, kind: s.kind, n: s.n }; }
    me.guard = Math.max(0, (me.guard || 0) - dt * 1.6 / ((window.__gear.ITEMS[window.__gear.now.shield] || {}).block || 1)); if (me.hold && !me.fall) me.guard = Math.max(me.guard, 0.9); p.guard = me.guard;
    if (me.block && (me.block.a -= dt * (6 * me.block.a + 1)) <= 0) me.block = null; p.block = me.block; me.push = Math.max(0, me.push - dt * 3.5); p.push = me.push;
    if (me.kb) { p.kb = me.kb; pushed(p, dt); me.kb = p.kb; p.kb = null; }
    me.inv = Math.max(0, me.inv - dt);
    if (me.hurt) { me.hurt.a = Math.max(0, me.hurt.a - dt * 13 * me.hurt.a - dt); p.hurt = me.hurt; }
    if (me.fall) {
      me.fall = Math.min(1, me.fall + dt / 1.7); p.fall = me.fall; me.down -= dt; me.inv = 0.5;
      if (me.down <= 0) { // back on your feet, where you fell; the third time the fight is lost
        if (!p.rise && ++B.falls >= 3) { end(false); return; }
        p.rise = Math.min(1, p.rise + dt / 2.2); if (p.rise >= 1) { me.fall = p.fall = p.rise = 0; B.hp = 0.6; me.inv = 1; }
      }
    }
    window.hudHP = B.hp; window.hudStaminaFight = B.stamina;
    stepFoes(dt); stepAllies(dt); stepStones(dt);
  });
  // ?battle=1 goes straight to the ascent on 8 Marheshvan
  if (/[?&]battle=1/.test(location.search)) {
    const go = () => { if (!document.getElementById('load') || !document.getElementById('load').hidden || typeof travelLand !== 'function') return setTimeout(go, 500);
      chooseRole('fighter', false); setDate(7, 8); if (typeof chooseTime === 'function') chooseTime(9 * 60); travelLand('מעלה בית חורון', SPOT[0] + 0.0002, SPOT[1] + 0.0004); };
    setTimeout(go, 500);
  }
  window.__combat = { start, end, press, parry, me, B };
})();
