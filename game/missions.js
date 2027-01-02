'use strict';
// The seven chapters of the revolt as played missions. Runs after street.js, combat.js and judean.js and uses their globals.
// Each chapter is an async function built from a few steps: ask, act, reach, sneak, fight. The events, places and outcomes
// follow Josephus, War 2.409-568; what Shimon himself does inside the chapters is invented, and the journal says so.
(() => {
  const fx = window.__frameFX || (window.__frameFX = []);
  const $id = (id) => document.getElementById(id);
  const THREE = window.THREE, TAU2 = Math.PI * 2;
  const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const M = window.__mission = { on: false, step: -1, mark: null, label: '', prompt: null, npcs: [], props: [], susp: 0, hp: 1 };
  const flags = () => revolt.flags || (revolt.flags = {});
  class Left extends Error {}

  // ---------- screen: one action button, one suspicion bar, one line of speech ----------
  const css = document.createElement('style');
  css.textContent = `
  #jhud #mAct{position:absolute;left:50%;bottom:calc(var(--u)*92);transform:translateX(-50%);min-width:calc(var(--u)*150);min-height:44px;padding:calc(var(--u)*8) calc(var(--u)*18);
    background:linear-gradient(180deg,rgba(38,30,22,.9),rgba(20,16,12,.92));border:1px solid var(--bronze);border-radius:4px;color:var(--fg);font:700 max(14px,calc(var(--u)*13)) Frank,serif;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none}
  #jhud.land #mAct,#jhud.port #mAct{left:var(--act-l);right:var(--act-r);bottom:var(--act-b);transform:none}
  #jhud.port #mEye{top:calc(var(--u)*92)}
  #mAct i{position:absolute;inset:0;transform-origin:right;transform:scaleX(0);background:rgba(200,162,82,.42)}
  #mAct b{position:relative}#jhud #mAct kbd{position:static;display:inline-block;margin-inline-start:10px;transform:none;color:var(--gold);font:700 .85em Heebo,sans-serif}
  @media (orientation:portrait){#mSay{bottom:calc(env(safe-area-inset-bottom,0px) + var(--u)*312)!important}}
  #jhud.port #mAct kbd,#jhud.land #mAct kbd{display:none!important}
  #mEye{position:absolute;left:50%;top:calc(var(--u)*62);transform:translateX(-50%);width:calc(var(--u)*150);text-align:center;font:700 max(12px,calc(var(--u)*11)) Heebo,sans-serif;text-shadow:var(--tsh)}
  #mEye s{display:block;height:4px;margin-top:3px;background:rgba(20,16,12,.7);border-radius:2px;overflow:hidden}#mEye i{display:block;height:100%;width:0;background:var(--gold)}#mEye.hot i{background:#c4402f}
  #mSay{position:absolute;left:12%;right:12%;bottom:calc(var(--u)*140);text-align:center;font:400 max(16px,calc(var(--u)*15))/1.35 David,serif;text-shadow:var(--tsh);opacity:0;transition:opacity .25s}
  #jhud.land #mSay{left:27%;right:27%}#jhud.port #mSay{bottom:calc(var(--u)*318)}#mSay b{color:var(--gold);font-family:Frank,serif}
  body.mission #jHint{display:none!important}
  html body.mission #chat #words{max-height:none!important;overflow:visible!important;bottom:calc(9.5vh + 52px)!important;left:7%!important;right:7%!important}
  html body.mission #chat #speaker{bottom:calc(9.5vh + 60px + var(--wh,2em))!important}
  html body.mission #chat #choices{bottom:calc(9.5vh + 98px + var(--wh,2em))!important}
  .cine #mAct,.cine #mEye,.cine #mSay{display:none}
  #jhud [hidden]{display:none!important}`;
  document.head.append(css);
  const hud = $id('jhud'), mk = (tag, id, html) => { const e = document.createElement(tag); e.id = id; e.innerHTML = html; e.hidden = true; hud.append(e); return e; };
  // the name and the answers sit above the spoken line, however many rows it takes
  new ResizeObserver(([e]) => { if (e.contentRect.height) $id('chat').style.setProperty('--wh', Math.ceil(e.contentRect.height) + 'px'); }).observe($id('words'));
  const act = mk('button', 'mAct', '<i></i><b></b><kbd>E</kbd>'), eye = mk('div', 'mEye', '<span>חשד</span><s><i></i></s>'), sayBox = mk('div', 'mSay', '');
  sayBox.setAttribute('aria-live', 'polite');
  let held = false, tapped = false;
  const usable = () => M.prompt && M.prompt.near && !speaking && !panel.open && !window.__battle.on;
  const press = () => { held = tapped = true; }, release = () => { held = false; };
  act.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); press(); });
  for (const ev of ['pointerup', 'pointercancel', 'blur']) addEventListener(ev, release);
  addEventListener('keydown', (e) => { if (e.code === 'KeyE' && usable()) { e.stopImmediatePropagation(); if (!e.repeat) press(); } }, { capture: true });
  addEventListener('keyup', (e) => { if (e.code === 'KeyE') release(); }, { capture: true });
  $id('jHand').addEventListener('pointerdown', (e) => { if (usable()) { e.preventDefault(); e.stopImmediatePropagation(); press(); } }, { capture: true });
  $id('jHand').addEventListener('click', (e) => { if (usable()) e.stopImmediatePropagation(); }, { capture: true });
  let sayT = 0;
  function say(who, text, secs = 2 + text.length * 0.06) { sayBox.innerHTML = '<b></b> <span></span>'; sayBox.firstChild.textContent = who + ':'; sayBox.lastChild.textContent = text; sayBox.hidden = false; sayBox.style.opacity = 1; sayT = secs; }

  // ---------- ground: only points the player can really walk to ----------
  // Flood outward from the player over free ground, so no goal can land behind a wall on any device.
  let ground = [];
  function flood(R) {
    let out = spread(R); if (out.length < 60) { freeSpot(); out = spread(R); } // hemmed in: step out to open ground first
    return ground = out;
  }
  function spread(R) {
    const S = 1.2, n = Math.ceil(R / S), seen = new Set(['0,0']), out = [{ x: p.x, z: p.z, y: p.y }], q = [[0, 0, p.y]];
    for (let h = 0; h < q.length; h++) {
      const [i, j, y] = q[h];
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const u = i + a, v = j + b, k = u + ',' + v; if (Math.hypot(u, v) > n || seen.has(k)) continue; seen.add(k);
        const x = p.x + u * S, z = p.z + v * S, ny = height(x, z, y);
        if (Math.abs(ny - y) > 0.8 || !valid(x, z, ny, 0.45)) continue;
        q.push([u, v, ny]); out.push({ x, z, y: ny });
      }
    }
    return out;
  }
  // The reachable point nearest to a wish, clear of the points already taken.
  function pick(free, x, z, taken = [], gap = 3) {
    let best = free[0], bd = Infinity;
    for (const f of free) { const d = Math.hypot(f.x - x, f.z - z); if (d < bd && !taken.some((t) => dist(t, f) < gap)) { bd = d; best = f; } }
    taken.push(best); return best;
  }
  const ring = (free, n, r, from = 0) => { const got = [], o = free[0]; for (let i = 0; i < n; i++) { const a = from + i / n * TAU2; pick(free, o.x + Math.sin(a) * r, o.z - Math.cos(a) * r, got); } return got; };

  // ---------- people ----------
  function npc(pt, kind, more = {}) {
    let n = addWalker(pt.x, pt.z, kind, null, 0, pt.y || 0); // taken by someone or too tight: the nearest reachable point that will do
    if (!n) for (const f of ground.slice().sort((a, b) => dist(a, pt) - dist(b, pt)).slice(0, 80)) if (dist(f, p) > 1.5 && (n = addWalker(f.x, f.z, kind, null, 0, f.y))) break;
    if (!n) throw new Error('no room for ' + (more.name || kind));
    Object.assign(n, { combat: 'npc', angle: Math.atan2(p.x - n.x, n.z - p.z) }, more); if (!n.group && n.appearance == null && kind !== 'priest' && kind !== 'soldier') n.appearance = [3, 6, 9, 15][n.id % 4]; M.npcs.push(n); return n; // a man, unless the story says otherwise
  }
  const gone = (n) => { const i = crowd.indexOf(n); if (i >= 0) crowd.splice(i, 1); };
  function stepNpcs(dt, t) {
    for (const n of M.npcs) {
      if (n.combat !== 'npc') continue;
      let goal = n.goal; if (!goal && n.beat) goal = n.beat[n.leg || 0]; if (n.follow) goal = dist(n, p) > n.follow ? p : null;
      const d = goal ? dist(n, goal) : 0;
      if (goal && d > 0.5 && !(n.pause > 0)) {
        const v = n.follow ? (d > n.follow + 3 ? 4 : 1.7) : n.speed || 1.2, dx = (goal.x - n.x) / d, dz = (goal.z - n.z) / d;
        n.x += dx * v * dt; n.z += dz * v * dt; n.y = height(n.x, n.z, n.y); n.visualY = n.y; n.phase += v * dt * 4.2; n.gait = Math.min(1.2, v / 1.5);
        n.angle += deltaTurn(n.angle, Math.atan2(dx, -dz)) * Math.min(1, dt * 5);
      } else {
        n.gait = 0; n.pause = Math.max(0, (n.pause || 0) - dt);
        if (n.beat && goal && d <= 0.5) { n.leg = ((n.leg || 0) + 1) % n.beat.length; n.pause = 2.2; }
        else if (!n.beat && dist(n, p) < 7) n.angle += deltaTurn(n.angle, Math.atan2(p.x - n.x, n.z - p.z)) * Math.min(1, dt * 4);
        if (n.beat) n.look = 0.7 * Math.sin(t * 1.1 + n.id);
      }
      n.wave = n.talk ? 0.35 + 0.3 * Math.sin(t * 2.5 + n.id) : 0;
    }
  }

  // ---------- things: timber, gate wood, siege engines, fire ----------
  let mats = null; const colours = {}; // more colours from other files: name: [colour, roughness]
  function mat(k) {
    if (!mats) {
      mats = { wood: new THREE.MeshStandardMaterial({ color: 0x7a5a3c, roughness: 0.88 }), iron: new THREE.MeshStandardMaterial({ color: 0x55524c, metalness: 0.7, roughness: 0.5 }), rope: new THREE.MeshStandardMaterial({ color: 0xa08a5c, roughness: 1 }), hide: new THREE.MeshStandardMaterial({ color: 0x6b4d36, roughness: 0.95 }), clay: new THREE.MeshStandardMaterial({ color: 0xb98a62, roughness: 0.85 }), leaf: new THREE.MeshStandardMaterial({ color: 0x5d7040, roughness: 0.9, flatShading: true }) };
    }
    return mats[k] ||= new THREE.MeshStandardMaterial({ color: colours[k][0], roughness: colours[k][1] });
  }
  const add = (g, geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, mat(m)); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const beam = (l, r = 0.09) => new THREE.CylinderGeometry(r * 0.86, r, l, 9);
  const wheel = (g, x, y, z) => { add(g, new THREE.TorusGeometry(y, 0.045, 6, 18), 'wood', x, y, z, 0, Math.PI / 2); for (let i = 0; i < 4; i++) add(g, beam(y * 2, 0.028), 'wood', x, y, z, i * Math.PI / 4); };
  const build = {
    fishnet(g) {
      for (const x of [-1.12, 1.12]) add(g, beam(1.7,.054), 'wood', x,.85,0);
      // A hanging net sags between its posts. Batch its twine into two
      // meshes so the missing patch can appear when the player mends it.
      const point = (i,j) => {
        const x = i/10-1, sag = 1-x*x;
        return new THREE.Vector3(1.1*x,1.58-.082*j-.22*sag,.08*sag*Math.sin(j*.4));
      };
      const parts = [[],[]];
      function tie(i,j,di) {
        const a=point(i,j), b=point(i+di,j+1);
        const target=parts[Math.abs(i+di*.5-10)<3 && j>=4 && j<9 ? 1 : 0];
        const side=new THREE.Vector3(b.y-a.y,a.x-b.x,0).normalize().multiplyScalar(.006);
        const edge=(p,k)=>[p.x+k*side.x,p.y+k*side.y,p.z];
        const u=edge(a,1),v=edge(a,-1),w=edge(b,1),z=edge(b,-1);
        target.push(...u,...v,...w,...w,...v,...z,...w,...v,...u,...z,...v,...w);
      }
      for(let j=0;j<14;j++)for(let i=j%2;i<=20;i+=2){
        if(i>0)tie(i,j,-1);
        if(i<20)tie(i,j,1);
      }
      for(const [i,vertices] of parts.entries()){
        const geo=new THREE.BufferGeometry();
        geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
        geo.computeVertexNormals();
        const net=add(g,geo,'rope');
        net.castShadow=false;
        if(i){net.visible=false;net.name='repair';}
      }
    },
    pile(g) { for (let i = 0; i < 9; i++) { const r = i < 4 ? 0 : i < 7 ? 1 : 2, c = i - [0, 4, 7][r]; add(g, beam(2.1 + (i % 3) * 0.12, 0.1), 'wood', (c - (3 - r) / 2) * 0.23, 0.11 + r * 0.19, (i % 2) * 0.07, Math.PI / 2, 0, i); } },
    log(g) { add(g, beam(2.3, 0.1), 'wood', 0.27, 1.5, 0, Math.PI / 2 - 0.05); },
    mine(g) { for (const x of [-0.85, 0.85]) add(g, beam(2, 0.12), 'wood', x, 1, 0); add(g, beam(2.1, 0.12), 'wood', 0, 2, 0, 0, 0, Math.PI / 2); add(g, new THREE.PlaneGeometry(1.6, 1.95), 'hide', 0, 0.98, -0.04); g.children.at(-1).material = new THREE.MeshBasicMaterial({ color: 0x060403, side: THREE.DoubleSide }); },
    brush(g) { for (let i = 0; i < 26; i++) { const a = i * 2.4; add(g, beam(1 + (i % 4) * 0.15, 0.02), 'wood', Math.cos(a) * 0.32, 0.22 + (i % 6) * 0.08, Math.sin(a) * 0.32, 1.2 + (i % 5) * 0.12, a); } },
    chest(g) { add(g, new THREE.BoxGeometry(0.9, 0.46, 0.5), 'wood', 0, 0.25); add(g, new THREE.CylinderGeometry(0.25, 0.25, 0.9, 12, 1, false, 0, Math.PI), 'wood', 0, 0.48, 0, 0, 0, Math.PI / 2); for (const x of [-0.3, 0.3]) add(g, new THREE.BoxGeometry(0.05, 0.5, 0.53), 'iron', x, 0.25); },
    ram(g) { for (const x of [-0.8, 0.8]) { for (const z of [-1.3, 1.3]) { wheel(g, x * 1.12, 0.42, z); add(g, beam(2.1, 0.07), 'wood', x * 0.6, 1.35, z, 0, 0, x * 0.5); } add(g, beam(3.6, 0.08), 'wood', x, 0.5, 0, Math.PI / 2); }
      add(g, beam(3.3, 0.07), 'wood', 0, 2.25, 0, Math.PI / 2); add(g, beam(4.6, 0.15), 'wood', 0, 1.15, 0.2, Math.PI / 2); add(g, new THREE.ConeGeometry(0.2, 0.5, 8), 'iron', 0, 1.15, 2.7, Math.PI / 2);
      for (const z of [-1, 1]) add(g, beam(1.1, 0.02), 'rope', 0, 1.7, z); },
    sack(g) { const q = new THREE.SphereGeometry(0.28, 14, 10); q.scale(1.5, 0.72, 0.85); add(g, q, 'rope', 0.2, 1.52, 0, 0, 0, 0.15); add(g, new THREE.ConeGeometry(0.09, 0.16, 8), 'rope', 0.66, 1.6, 0, 0, 0, -1.4); },
    jar(g) { add(g, new THREE.LatheGeometry([[0.02, 0], [0.13, 0.03], [0.14, 0.42], [0.1, 0.5], [0.11, 0.55], [0.09, 0.55]].map((q) => new THREE.Vector2(...q)), 16), 'clay', 0.28, 1.3, 0, 0, 0, 0.12); add(g, new THREE.CylinderGeometry(0.13, 0.15, 0.05, 14), 'clay', 0.21, 1.87, 0, 0, 0, 0.12); },
    bush(g) { for (let i = 0; i < 16; i++) { const a = i * 2.4, l = 0.9 + (i % 5) * 0.14; add(g, beam(l, 0.012), 'wood', Math.cos(a) * 0.2, l * 0.45, Math.sin(a) * 0.2, Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45); const q = new THREE.IcosahedronGeometry(0.16 + (i % 3) * 0.04, 0); q.scale(1, 0.55, 1); add(g, q, 'leaf', Math.cos(a) * 0.42, l * 0.92, Math.sin(a) * 0.42, i, i); } },
    rope(g) { for (const x of [-0.9, 0.9]) add(g, beam(2.1, 0.08), 'wood', x, 1.05, 0); add(g, beam(2.2, 0.08), 'wood', 0, 2.05, 0, 0, 0, Math.PI / 2); add(g, beam(0.7, 0.02), 'rope', 0, 1.7, 0); add(g, new THREE.TorusGeometry(0.17, 0.025, 6, 14), 'rope', 0.7, 0.06, 0.4, Math.PI / 2); },
    engine(g) { // a bolt-shooter (catapulta): stand, slider, two rope springs, arms
      for (let i = 0; i < 3; i++) add(g, beam(1.35, 0.05), 'wood', Math.sin(i * 2.1) * 0.35, 0.6, Math.cos(i * 2.1) * 0.35, Math.cos(i * 2.1) * -0.5, 0, Math.sin(i * 2.1) * 0.5);
      add(g, new THREE.BoxGeometry(0.16, 0.14, 2.1), 'wood', 0, 1.25, -0.2, -0.08); for (const x of [-0.34, 0.34]) { add(g, beam(0.56, 0.09), 'rope', x, 1.42, 0.65); add(g, beam(0.75, 0.028), 'wood', x * 2.1, 1.42, 0.55, 0, x > 0 ? 0.35 : -0.35, Math.PI / 2); }
      for (const y of [1.12, 1.72]) add(g, new THREE.BoxGeometry(1, 0.08, 0.22), 'iron', 0, y, 0.65); },
  };
  function prop(kind, pt, turn = 0) {
    const g = new THREE.Group(); build[kind](g); g.position.set(pt.x, height(pt.x, pt.z, pt.y || 0), pt.z); g.rotation.y = turn; window.__scene.add(g); M.props.push(g); return g;
  }
  function drop(g) { window.__scene.remove(g); g.traverse((o) => o.geometry && o.geometry.dispose()); M.props = M.props.filter((o) => o !== g); }

  // Fire and smoke: billboards moved in one shader, one draw call. No new lights, so no material is recompiled in play.
  const MAX = 72; let fire = null, fireN = 0;
  function lit(pt, size = 1) {
    if (!fire) {
      const g = new THREE.InstancedBufferGeometry(), b = new THREE.PlaneGeometry(1, 1); g.index = b.index; g.attributes.position = b.attributes.position; g.attributes.uv = b.attributes.uv;
      g.setAttribute('base', new THREE.InstancedBufferAttribute(new Float32Array(MAX * 3), 3)); g.setAttribute('kind', new THREE.InstancedBufferAttribute(new Float32Array(MAX * 3), 3));
      fire = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uT: { value: 0 }, uDay: { value: 1 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
        vertexShader: `attribute vec3 base, kind; uniform float uT; varying vec2 vUv; varying vec3 vK; varying float vL;
          void main(){ vUv = uv; vK = kind; vec3 c = base; float s = kind.x, w = s, h = s * 2.1; vL = fract(uT * 0.13 + kind.y);
            if (kind.z > 1.5) { gl_Position = projectionMatrix * viewMatrix * vec4(c.x + position.x * s * 7.0, c.y + 0.1, c.z + position.y * s * 7.0, 1.0); return; } // the glow on the ground
            if (kind.z > 0.5) { c.y += s * 1.2 + vL * s * 7.0; c.x += vL * vL * s * 2.6; w = h = s * (0.9 + vL * 3.2); } else c.y += h * 0.46;
            vec4 v = viewMatrix * vec4(c, 1.0); vec3 up = kind.z > 0.5 ? vec3(0.0, 1.0, 0.0) : (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz;
            v.xyz += vec3(1.0, 0.0, 0.0) * position.x * w + up * position.y * h; gl_Position = projectionMatrix * v; }`,
        fragmentShader: `uniform float uT, uDay; varying vec2 vUv; varying vec3 vK; varying float vL;
          float h2(vec2 q){ return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
          float n2(vec2 q){ vec2 i = floor(q), f = fract(q); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
          float fb(vec2 q){ return n2(q) * 0.55 + n2(q * 2.1 + 7.0) * 0.3 + n2(q * 4.3 + 3.0) * 0.15; }
          void main(){ vec2 u = vUv; float sd = vK.y * 37.0;
            if (vK.z > 1.5) { float g = max(0.0, 1.0 - length(u - 0.5) * 2.0); g *= g * (0.85 + 0.15 * sin(uT * 11.0 + sd) * sin(uT * 7.3)); gl_FragColor = vec4(vec3(1.0, 0.36, 0.08) * g * 0.6 * (1.0 - uDay * 0.9), 0.0); return; }
            if (vK.z > 0.5) { float r = length(u - 0.5) * 2.0, a = smoothstep(1.0, 0.15, r + (fb(u * 3.0 + sd + vL) - 0.5) * 0.9) * smoothstep(0.0, 0.12, vL) * pow(1.0 - vL, 1.4) * 0.5;
              gl_FragColor = vec4(mix(vec3(0.05, 0.045, 0.04), vec3(0.24), vL) * (0.12 + uDay) * a, a); return; }
            float n = fb(vec2(u.x * 4.0 + sd, u.y * 2.6 - uT * 2.3 + sd)), n1 = fb(vec2(u.x * 9.0 - sd, u.y * 5.0 - uT * 3.4)), x = abs(u.x - 0.5 + (n - 0.5) * 0.6 * u.y) * 2.0;
            float wide = 0.62 * smoothstep(-0.12, 0.2, u.y) * (1.0 - u.y * 0.75), body = (wide - x) * 1.9 + (n - 0.52) * (0.7 + 1.5 * u.y) + (n1 - 0.5) * 0.55 - u.y * u.y * 0.55;
            float f = smoothstep(0.0, 0.32, body) * smoothstep(0.0, 0.16, u.y);
            vec3 c = mix(vec3(0.75, 0.07, 0.0), vec3(1.0, 0.34, 0.03), smoothstep(0.1, 0.5, body)); c = mix(c, vec3(1.0, 0.72, 0.25), smoothstep(0.5, 1.0, body + (0.3 - u.y) * 0.4));
            gl_FragColor = vec4(c * f * 1.25, f * 0.55); }` }));
      fire.frustumCulled = false; fire.renderOrder = 6; window.__scene.add(fire);
    }
    const g = fire.geometry, B = g.attributes.base, K = g.attributes.kind, y = height(pt.x, pt.z, pt.y || 0);
    for (let i = 0; i < 8; i++) { const k = fireN++ % MAX, f = i < 5, glow = i === 7, a = i * 2.4, r = f ? size * 0.32 * (i ? 1 : 0) : 0;
      B.setXYZ(k, pt.x + Math.cos(a) * r, y - 0.05, pt.z + Math.sin(a) * r); K.setXYZ(k, size * (f ? 1 - i * 0.1 : 0.9), (i * 0.334 + fireN * 0.07) % 1, glow ? 2 : f ? 0 : 1); }
    g.instanceCount = Math.min(MAX, fireN); B.needsUpdate = K.needsUpdate = true; fire.visible = true;
  }

  // ---------- the clock of a chapter: one waiting step at a time ----------
  let task = null, shake = 0, last = performance.now(), prevX = 0, prevZ = 0, danger = null, watch = null;
  const until = (check) => new Promise((ok, no) => { task = { check, ok, no }; });
  const wait = (secs) => { let s = secs; return until((dt) => (s -= dt) <= 0); };
  const mark = (label, pt) => { M.label = label; M.mark = pt || null; };
  const reach = async (label, pt, r = 3) => { mark(label, pt); await until(() => dist(p, M.mark) < r); };
  // Stand near a point and press (or hold) the action button.
  async function doAt(label, verb, pt, secs = 0, r = 2.4) {
    mark(label, pt); const P = M.prompt = { verb, near: false, k: 0 }; tapped = false;
    await until((dt) => {
      P.near = dist(p, pt) < r && !p.riding; if (!P.near) tapped = false;
      if (P.near && secs === 0) return tapped;
      P.k = clamp01(P.k + (P.near && held ? dt / secs * (window.__prog ? __prog.k.craft : 1) : -dt * 0.5)); if (P.k > 0 && held && P.near) { p.strike = null; p.guard = 0.3; }
      return P.k >= 1;
    });
    M.prompt = null; p.guard = 0; note(520, 540, 0.16, 0.05);
  }
  // A line with answers. Resolves with the index, or -1 when the player walks away.
  async function ask(n, text, answers) {
    let got = null; const area = $id('responses');
    if (speaking !== n) { if (speaking) endChat(); clearInput(); p.pace = 0; speaking = n; n.talk = 1e6; p.heading = Math.atan2(n.x - p.x, p.z - n.z); cineOn(n); }
    $id('asks').hidden = $id('asks2').hidden = true; $id('purse').hidden = true; area.hidden = false; $id('chat').hidden = false; $id('speak').hidden = true;
    $id('speaker').textContent = n.name; $id('words').textContent = text; area.replaceChildren();
    answers.forEach((a, i) => { const b = document.createElement('button'); b.textContent = a; b.onclick = () => { got = i; }; area.append(b); });
    $id('chat').style.setProperty('--wh', $id('words').offsetHeight + 'px');
    await until(() => got != null || speaking !== n); return got ?? -1;
  }
  const tell = async (n, ...lines) => { for (const l of lines) if (await ask(n, l, ['המשך']) < 0) return false; return true; };
  // Walk to someone and hold a conversation; if the player leaves in the middle it can be started again.
  async function meet(n, label, talk) {
    for (;;) { await doAt(label, 'שיחה עם ' + n.name, n, 0, 2.8); const r = await talk(n); if (speaking) endChat(); if (r !== false) return r; }
  }

  // ---------- being seen ----------
  function sneak(guards) { M.susp = 0; watch = guards; eye.hidden = false; }
  function unwatch() { watch = null; eye.hidden = true; M.susp = 0; }
  function stepWatch(dt) {
    let seen = 0;
    for (const g of watch) {
      const d = dist(g, p); if (d > 17) continue;
      const off = Math.abs(deltaTurn(g.angle + (g.look || 0) * 0.6, Math.atan2(p.x - g.x, g.z - p.z)));
      if ((off < 0.95 || d < 2.2) && sight(g.x, g.z, g.y, p.x, p.z)) seen = Math.max(seen, (1.15 - d / 17) * (running ? 1.8 : p.pace > 0.3 ? 1 : 0.55));
    }
    M.susp = clamp01(M.susp + dt * (seen ? seen * 0.62 * (window.__prog ? __prog.k.seen : 1) : -0.16));
    eye.classList.toggle('hot', M.susp > 0.6); eye.querySelector('i').style.width = Math.round(M.susp * 100) + '%';
  }

  // ---------- fighting ----------
  async function fight(opts) {
    let foes = opts.foes;
    for (;;) {
      let result = null; const C = window.__combat, at = opts.at;
      mark(opts.label || 'הקרב', at);
      let next = 0; await until(() => { const now = performance.now(); if (dist(p, at) > (opts.near || 40) || p.riding || now < next) return false; next = now + 1500; return C.start({ ...opts, foes, done: (won) => { result = won; } }); });
      await until(() => result != null);
      if (result) return;
      foes = Math.max(4, foes - 2); say('חבר למרד', 'נסוגים לנשום. מיד חוזרים אליהם.'); await wait(4);
    }
  }
  // Pila from a wall: a shadow on the ground gives a second to step aside.
  let pilum = null, ringMark = null;
  function hail(from, every) { danger = { from, every, t: 2, fly: null, home: { x: p.x, z: p.z } }; M.hp = 1; }
  function calm() { danger = null; if (pilum) pilum.visible = ringMark.visible = false; window.hudHP = 1; }
  function stepHail(dt) {
    if (!pilum) {
      pilum = new THREE.Group(); add(pilum, beam(1.3, 0.016), 'wood', 0, 0.65); add(pilum, beam(0.7, 0.006), 'iron', 0, -0.35); window.__scene.add(pilum);
      ringMark = new THREE.Mesh(new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x1a0503, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); window.__scene.add(ringMark);
    }
    const D = danger; D.t -= dt; M.hp = Math.min(1, M.hp + dt * 0.025);
    if (!D.fly && D.t <= 0 && !speaking) { const lead = 0.5; D.fly = { k: 0, x: p.x + Math.sin(p.heading) * p.pace * lead, z: p.z - Math.cos(p.heading) * p.pace * lead }; D.fly.y = height(D.fly.x, D.fly.z, p.y); }
    const f = D.fly; pilum.visible = ringMark.visible = !!f && f.k > 0;
    if (f) {
      f.k += dt / (window.__easy ? 2 : 1.25); const k = Math.min(1, f.k), x = D.from.x + (f.x - D.from.x) * k, z = D.from.z + (f.z - D.from.z) * k, y0 = p.y + 16, y = y0 + (f.y - y0) * k + 9 * k * (1 - k);
      const dy = f.y - y0 + 9 * (1 - 2 * k), dir = new THREE.Vector3(f.x - D.from.x, dy, f.z - D.from.z).normalize();
      pilum.position.set(x, y, z); pilum.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir);
      ringMark.position.set(f.x, f.y + 0.04, f.z); ringMark.scale.setScalar(1.15 - 0.35 * k); ringMark.material.opacity = 0.2 + 0.4 * k;
      if (f.k >= 1) { D.fly = null; D.t = D.every * (0.7 + Math.random() * 0.6); if (dist(p, f) < 0.95) { M.hp -= window.__easy ? 0.12 : 0.3; p.hurt = { a: 1, side: 1 }; shake = 0.25; say('שמעון', 'נפגעתי. לא לעמוד במקום.'); } }
    }
    window.hudHP = Math.max(0, M.hp);
  }

  // ---------- the chapters ----------
  const chapters = [
    // 1. War 2.409-417: Eleazar stops the offerings of foreigners; the elders plead with the priests.
    async function sacrifice() {
      const free = flood(17), at = ring(free, 4, 8, 0.4);
      const elazar = npc(at[0], 'priest', { name: 'אלעזר בן חנניה, סגן הכוהנים' });
      await meet(elazar, 'דברו עם אלעזר בן חנניה', async (n) => tell(n,
        'שמעון. הגעת בשעה הנכונה. אמרתי לכוהני המשמר לא לקבל עוד קרבן מידי נוכרי. גם לא את הקרבן לשלום הקיסר.',
        'ראשי הכוהנים וזקני העיר כבר בדרך לכאן, והם יודעים לדבר. שלושה כוהנים מהססים. אם שניים מהם יעמדו איתנו, המשמר לא ייכנע.'));
      const doubts = [
        { name: 'כוהן זקן מן המשמר', look: 5, q: 'אבותינו קיבלו מתנות מן הגויים, והמקדש מעוטר בהן. במה נשתנה היום?', a: ['הקיסר ישלח לגיון, ואתם תברחו.', 'נדר יכול יחיד להביא. קרבן קבוע לשלום השליט הוא אות של שעבוד.', 'כי אלעזר ציווה.'], ok: 1, yes: 'יש הבדל בין מתנה לבין עול. אעמוד עם אלעזר.', no: 'זו לא תשובה למי ששירת כאן ארבעים שנה.' },
        { name: 'כוהן צעיר', q: 'ואם רומא תראה בזה מרד? יש לי אישה וילדים בעיר התחתונה.', a: ['רומא לא תשים לב.', 'מי שמפחד, שילך הביתה.', 'פלורוס כבר לקח כסף מן האוצר והרג בשוק העליון. השתיקה לא הגנה על איש.'], ok: 2, yes: 'אחי היה בשוק באותו יום. אני איתכם.', no: 'אתה לא מבין מה אתה מבקש ממני.' },
        { name: 'כוהן שומר הכלים', q: 'אומרים שאתה רוצה מלחמה, לא תורה. למה שאאמין לך?', a: ['אל תאמין לי. שאל את אלעזר, שבנה את חייו בתוך החצר הזאת.', 'כי יש לי חרב.', 'המלחמה תביא לכולנו כבוד.'], ok: 0, yes: 'ענית ביושר. לא אגיש את הקרבן.', no: 'דבריך מפחידים אותי יותר מדברי הזקנים.' },
      ];
      let won = 0;
      const priests = doubts.map((d, i) => npc(at[i + 1], 'priest', { name: d.name, d, ...(d.look && { appearance: d.look }) }));
      for (;;) {
        won = 0;
        for (const n of priests) await meet(n, `שכנעו את הכוהנים · ${won} מתוך 2`, async () => {
          const r = await ask(n, n.d.q, n.d.a); if (r < 0) return false; const good = r === n.d.ok; if (good) won++;
          await ask(n, good ? n.d.yes : n.d.no, ['המשך']); return true;
        });
        if (won >= 2) break;
        say('אלעזר בן חנניה', 'הם עדיין מהססים. חזור אליהם, והקשב למה שמטריד כל אחד.'); await wait(3);
      }
      flags().priests = won;
      const elder = npc(pick(free, elazar.x + 3, elazar.z + 3, [elazar]), 'local', { name: 'אחד מראשי העם', group: 'pharisee' });
      await meet(elder, 'ענו לזקני העיר', async (n) => {
        const r = await ask(n, 'אנחנו מבקשים מכם לחזור בכם לפני שיהיה מאוחר. מי שמוציא את הקיסר מן הקרבנות מוציא את העיר מהגנתו.', ['נשמור על העיר בעצמנו.', 'גם אנחנו לא רוצים בשפיכות דמים. אבל אין דרך חזרה.']);
        if (r < 0) return false; flags().elder = r; await ask(n, r ? 'אז לפחות אחד מכם יודע מה המחיר.' : 'כך אמרו גם אחרים לפניכם.', ['המשך']); return true;
      });
      say('אלעזר בן חנניה', 'היום לא יוקרב קרבן הקיסר.'); await wait(4);
    },

    // 2. War 2.425-429: the house of the high priest, then the archive with the debt bonds.
    async function archive() {
      let free = flood(26), at = ring(free, 3, 9, 0.8);
      const contact = npc(at[0], 'local', { name: 'איש מן הסיקריים', group: 'bandit' });
      await meet(contact, 'מצאו את אנשי הסיקריים', async (n) => tell(n,
        'חנניה כבר ברח. הנה לפיד. קודם הבית הזה, ואחר כך הארכיון שליד הקסיסטוס.',
        'שם שוכבים שטרי החוב של כל עניי העיר. בלי שטר אין חוב. אנשי אגריפס מסיירים ברחובות, אז לכו בצד החשוך.'));
      const heap = at[1]; prop('brush', heap); await doAt('הציתו את בית חנניה', 'הצתה', heap, 1.6); lit(heap, 1.5); shake = 0.1;
      say('איש מן הסיקריים', 'עכשיו אל הארכיון, מהר.');
      await reach('אל הארכיון', { x: -106, z: -288 }, 34);
      free = flood(34); const got = ring(free, 3, 15, 0.3), beats = ring(free, 6, 22, 0.9);
      const guards = [0, 1, 2].map((i) => npc(beats[i * 2], 'soldier', { beat: [beats[i * 2], got[i], beats[i * 2 + 1]], speed: 1.15 }));
      sneak(guards);
      let caught = false;
      const alarm = async () => { // seen: the patrol calls out and has to be fought
        unwatch(); caught = true; say('חייל של אגריפס', 'עצור! לפידים ליד הארכיון!'); guards.forEach(gone); M.npcs = M.npcs.filter((n) => !guards.includes(n));
        await fight({ at: { x: p.x, z: p.z }, foes: 5, allies: 2, label: 'הדפו את הסיור', near: 60, free: flood(16) });
      };
      for (let i = 0; i < 3; i++) {
        prop('chest', got[i], i * 1.3); prop('brush', { x: got[i].x + 0.7, z: got[i].z, y: got[i].y });
        const job = doAt(`הציתו את תיבות השטרות · ${i} מתוך 3`, 'הצתת השטרות', got[i], 2.2);
        if (await Promise.race([job.then(() => false), sighted()])) { await alarm(); await doAt(`הציתו את תיבות השטרות · ${i} מתוך 3`, 'הצתת השטרות', got[i], 1.4); }
        lit(got[i], 1.2);
        if (i === 1) {
          const scribe = npc(pick(free, got[1].x + 4, got[1].z + 2, [got[1]]), 'local', { name: 'סופר הארכיון', group: 'publican' }); unwatch();
          await meet(scribe, 'הסופר קורא לכם', async (n) => {
            const r = await ask(n, 'חכו! יש כאן גם כתובות של אלמנות ושטרות של יתומים. בלעדיהם לא יוכלו לתבוע דבר. תנו לי רגע להוציא אותם.', ['קח מה שתוכל לשאת, ומהר.', 'אין זמן. הכול נשרף.']);
            if (r < 0) return false; flags().scribe = r === 0; await ask(n, r === 0 ? 'אזכור לך את זה, בן גיורא.' : 'אז גם העניים ישלמו על הלילה הזה.', ['המשך']); return true;
          });
          if (!caught && guards.length) sneak(guards);
        }
      }
      unwatch(); flags().unseen = !caught; say('איש מן הסיקריים', 'תראו איך זה בוער. מחר כל העניים איתנו.'); await wait(5);
    },

    // 3. War 2.430: two days of siege, then the Antonia falls and burns.
    async function antonia() {
      const free = flood(34), at = ring(free, 4, 10, 0.2), far = pick(free, 136, -78);
      const cap = npc(at[0], 'local', { name: 'מפקד המורדים', group: 'bandit' });
      await meet(cap, 'דברו עם מפקד המורדים', async (n) => tell(n, 'יומיים אנחנו כאן, והם עוד מחזיקים. כדי לשרוף את השער צריך עצים, ומי שמתקרב מקבל פילום מן החומה.', 'כשהצל נופל עליך, אל תחכה לראות מה זה. זוז.'));
      const pile = at[2], gate = pick(free, far.x, far.z, [pile], 8); prop('pile', pile);
      hail({ x: gate.x + (gate.x - pile.x) * 0.4, z: gate.z + (gate.z - pile.z) * 0.4 }, 2.1);
      await haul(pile, gate, 3, 'עצים אל השער'); await doAt('הציתו את השער', 'הצתה', gate, 1.8); lit(gate, 2.2); calm();
      say('מפקד המורדים', 'השער נופל! פנימה!'); shake = 0.5; await wait(3);
      await fight({ at: gate, foes: 10, allies: 4, label: 'כבשו את המצודה', free: flood(20) });
      for (const q of ring(free, 3, 14, 1)) lit(q, 2);
      say('מפקד המורדים', 'אנטוניה שלנו.'); await wait(5);
    },

    // 4. War 2.431-456: the mine under the tower, the second wall behind it, and the surrender of Metilius.
    async function towers() {
      M.away = crowd.filter((n) => n.post && n.post.id === 'towers'); M.away.forEach((n) => { n.combat = 'gone'; }); // they are inside the towers
      const free = flood(36), at = ring(free, 5, 11, 0.5), tower = { x: -120, z: -830 };
      const menahem = npc(at[0], 'local', { name: 'מנחם בן יהודה הגלילי', group: 'pharisee' });
      await meet(menahem, 'דברו עם מנחם', async (n) => tell(n, 'אין לנו מכונות מצור, אז חופרים. המנהרה כבר מתחת למגדל. חסרות קורות שיחזיקו אותה עד שנצית.', 'קח קורות מן הערימה. הרומאים למעלה, ויש להם עוד הרבה פילומים.'));
      const pile = at[1], mouth = pick(free, tower.x, tower.z, [pile], 12); prop('pile', pile); prop('mine', mouth, Math.atan2(p.x - mouth.x, p.z - mouth.z));
      hail(tower, 1.7); await haul(pile, mouth, 3, 'קורות אל המנהרה'); await doAt('הציתו את הקורות', 'הצתה', mouth, 2); lit(mouth, 1.3); calm();
      say('מנחם', 'אחורה! כולם אחורה!'); mark('התרחקו מן המנהרה', pile); await until(() => dist(p, mouth) > 8); shake = 1.6; lit({ x: mouth.x + 1.5, z: mouth.z + 1, y: mouth.y }, 1.8); await wait(3);
      say('מנחם', 'המגדל נפל, ומאחוריו עוד חומה. הם בנו אותה בלילה.'); await wait(5);
      const met = npc(at[3], 'soldier', { name: 'מטיליוס, מפקד חיל המצב' });
      await meet(met, 'הרומאים מבקשים לדבר', async (n) => {
        if (!await tell(n, 'אנשי המלך כבר יצאו בהסכם. אנחנו נניח את הנשק, ואתם תיתנו לנו לצאת בחיים. שליחים מטעמכם כבר נשבעו לנו.')) return false;
        const r = await ask(n, 'ומה אתה אומר?', ['השבועה מחייבת גם אותי. תצאו בשלום.', 'לא אני נשבעתי.']); if (r < 0) return false; flags().oath = r === 0; return true;
      });
      await wait(1.5); say(flags().oath ? 'שמעון' : 'קול מן ההמון', flags().oath ? 'עצרו! נשבענו להם! עצרו!' : 'הם הניחו את המגינים. עכשיו!', 5); await wait(6);
      if (flags().oath) { say('חבר למרד', 'איש לא שמע אותך, שמעון. ובשבת, מכל הימים.', 5); await wait(5); }
    },

    // 5. War 2.527-545: Cestius on Mount Scopus. Watch the camp, then choose where to strike.
    async function scopus() {
      const free = flood(60), at = ring(free, 3, 34, 0.6), beats = ring(free, 6, 42, 0.2);
      const guards = [0, 1, 2].map((i) => npc(beats[i * 2], 'soldier', { beat: [beats[i * 2], at[i], beats[i * 2 + 1]], speed: 1.25 }));
      const looks = [['ספרו את האוהלים', 'ספירה', 'שורות מסודרות. לגיון, ועוד חיילי עזר ופרשים.'], ['בדקו את בהמות המשא', 'תצפית', 'הפרדות עמוסות, אבל אין מספוא. הם לא התכוננו לחורף.'], ['הביטו אל העיר', 'תצפית', 'חמישה ימים הם מנסים את החומה הצפונית. עכשיו הם אוספים את הציוד.']];
      sneak(guards); let caught = false;
      for (let i = 0; i < 3; i++) {
        const job = doAt(looks[i][0], looks[i][1], at[i], 3);
        if (await Promise.race([job.then(() => false), sighted()])) {
          unwatch(); caught = true; say('זקיף', 'מרגל!'); guards.forEach(gone); await fight({ at: { x: p.x, z: p.z }, foes: 5, allies: 0, label: 'הדפו את המשמר', near: 80, free: flood(18) }); await doAt(looks[i][0], looks[i][1], at[i], 2);
        }
        say('שמעון', looks[i][2]);
      }
      unwatch(); flags().scout = !caught;
      const niger = npc(pick(flood(20), p.x + 6, p.z + 4), 'local', { name: 'ניגר איש פראה', group: 'bandit' });
      await meet(niger, 'דברו עם ניגר', async (n) => {
        const r = await ask(n, 'הם מתקפלים. בלי סיבה, אבל מתקפלים. איפה נכה בהם, שמעון?', ['במורד בית חורון. שם הדרך צרה והפרשים לא יוכלו להסתובב.', 'כאן ועכשיו, לפני שיסתדרו בטור.']);
        if (r < 0) return false; flags().pass = r === 0; await ask(n, r === 0 ? 'אז אשלח את הקלעים לתפוס את המדרון עוד הלילה.' : 'נטריד אותם עד גבעון. אבל נגיע למעלה עייפים, ובפחות אנשים.', ['המשך']); return true;
      });
    },

    // 6. War 2.546-555: the descent of Beth Horon. The chapter ends only when the column has been broken.
    async function bethHoron() {
      const [ax, az] = landGame(31.88554, 35.11082), [bx, bz] = landGame(31.88621, 35.10849), L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L;
      const allies = flags().pass === false ? 3 : 7, A = { x: ax, z: az };
      say('חבר למרד', 'הנה הם. הטור נמתח לאורך כל המורד.');
      await fight({ at: A, dir: [ux, uz], foes: 12, allies, label: 'הכו במאסף הטור', near: 90 });
      say('חבר למרד', 'הם משליכים את המשא! אחריהם, במורד!');
      const T = { x: bx, z: bz }; // further down the same road await reach('רדפו במורד', T, 40);
      await fight({ at: T, dir: [ux, uz], foes: 9, allies: Math.max(2, allies - 3), label: 'שברו את השורה האחרונה', near: 70 });
      const got = ring(flood(26), 2, 10, 0.7); prop('ram', got[0], 0.6); prop('engine', got[1], 2.1);
      await doAt('תפסו את איל הברזל', 'קשירה לפרדות', got[0], 2.4, 3.4); await doAt('תפסו את מכונת הירייה', 'קשירה לפרדות', got[1], 2.4, 3);
      const n = npc(pick(flood(12), p.x + 4, p.z + 3), 'local', { name: 'שילא הבבלי', group: 'nabatean' });
      await meet(n, 'דברו עם שילא', async () => {
        const r = await ask(n, 'הפרשים של קסטיוס עוד רצים. לרדוף אחריהם עד אנטיפטרס, או לשוב עם המכונות לפני שיתעשתו?', ['לרדוף. שלא ישובו לכאן.', 'לשוב. המכונות שוות יותר מעוד הרוגים.']); if (r < 0) return false; flags().chase = r === 0;
        await ask(n, r === 0 ? 'עד אנטיפטרס, אם כן. את המכונות ניקח בדרך חזרה.' : 'חכם. אבל הצעירים כבר רצים, ואיש לא יעצור אותם.', ['המשך']); return true;
      });
    },

    // 7. War 2.562-568, 2.652: commanders are chosen, and Shimon is not among them.
    async function assembly() {
      const free = flood(26), at = ring(free, 3, 9, 0.3);
      const hanan = npc(at[0], 'priest', { name: 'חנן בן חנן, הכוהן הגדול' }), elazar = npc(at[1], 'local', { name: 'אלעזר בן שמעון', group: 'pharisee' });
      await meet(elazar, 'דברו עם אלעזר בן שמעון', async (n) => {
        const r = await ask(n, 'כסף הרומאים אצלי, וגם אוצרו של קסטיוס. ובכל זאת לא נותנים לי תפקיד. מה אתה עושה עם השלל שלך?', ['אני מוסר אותו לעיר. חומה צריך לבנות.', 'אני מחלק אותו לאנשים שנלחמו איתי.', 'אני שומר אותו. עוד נזדקק לו.']);
        if (r < 0) return false; flags().spoils = r; await ask(n, ['הם ייקחו, ולא יזכרו מי נתן.', 'אז אתה בונה לך צבא, בן גיורא.', 'אתה ואני דומים יותר ממה שנדמה לך.'][r], ['המשך']); return true;
      });
      await meet(hanan, 'שמעו את החלטת האספה', async (n) => {
        if (!await tell(n, 'יוסף בן גוריון ואני נופקד על העיר ועל חומותיה. יוסף בן מתתיהו יילך לגליל.', flags().priests >= 3 ? 'את שמך הזכירו כאן, בן גיורא, גם כוהנים. אבל העיר צריכה סדר, לא עוד ראש גדוד.' : 'את שמך הזכירו, בן גיורא. אבל העיר צריכה סדר, לא עוד ראש גדוד.')) return false;
        const r = await ask(n, 'לא תקבל פיקוד.', ['אז אלך לעקרבים, ואעשה מה שצריך בעצמי.', 'תזכרו מי עמד בבית חורון.']); return r < 0 ? false : true;
      });
      say('שמעון', 'עוד תקראו לי.'); await wait(4);
    },
  ];
  const sighted = () => new Promise((ok) => { M.onSeen = () => ok(true); });

  // Carry timber: one log at a time, at a walk.
  async function haul(from, to, count, label, { kind = 'log', up = 'הרמת קורה', down = 'הנחת הקורה', watch } = {}) {
    for (let i = 0; i < count; i++) {
      await doAt(`${label} · ${i} מתוך ${count}`, up, from, 0.7); M.carry = prop(kind, p); if (watch) watch(i);
      await doAt(`${label} · ${i} מתוך ${count}`, down, to, 0.7, 2.8); drop(M.carry); M.carry = null;
      if (kind === 'log') { const d = prop('log', { x: to.x + (i - 1) * 0.5, z: to.z + 1.4, y: to.y }, i * 0.4); d.position.y -= 1.38; } else { const d = prop(kind, { x: to.x + (i - 1) * 0.55, z: to.z + 0.9, y: to.y }); d.position.y -= 1.28; }
    }
  }
  // Hold and let go at the right moment: true when the bar stops inside the band.
  async function stroke(label, verb, pt, from = 0.6, to = 0.85) {
    mark(label, pt); const P = M.prompt = { verb, near: false, k: 0, band: [from, to] }; let was = false, out = null;
    await until((dt) => { P.near = dist(p, pt) < 2.4 && !p.riding; const h = held && P.near; if (h) { P.k = Math.min(1, P.k + dt / 2.4); p.guard = 0.3; } else if (was) out = P.k; else P.k = 0; was = h; if (P.k >= 1) out = 1; return out != null; });
    M.prompt = null; p.guard = 0; held = false; return out >= from && out <= to;
  }

  // ---------- running a chapter ----------
  function clean() {
    M.on = false; M.story = null; document.body.classList.remove('mission'); M.prompt = null; M.mark = null; M.carry = null; M.onSeen = null; unwatch(); if (danger) calm();
    if (speaking && M.npcs.includes(speaking)) endChat();
    (M.away || []).forEach((n) => { n.combat = undefined; }); M.away = null; M.npcs.forEach(gone); M.npcs = []; M.props.slice().forEach(drop); act.hidden = sayBox.hidden = true;
    if (fire) { fire.visible = false; fire.geometry.instanceCount = 0; } fireN = 0; p.guard = 0;
    if (window.__battle.on) window.__combat.end(false);
  }
  async function run(i) {
    clean(); M.on = true; document.body.classList.add('mission'); M.step = i; const st = revoltSteps[i]; p.pace = 0; if (persona !== 'fighter') chooseRole('fighter', false);
    toast(st.title);
    gameClock = { ms: Date.now(), h: [8.5, 20.6, 10, 14.5, 8, 15.3, 10][i], day: 0 }; flow = true; hour = liveTime(); skyStamp = -1; // the hour the chapter is told in
    try {
      await chapters[i]();
      revolt.step = i + 1; saveRevolt(); if (window.__prog) { __prog.rep('rebels', 8); __prog.rep('romans', -10); if (i === 0) __prog.rep('priests', flags().elder ? 3 : -3); if (i === 1) __prog.rep('people', flags().scribe ? 8 : 3); if (i === 3) __prog.rep('priests', flags().oath ? 5 : -5); } revoltTracking = revolt.step < revoltSteps.length; note(933, 930, 0.42, 0.043, 0.105); clean(); chooseRole('pilgrim', false); revoltPage(st);
    } catch (e) { clean(); if (!(e instanceof Left)) { console.error('mission', e); toast('הפרק נעצר. אפשר להתחיל אותו שוב מן היומן.'); revoltTracking = false; } }
  }
  // A story of the land (stories.js): the same machinery, its own clock, role and last page.
  async function play(st) {
    clean(); const role = persona; M.on = true; M.story = st; M.step = -1; document.body.classList.add('mission'); p.pace = 0; if (st.fighter && role !== 'fighter') chooseRole('fighter', false);
    toast(st.title); if (st.hour != null) { gameClock = { ms: Date.now(), h: st.hour, day: 0 }; flow = true; hour = liveTime(); skyStamp = -1; }
    try { await st.play(); note(933, 930, 0.42, 0.043, 0.105); clean(); if (persona !== role) chooseRole(role, false); return true; } catch (e) { clean(); if (persona !== role) chooseRole(role, false); if (!(e instanceof Left)) { console.error('story', e); toast('הסיפור נעצר. אפשר להתחיל אותו שוב מן היומן.'); } return false; }
  }
  const leave = () => { if (task) { const t = task; task = null; t.no(new Left()); } };

  fx.push((t, camera, player, dayness) => {
    const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000) * (M.rate || 1); last = now;
    if (fire && fire.visible) { fire.material.uniforms.uT.value = t; fire.material.uniforms.uDay.value = dayness; }
    if (shake > 0) { shake = Math.max(0, shake - dt); const s = Math.min(1, shake) * 0.09; camera.position.x += Math.sin(now * 0.061) * s; camera.position.y += Math.sin(now * 0.083) * s; }
    if (!M.on) { prevX = p.x; prevZ = p.z; return; }
    if (Math.hypot(p.x - prevX, p.z - prevZ) > 60 || (M.mark && dist(p, M.mark) > 700)) { prevX = p.x; prevZ = p.z; leave(); return; } // travelled away: the chapter waits
    prevX = p.x; prevZ = p.z;
    if (panel.open) return;
    if (sayT > 0 && (sayT -= dt) <= 0) sayBox.style.opacity = 0;
    stepNpcs(dt, t); if (watch) { stepWatch(dt); if (M.susp >= 1 && M.onSeen) { const f = M.onSeen; M.onSeen = null; task = null; M.prompt = null; f(); } }
    if (danger) { stepHail(dt); if (M.hp <= 0) { M.hp = 1; p.x = danger.home.x; p.z = danger.home.z; p.y = height(p.x, p.z, p.y); toast('נפצעת. נשמו רגע, והמשיכו כשהצל רחוק.'); danger.t = 5; } }
    if (M.carry) { running = false; M.carry.position.set(p.x, p.y, p.z); M.carry.rotation.y = -p.heading; }
    if (task) { const k = task; if (k.check(dt)) { if (task === k) task = null; k.ok(); } }
    const show = !!usable(); if (act.hidden === show) { act.hidden = !show; }
    if (show) { const P = M.prompt; if (act._v !== P.verb) act.querySelector('b').textContent = act._v = P.verb; act.querySelector('i').style.transform = `scaleX(${P.k.toFixed(3)})`; act.style.backgroundImage = P.band ? `linear-gradient(to left, transparent ${P.band[0] * 100}%, rgba(120,190,110,.45) ${P.band[0] * 100}% ${P.band[1] * 100}%, transparent ${P.band[1] * 100}%), linear-gradient(180deg,rgba(38,30,22,.9),rgba(20,16,12,.92))` : ''; }
  });

  // The quest line on the HUD: arriving starts the chapter, and finishing it moves the story on.
  revoltHud = function () {
    const st = revoltSteps[revolt.step];
    if (!revoltTracking && M.on) leave();
    if (!revoltTracking || !st || tour || speaking) return false;
    let [x, z] = revoltTarget(st), label = st.goal;
    if (M.on) { label = M.label || st.title; if (M.mark) { x = M.mark.x; z = M.mark.z; } }
    else if (Math.hypot(p.x - x, p.z - z) < (st.start || st.r) && !p.riding && !panel.open && performance.now() > (M.again || 0)) { M.again = performance.now() + 4000; run(revolt.step); return true; }
    const d = Math.hypot(p.x - x, p.z - z), text = label + ' · ' + (d > 2000 ? (d / 1000).toFixed(1) + ' ק״מ' : Math.ceil(d) + ' מ׳');
    if ($id('goalLabel').textContent !== text) $id('goalLabel').textContent = text;
    $id('goalArrow').style.transform = 'rotate(' + deltaTurn(yaw, Math.atan2(x - p.x, p.z - z)) + 'rad)';
    $id('goal').hidden = false; return true;
  };
  // Beth Horon starts where the column is, half way down, not at the village below.
  Object.assign(revoltSteps[5], { lat: 31.88554, lon: 35.11082, start: 130, goal: 'במורד בית חורון' });
  // The last page tells what the player chose, next to what Josephus tells.
  const page = revoltPage;
  revoltPage = function (msg) {
    page(msg); const f = flags(), muted = [...panel.querySelectorAll('p.muted')].pop();
    if (muted) muted.textContent = 'האירועים, המקומות והתוצאות לפי יוסף בן מתתיהו, מלחמת היהודים ספר ב׳. הדמויות הנזכרות בשמן היסטוריות. המעשים של שמעון בתוך הפרקים והשיחות בדויים.';
    if (revolt.step < revoltSteps.length) return;
    const lines = [f.scribe != null && (f.scribe ? 'שטרות היתומים והאלמנות ניצלו מן הארכיון.' : 'גם שטרות היתומים נשרפו עם הארכיון.'), f.oath != null && (f.oath ? 'ניסיתם לעצור את הטבח בחיל המצב, ולא שמעו לכם.' : 'שתקתם כשהופרה השבועה לחיל המצב.'), f.pass != null && (f.pass ? 'בחרתם במורד בית חורון, והקלעים חיכו על המדרון.' : 'הטרדתם את הרומאים כבר בהר הצופים, והגעתם למעלה בפחות אנשים.'), f.spoils != null && ['מסרתם את השלל לחומות העיר.', 'חילקתם את השלל ללוחמים.', 'שמרתם את השלל אצלכם.'][f.spoils]].filter(Boolean);
    if (lines.length && muted) { const h = document.createElement('h3'); h.textContent = 'מה שבחרתם'; muted.before(h, ...lines.map((l) => { const q = document.createElement('p'); q.textContent = l; return q; })); }
  };
  Object.assign(M, { run, play, leave, flood, ring, lit, prop, press, release, chapters, npc, meet, ask, tell, doAt, reach, fight, sneak, unwatch, haul, stroke, say, wait, until, setMark: mark, pick, gone, drop, sighted, dist, build, add, beam, colours, hail, calm, quake: (s) => { shake = s; } });
})();
