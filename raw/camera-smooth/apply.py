# puts the camera and smoothness fix into a source tree: python3 apply.py <src>
import sys,re,os
R=sys.argv[1]
def ed(f,pairs):
    p=os.path.join(R,f); s=open(p,encoding='utf8').read()
    for a,b in pairs:
        n=s.count(a)
        if n!=1: print('!!',f,n,a[:90]); sys.exit(1)
        s=s.replace(a,b)
    open(p,'w',encoding='utf8').write(s)
# ---------- the look: even movement in every frame
ed('game/input.js',[(""" yaw+=dYaw;pitch=clamp(pitch+dPitch,-1.12,1.14);drag.x=e.clientX;drag.y=e.clientY;
 if(e.pointerType==='touch'){aaaState.velYaw=dYaw*22;aaaState.velPitch=dPitch*22;}
""",""" look.x+=dYaw;look.y+=dPitch;drag.x=e.clientX;drag.y=e.clientY;
 look.touch=e.pointerType==='touch';look.vx=dYaw;look.vy=dPitch;look.at=e.timeStamp
"""),("""canvas.onlostpointercapture=e=>{
""","""canvas.onlostpointercapture=e=>{
 if(drag?.id===e.pointerId&&!pinch&&look.touch&&e.timeStamp-look.at<60){look.x+=look.vx*2.4;look.y+=look.vy*2.4} // a flick glides on a little
"""),("""let pinch=null,drag=null,""","""// Moves of the finger or mouse come at their own rhythm, not once a frame. They are gathered here and handed out evenly by turnLook.
const look={x:0,y:0,vx:0,vy:0,at:0,touch:false};
function turnLook(dt){
 if(!look.x&&!look.y)return;
 const k=abs(look.x)+abs(look.y)<1e-4?1:1-Math.exp(-dt*(drag||!look.touch?38:7));
 yaw+=look.x*k;pitch=clamp(pitch+look.y*k,-1.12,1.14);look.x*=1-k;look.y*=1-k
}
let pinch=null,drag=null,""")])
s=open(os.path.join(R,'ui/extras.js'),encoding='utf8').read()
a=s.index("  if(!drag&&(abs(aaaState.velYaw)>.001"); b=s.index("  if(aaaState.cineMode)",a); s=s[:a]+s[b:]
s=s.replace("  velYaw:0,\n  velPitch:0,\n",""); open(os.path.join(R,'ui/extras.js'),'w',encoding='utf8').write(s)
ed('game/loop.js',[(" if(!document.hidden)readPad();\n"," if(!document.hidden){readPad();if(!window.__arriving)turnLook(dt)}\n")])
# ---------- the camera
p=os.path.join(R,'game/camera.js'); s=open(p,encoding='utf8').read()
a=s.index("// Alley camera"); b=s.index("function camera(aspect){"); s=s[:a]+"""// Alley camera (after Vesper's camera): when a wall cuts the boom short, the camera first rises over the shoulder and
// looks down, and close to a wall the pivot lifts toward 1.9 m.
// It must never jump. Feelers to both sides see a wall before the turn brings the camera to it, so it draws in early and evenly;
// the need to rise is judged on the camera's own plain height, not on the raised one, or the two would chase each other;
// and the passage between the shoulder and the eyes (eye: 0..1) is a short glide with a margin, not a switch.
const camAuto={tilt:0,free:1,t:-1,up:0,eye:0,hid:false,yaw:0,spin:0};
"""+s[b:]
def r1(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
a=s.index(" // how far along the boom the camera stays clear (0..1)"); b=s.index(" if(p.riding&&!show){")
s=s[:a]+""" // how far along the boom the camera stays clear (0..1), to the centimetre
 const clear=(ux,uz,uh,t)=>{const x=p.x+t*ux,z=p.z+t*uz,y=mix(p.y+pivot,uh,t);return valid(x,z,y-.37,.14)&&y>=height(x,z,p.y)+.16};
 const freeOf=(ux,uz,uh)=>{const n=ceil(hypot(ux,uz,uh-p.y-pivot)/.15);
  for(let i=1;i<=n;i++)if(!clear(ux,uz,uh,i/n)){let a=(i-1)/n,b=i/n;for(let k=0;k<4;k++){const m=(a+b)/2;if(clear(ux,uz,uh,m))a=m;else b=m}return a}return 1};
 if(!first){
  const boom=tl=>{const dd=d*cos(tl*.66);return [-sin(yaw)*dd+cos(yaw)*shoulder,cos(yaw)*dd+sin(yaw)*shoulder,p.y+offFor(tl)+d*lift+camBob]};
  let want=0;
  if(!p.riding&&lens==='follow'){ // blocked: try the boom higher and steeper before pulling it in
   const plain=freeOf(...boom(clamp(pitch,-1.36,.385)));
   if(plain<(camAuto.up?.97:.88)){
    let best=plain;
    if(camAuto.up){best=freeOf(...boom(clamp(pitch-camAuto.up,-1.36,.385)))+.1;if(best>plain+.04)want=camAuto.up} // stays with its choice unless another is clearly better
    if(best<.95)for(const up of [.3,.6,.9,1.2]){const g=freeOf(...boom(clamp(pitch-up,-1.36,.385)));if(g>best+.04){best=g;want=up}if(g>=.95)break}
   }
  }
  camAuto.up=want;camAuto.tilt+=(want-camAuto.tilt)*(1-Math.exp(-(want>camAuto.tilt?5:1.4)*cdt));
  // feelers: a little to both sides, and to where the turn will have brought the camera in a moment. [angle, how much of a wall there is forgiven]
  camAuto.spin+=((cdt?clamp(deltaTurn(camAuto.yaw,yaw)/cdt,-4,4):0)-camAuto.spin)*(1-Math.exp(-10*cdt));camAuto.yaw=yaw;
  const f=freeOf(vx,vz,targetH),w=camAuto.spin,side=w<0?-1:1;let aim=f;
  for(const [a,ease] of [[-side*.12,.4],[side*(.08+abs(w)*.06),.04],[side*(.16+abs(w)*.13),.16],[side*(.26+abs(w)*.2),.4],[side*(.4+abs(w)*.27),.7]]){const c=cos(a),s=sin(a),g=freeOf(vx*c-vz*s,vx*s+vz*c,targetH);aim=min(aim,g+(1-g)*ease)}
  camAuto.free=cdt?camAuto.free+(aim-camAuto.free)*(1-Math.exp(-(aim<camAuto.free?f<camAuto.free?13:7:2)*cdt)):aim;
  // a post or a corner that passes between the eyes and the player is no reason to leap; only a camera that stands inside a wall moves at once
  if(f<camAuto.free&&!clear(vx,vz,targetH,camAuto.free)){let t=camAuto.free;const step=.06/max(.5,d);while(t>f&&!clear(vx,vz,targetH,t))t-=step;camAuto.free=max(f,t)}
  const t=camAuto.free;X=p.x+t*vx;Z=p.z+t*vz;Y=mix(p.y+pivot,targetH,t)
 }
 const reachNow=hypot(X-p.x,Z-p.z),least=p.riding?2.07:window.__room?.on?1.05:1.56,steep=p.riding?.39:.55;
 camAuto.hid=first||(camAuto.hid?reachNow<least*1.12||pitch>=steep-.05:reachNow<least*.86||pitch>=steep);
 camAuto.eye=first||!cdt?+camAuto.hid:clamp(camAuto.eye+(camAuto.hid?1:-1)*cdt*4.5,0,1);
 let show=!camAuto.hid;const eye=smooth(0,1,camAuto.eye);
 Y=max(p.y+.22,Y)+p.gait*.009*sin(p.phase*2-.62);
 X=mix(X,p.x,eye);Z=mix(Z,p.z,eye);Y=mix(Y,p.y+(p.riding?2.39:1.62)+.02*p.gait*sin(2*p.phase),eye);
"""+s[b:]
r1(" if(p.riding&&!show){\n   X+=sin(p.heading)*.185; Z-=cos(p.heading)*.185; Y+=.035*cos(p.phase*2)*p.gait+.038*p.grade\n }"," if(p.riding&&eye){\n   X+=sin(p.heading)*.185*eye;Z-=cos(p.heading)*.185*eye;Y+=(.035*cos(p.phase*2)*p.gait+.038*p.grade)*eye\n }")
a=s.index(" let viewPitch=show?"); b=s.index(" return [camAt(X,Y,Z,yaw,viewPitch",a)
s=s[:a]+""" let over=clamp(pitch-camAuto.tilt*.8-dip,-1.36,1.14);
 if(p.riding&&lens==='follow')over-=.068*abs(sin(yaw-p.heading));
 if(aspect<.84)over-=.075; // phone portrait: feet near 65% of the screen, clear of the thumbs
 const viewPitch=mix(over,pitch,eye);
"""+s[b:]
open(p,'w',encoding='utf8').write(s)
# ---------- one point from which detail is measured: the player, not the camera that swings round him
ed('engine/frame.js',[
("    if (window.__frameFX) for (const f of window.__frameFX)","""    // Detail is chosen by the distance from the player. The camera swings metres round him, and choosing by its place made houses,
    // stones and people change with every turn of the view. Only a camera that has left the player (a story) counts for itself.
    { const away = Math.hypot(camera.position.x - player.x, camera.position.z - player.z) > 16, q = away ? camera.position : player; (window.__lodAt ||= new THREE.Vector3()).set(q.x, away ? q.y : q.y + 1.6, q.z); }
    if (window.__frameFX) for (const f of window.__frameFX)"""),
("    sunLight.position.set(player.x + sx * 90, player.y + sy * 90, player.z + sz * 90);\n    sunLight.target.position.set(player.x, player.y, player.z);\n","""    { // the shadow map moves in whole texels, or the edges of shadows crawl while the player walks
      const c = sunLight.shadow.camera, step = (c.right - c.left) / sunLight.shadow.mapSize.x, o = shBase; if (Math.hypot(player.x - o.x, player.z - o.z) > 60) o.set(Math.round(player.x), Math.round(player.y), Math.round(player.z));
      _sz.set(sx, sy, sz).normalize(); _sx.set(0, 1, 0).cross(_sz).normalize(); _sy.copy(_sz).cross(_sx); _sv.set(player.x, player.y, player.z).sub(o);
      const a = _sv.dot(_sx), b = _sv.dot(_sy); _sv.add(o).addScaledVector(_sx, Math.round(a / step) * step - a).addScaledVector(_sy, Math.round(b / step) * step - b);
      sunLight.target.position.copy(_sv); sunLight.position.set(_sv.x + sx * 90, _sv.y + sy * 90, _sv.z + sz * 90); }
"""),
("(lite ? 0.6 : 0.3);","0.6;"),
("    if (probe && cityMeshes.size && outX + outZ < 200 && probeFrame++ % 15 === 4) {","    // a new look round only after a walk of some metres (or now and then): it draws the city once more, and that was felt as a stutter\n    if (probe && cityMeshes.size && outX + outZ < 200 && probeFrame++ % 15 === 4 && ((probe.side ?? 5) < 5 || Math.hypot(player.x - probe.x, player.z - probe.z) > 12 || t - probe.t > 60 || !(probe.t <= t))) {"),
("      if (!f) { C.position.set(player.x, player.y + 1.7, player.z);","      if (!f) { probe.x = player.x; probe.z = player.z; probe.t = t; C.position.set(player.x, player.y + 1.7, player.z);"),
("    let mIdx = 0, fIdx = 0, prIdx = 0, sIdx = 0; usedMale.fill(false);\n",""),
("      if (far && n._r2 > rigR2 && n.kind","      const p2 = (n.x - player.x) ** 2 + (n.z - player.z) ** 2, distant = far && p2 > rigR2 * (n._full ? 1.25 : 1); n._full = !distant;\n      if (distant && n.kind"),
("        const r = npcPoolSoldier[sIdx++]; if (!r) continue;\n","        const r = rigFor(n, npcPoolSoldier); if (!r) continue;\n"),
("    for (let i = 0; i < npcPoolMale.length; i++) if (!usedMale[i]) npcPoolMale[i].root.visible = false;\n    for (let i = fIdx; i < npcPoolFemale.length; i++) npcPoolFemale[i].root.visible = false;\n    for (let i = prIdx; i < npcPoolPriest.length; i++) npcPoolPriest[i].root.visible = false;\n    for (let i = sIdx; i < npcPoolSoldier.length; i++) npcPoolSoldier[i].root.visible = false;\n","    for (const r of rigs) if (r !== heroRig && r.used !== frameNo) r.root.visible = false;\n"),
("        post.render({ fog,","        post.render(lastPost = { fog,"),
("    if (post && post.enabled) {\n      try {","    shaderGate.step();\n    if (post && post.enabled) {\n      try {"),
("  function renderFrame(cam, parts, actorsBuf, t, frameState) {","  const shBase = new THREE.Vector3(1e9, 0, 0), _sx = new THREE.Vector3(), _sy = new THREE.Vector3(), _sz = new THREE.Vector3(), _sv = new THREE.Vector3(); let lastPost = null;\n  function renderFrame(cam, parts, actorsBuf, t, frameState) {"),
])
p=os.path.join(R,'engine/frame.js'); s=open(p,encoding='utf8').read()
a=s.index("      if (isPriest && prIdx < npcPoolPriest.length)"); b=s.index("      if (!rig) { if (far) far.list.push(n); continue; }")
s=s[:a]+"""      if (isPriest) rig = rigFor(n, npcPoolPriest);
      else if (isFemale) rig = rigFor(n, npcPoolFemale);
      else { // groups that wear a mantle take a rig that has one
        const wantMantle = G === 'pharisee' || G === 'essene' || G === 'greek' || G === 'nabatean' || ((!G || G === 'villager') && app % 3 === 0); // the same men as in throng.js
        rig = rigFor(n, npcPoolMale, (r) => !!r.mantleMesh === wantMantle);
      }
"""+s[b:]
open(p,'w',encoding='utf8').write(s)
ed('engine/people-pools.js',[("  const usedMale = new Array(npcPoolMale.length).fill(false);\n","""  // A person keeps the same figure for as long as they are in sight. Handing the figures out anew in every frame, by order, made
  // people swap bodies, poses and clothes whenever the view turned. Someone new takes the figure that has been idle longest.
  function rigFor(n, pool, fits) {
    let r = n._rig; if (r && r.who === n && r.used !== frameNo && pool.includes(r) && r.used >= frameNo - 2) { r.used = frameNo; return r; }
    r = null; for (const q of pool) if (q.used !== frameNo && !(q.used === frameNo - 1 && q.who !== n && q.who._vis === frameNo) && (!r || (fits ? fits(q) - fits(r) : 0) > 0 || (!fits || fits(q) === fits(r)) && (q.used || 0) < (r.used || 0))) r = q;
    if (r) { r.who = n; n._rig = r; r.used = frameNo; } return r;
  }
""")])
ed('people/draw.js',[("  n._r2=r2;visibleCrowd.push(n)","  n._r2=r2;n._p2=(n.x-p.x)**2+(n.z-p.z)**2;visibleCrowd.push(n)"),("||a._r2-b._r2);","||a._p2-b._p2);"),
("if(gait&&gait.put(b,t)){halter(b,t);continue}","if(gait&&gait.on){if(gait.put(b,t))halter(b,t);continue}")])
ed('animals/gait.js',[("function put(p, t) { if (!G.on","function put(p, t) { if (!G.on"),
("G.start = () => {","""// The pack animals within R metres of a place, made ready before anyone sees them. The old way of drawing one costs 10 ms and 5 MB in
// every frame, and it used to begin when the camera first turned to the animal. ms = time to spend now; true while some are missing.
G.near = (x, z, R, ms = 0) => { if (!G.on || typeof beasts === 'undefined') return false; const t = performance.now(), L = new Set(); for (const b of beasts) if (b.beast !== 'camel' && Math.hypot(b.x - x, b.z - z) < R) L.add(want(b));
  const left = () => [...L].some((K) => !K.ready); while (left() && performance.now() - t < ms) bakeOne(); return left(); };
(window.__areaBusy ||= []).push((x, z) => window.__threeEng && window.THREE && framesShown > 3 && G.near(x, z, 90, window.__arriving ? 150 : 0) && 'animals');
G.start = () => {"""),
("for (let i = 0; i < G.rate; i++) bakeOne(); }; // one pose per frame","if (framesShown % 60 === 0) G.near(p.x, p.z, 200); if (G.rate > 1 || framesShown % 3 === 0) for (let i = 0; i < G.rate; i++) bakeOne(); }; // one pose in three frames, long before the animal is reached"),
])
# ---------- places
ed('engine/sites/baked.js',[("{ stream(s, camera.position); tiles(","{ stream(s, window.__lodAt || camera.position); tiles("),
("!stream(s, eng().camera.position)","!stream(s, window.__lodAt || eng().camera.position)")])
ed('engine/sites/stone-town-page.js',[("stream(camera.position.z - Z0, X0 - camera.position.x);","{ const q = window.__lodAt || camera.position; stream(q.z - Z0, X0 - q.x); }")])
ed('engine/sites/town-kit.js',[("cx = e[12], cy = e[13], cz = e[14],","cx = e[12], cz = e[14], me = window.__lodAt || cam.position,"),
("D = Math.hypot(dx, dz), r0 = Math.max(0, Math.hypot(Math.max(0, D - q.R), Math.max(0, Math.abs(cy - q.y - 2) - 4)))","D = Math.hypot(dx, dz), r0 = Math.max(0, Math.hypot(Math.max(0, Math.hypot(q.X - me.x, q.Z - me.z) - q.R), Math.max(0, Math.abs(me.y - q.y - 2) - 4)))"),
("m = mesh(P, key, h.geo, L.length)","m = mesh(P, key, h.geo, P.most.get(key) || L.length)"),
("Math.max(4, Math.ceil(n * 1.5))","Math.max(4, n)"),
("      P.list = list.filter((q) => q.m);","      P.list = list.filter((q) => q.m); P.most = new Map([['box', P.list.length]]); for (const q of P.list) for (let l = 0; l < 3; l++) { const k = q.k + l + q.turn; P.most.set(k, (P.most.get(k) || 0) + 1); } // room for all of a kind from the start: a list that outgrew its mesh was made anew in mid-turn\n     "),
])
ed('city/avenue.js',[("stream(camera.position.x, camera.position.z);\n    { const s = light.sun","stream((window.__lodAt || camera.position).x, (window.__lodAt || camera.position).z);\n    { const s = light.sun"),
("cast = h < (phone ? 9 : 22); if (see || cast) put(q, r < L0 ? 0 : r < L1 ? 1 : 2, see, cast); };","cast = h < (phone ? 9 : 22); q.lod = h < L0 * (q.lod === 0 ? 1.2 : 1) ? 0 : h < L1 * (q.lod < 2 ? 1.12 : 1) ? 1 : 2; if (see || cast) put(q, q.lod, see, cast); }; // by the distance from the player, with a margin"),
])
# ---------- heavy passes do not fall on one frame
ed('engine/post.js',[("      if (!(moved || turned || farFrame++ % (portable ? 45 : 24) === 0)) return;","      // it draws the whole place once more, so only when something changed, or rarely; and not in the frame that also redraws the near shadow\n      if (!(moved || turned || ++farFrame >= (window.__arriving ? 24 : 300))) return; if (renderer.shadowMap.needsUpdate && farWait++ < 5 && farX < 1e8) return; farWait = farFrame = 0;"),
("    let farFrame = 0, farX","    let farFrame = 0, farWait = 0, farX"),
("      renderer.setRenderTarget(farRT); renderer.clear(); renderer.render(scene, farCam);\n","      const su = renderer.shadowMap.needsUpdate; renderer.shadowMap.needsUpdate = false; renderer.setRenderTarget(farRT); renderer.clear(); renderer.render(scene, farCam); renderer.shadowMap.needsUpdate = su;\n"),
("      enabled: true, main,\n","      enabled: true, main, again() { farX = topX = 1e9; }, // the next frame draws every pass\n"),
])
# ---------- shaders
open(os.path.join(R,'engine/shader-gate.js'),'w',encoding='utf8').write("""  // No shader is built in the middle of a frame while the player looks. A thing that needs a new one stays out of the picture for the few
  // moments until the graphics chip has it ready; without this the whole game stands still for as long as the building takes.
  const shaderGate = (() => {
    const known = new WeakMap(), sigs = new Set(), wait = new Map(), stats = { late: [], drawn: 0 }, draw = renderer.renderBufferDirect, canAsk = !!renderer.getContext().getExtension('KHR_parallel_shader_compile');
    const sig = (o, m, g) => { const a = g.attributes; let s = m.uuid + m.side + (o.isInstancedMesh ? 'i' : '') + (o.isSkinnedMesh ? 's' : '') + (o.instanceColor ? 'c' : '') + (o.receiveShadow ? 'r' : '') + (o.isPoints ? 'p' : ''); if (a.tangent) s += 't'; if (a.color) s += 'v' + a.color.itemSize; if (a.uv1) s += '1'; if (a.normal) s += 'n'; if (g.morphAttributes.position) s += 'm'; return s; };
    const open = () => !window.__arriving && document.getElementById('load')?.hidden;
    renderer.renderBufferDirect = function (cam, sc, g, m, o, grp) {
      let k = known.get(o); if (k && k.has(m)) return draw.apply(this, arguments);
      if (!canAsk || sc && sc !== scene || !open()) { if (!sc || sc === scene) { sigs.add(sig(o, m, g)); if (!k) known.set(o, k = new WeakSet()); k.add(m); } return draw.apply(this, arguments); }
      const s = sig(o, m, g); if (sigs.has(s)) { if (!k) known.set(o, k = new WeakSet()); k.add(m); return draw.apply(this, arguments); }
      if (!wait.has(s)) wait.set(s, { o, m, t: 0 });
    };
    function step() { // between frames: ask for what is missing, and let in what is ready
      if (!wait.size) return; const now = performance.now(), made = renderer.info.programs; let asked = 0;
      for (const [s, w] of wait) {
        if (!w.t) { if (asked || performance.now() - now > 4) continue; w.t = now; const had = made.length; const { o, m } = w, c = o.children, om = o.material, old = renderer.getRenderTarget(); o.children = []; o.material = m;
          try { renderer.setRenderTarget(post && post.enabled ? post.main : null); renderer.compile(o, camera, scene); } catch (e) { console.warn('shader', e); } finally { o.children = c; o.material = om; renderer.setRenderTarget(old); }
          if (made.length === had) { sigs.add(s); wait.delete(s); continue; } // the same shader is already there, only this thing is new
          asked++; stats.late.push((o.name || o.parent && o.parent.name || o.type) + ' ' + m.type); if (stats.late.length > 40) stats.late.shift(); continue; }
        const p = renderer.properties.get(w.m).currentProgram; if (!p || p.isReady() || now - w.t > 30000) { sigs.add(s); wait.delete(s); } }
    }
    return { sig, step, stats, wait };
  })(); window.__shaderGate = shaderGate;
""")
p=os.path.join(R,'engine/main.js'); s=open(p,encoding='utf8').read()
r1("  if (post) scene.fog = null;","//@include engine/shader-gate.js\n  if (post) scene.fog = null;")
a=s.index("      const list = [], seen = new Set(), wait"); b=s.index("      const all = new Set();",a)
s=s[:a]+"""      const list = [], seen = new Set(), wait = () => new Promise((r) => setTimeout(r, 0));
      for (let i = 0; i < 60 && !scene.environment; i++) await new Promise((r) => setTimeout(r, 50));
      scene.traverse((o) => { if (!o.material || !(o.isMesh || o.isPoints || o.isLine || o.isSprite)) return; const k = [].concat(o.material).map((m) => shaderGate.sig(o, m, o.geometry)).join() + !!o.castShadow + (o.customDepthMaterial ? o.customDepthMaterial.uuid : ''); if (!seen.has(k)) { seen.add(k); list.push(o); } });
"""+s[b:]
r1("""await new Promise((r) => setTimeout(r, 60)); }
    },""","""await new Promise((r) => setTimeout(r, 60)); }
      drawOnce(list); await this.settled(30000);
    },
    // Resolves when the graphics chip has really finished all it was given. Script runs ahead of it: a curtain that opens on the script's word opens on a frozen picture.
    async settled(limit = 15000) {
      const gl = renderer.getContext(), s = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0), t = performance.now(); gl.flush(); if (!s) return 0;
      while (performance.now() - t < limit && gl.clientWaitSync(s, 0, 0) === gl.TIMEOUT_EXPIRED) await new Promise((r) => setTimeout(r, 12)); gl.deleteSync(s); return performance.now() - t;
    },""")
r1("  return {\n    gl: renderer.getContext(),","""  // One picture, behind the curtain, with one of every kind of thing in the place, also what now stands out of sight: each shader is used
  // once in the view and in both shadows. The chip finishes a shader only when something is drawn with it.
  function drawOnce(list) {
    if (!post || !post.enabled || !lastPost) return; const pick = new Set(list), was = []; for (const o of list) for (let q = o.parent; q; q = q.parent) pick.add(q);
    scene.traverse((o) => { if (o.isLight || o === scene) return; const thing = o.isMesh || o.isPoints || o.isLine || o.isSprite; was.push([o, o.visible, o.frustumCulled]); o.visible = thing ? pick.has(o) : true; if (thing) o.frustumCulled = false; });
    try { post.again(); renderer.shadowMap.needsUpdate = true; post.render(lastPost); } catch (e) { console.warn('draw once', e); }
    for (const [o, v, f] of was) { o.visible = v; o.frustumCulled = f; } post.again(); renderer.shadowMap.needsUpdate = true;
  }

  return {
    gl: renderer.getContext(),""")
open(p,'w',encoding='utf8').write(s)
# ---------- arrival: wait for the chip, and tell apart the time the page was not looked at
ed('game/arrival.js',[("yaw = y + i * Math.PI / 3; await frames(2); }","yaw = y + i * Math.PI / 3; await frames(2); if (window.__threeEng) await window.__threeEng.settled(); }"),
("rec.ms = Math.round(performance.now() - rec.t);","rec.ms = Math.round(performance.now() - rec.t); if (window.__away) { const h = window.__away() - rec.away; if (h > 500) rec.parts['page in the background'] = h; }"),
("parts: {}, t: performance.now() };","parts: {}, t: performance.now(), away: window.__away ? window.__away() : 0 };"),
])
# ---------- the report
ed('ui/access.js',[
("const pace = [], stops = [];","// time in another tab is not a pause of the game\nlet awayMs = 0, awayAt = document.hidden ? performance.now() : 0; window.__away = () => awayMs + (awayAt ? performance.now() - awayAt : 0);\ndocument.addEventListener('visibilitychange', () => { const t = performance.now(); if (document.hidden) awayAt ||= t; else { if (awayAt) awayMs += t - awayAt; awayAt = 0; tl = t; t5 = 0; } });\n// how even the frames are: an average of 60 hides one long frame in every twenty\nconst even = { n: 0, long: 0, turn: 0, turnLong: 0, yaw: 0, usual: 16.7 };\nconst pace = [], stops = [];"),
("gap = t - tl; tl = t;","gap = t - tl; tl = t; { const turning = Math.abs(yaw - even.yaw) > 0.002; even.yaw = yaw; if (gap < 500 && !document.hidden && !window.__arriving && document.getElementById('load')?.hidden) { even.usual += (Math.min(gap, 50) - even.usual) * 0.01; const l = gap > even.usual * 1.6; even.n++; even.long += l; if (turning) { even.turn++; even.turnLong += l; } } }"),
("'\\npauses: ' + pauses() +","'\\nuneven frames: ' + (100 * even.long / Math.max(1, even.n)).toFixed(1) + '% of all, ' + (100 * even.turnLong / Math.max(1, even.turn)).toFixed(1) + '% while the view turns' + (window.__shaderGate ? '; shaders made in play: ' + (window.__shaderGate.stats.late.length ? window.__shaderGate.stats.late.length + ' (' + window.__shaderGate.stats.late.slice(-6).join(', ') + ')' : 'none') : '') + '; graphics ' + chip() + '\\npauses: ' + pauses() +"),
("let mine = false;","let chipName = ''; const chip = () => { if (!chipName) try { const g = window.__threeEng.renderer.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); chipName = String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER)); } catch { return '?'; } return chipName; };\nlet mine = false;"),
])
print('ok')
# from the Gamla thread: behind the curtain no frame is drawn between the shaders (step 20.1 s -> 0.8 s in software drawing)
ed('engine/frame.js',[("  function renderFrame(cam, parts, actorsBuf, t, frameState) {\n","  function renderFrame(cam, parts, actorsBuf, t, frameState) { if (window.__making) return; // behind the curtain the shaders are made first, no frame is drawn between them\n")])
ed('game/arrival.js',[("if (window.__threeEng) await Promise.race([window.__threeEng.warm((k) => show(0.75 + 0.15 * k)), sleep(20000)]);","if (window.__threeEng) { window.__making = true; try { await Promise.race([window.__threeEng.warm((k) => show(0.75 + 0.15 * k)), sleep(45000)]); } finally { window.__making = false; } }")])
