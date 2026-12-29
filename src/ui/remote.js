// The phone as a remote control, the side of the game: a trial. The phone opens the same link with #remote (ui/pad.js) and
// shares its stick and buttons through the page's live room. Only another device of the same person counts. The game reads
// it as one more gamepad (readPad in core/motion.js). Where there is no room (outside claude.ai, signed out) nothing happens.
(async () => {
'use strict';
if (/Mobi|Android|iPhone/.test(navigator.userAgent)) return; // a phone is the remote, not the screen
const room = await window.claude?.use?.('room').catch(() => null); if (!room) return;
let q = null, seen = null, lx = 0, ly = 0;
room.onPeers(({ peers }) => {
  const was = q; q = peers.find((o) => o.isMe && !o.sameTab && o.presence.pad) || null;
  if (!q) { if (was) { room.presence({ game: null, echo: null }); toast('השלט נותק'); } return; }
  const s = q.presence, n = (v) => (Number.isFinite(v) ? v : 0);
  if (was?.peer !== q.peer) toast('הטלפון מחובר כשלט');
  else if (!panel.open && !window.__arriving) { const k = Number($('sensitivity').value) * 0.006; look.touch = true; look.x += (lx - n(s.lx)) * k; look.y += (n(s.ly) - ly) * k; }
  lx = n(s.lx); ly = n(s.ly);
  if (seen !== s.t) room.presence({ game: 1, echo: seen = n(s.t) }); // the phone measures the delay with it
}, () => { q = null; });
const cl = (v) => Math.max(-1, Math.min(1, Number(v) || 0));
window.__remote = () => { // as a gamepad; a phone that fell silent lets go of everything
  if (!q) return null; const s = q.presence, live = Date.now() - q.updatedAt < 900, held = live ? s.b | 0 : 0;
  return { axes: [live ? cl(s.x) : 0, live ? cl(s.y) : 0, 0, 0], buttons: Array.from({ length: 10 }, (_, i) => ({ pressed: !!(held >> i & 1) })) };
};
})();
