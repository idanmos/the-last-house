  // No shader is built in the middle of a frame while the player looks. A thing that needs a new one stays out of the picture for the few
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
