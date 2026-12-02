// meta/demo.js — attract-mode AI: fills an input object so the title screen runs a live sim
export function demoAI(G, dt, inp) {
  if (!inp) return inp;
  inp.up = inp.down = inp.left = inp.right = inp.fire = false;
  if (!G || !G.player) return inp;
  const p = G.player, cx = 640, cy = 400;
  // target: nearest pickup, else orbit centre
  let tx = cx + Math.cos((G.t || 0) * 0.5) * 220, ty = cy + Math.sin((G.t || 0) * 0.7) * 150;
  let bestD = Infinity;
  for (const pk of (G.pickups || [])) { const d = Math.hypot(pk.x - p.x, pk.y - p.y); if (d < bestD) { bestD = d; tx = pk.x; ty = pk.y; } }
  // nearest foe: keep ~260 distance
  let nf = null, nd = Infinity;
  for (const f of (G.foes || [])) { const d = Math.hypot(f.x - p.x, f.y - p.y); if (d < nd) { nd = d; nf = f; } }
  let mx = tx - p.x, my = ty - p.y;
  if (nf) {
    const dx = p.x - nf.x, dy = p.y - nf.y, d = nd || 1;
    if (d < 260) { mx += (dx / d) * (260 - d) * 2.2; my += (dy / d) * (260 - d) * 2.2; }
    else if (bestD === Infinity) { mx += (nf.x - p.x) * 0.25; my += (nf.y - p.y) * 0.25; }
  }
  // dodge dense ebullets crudely: flee centroid of close bullets
  let bx = 0, by = 0, bn = 0;
  for (const b of (G.ebullets || [])) { const d = Math.hypot(b.x - p.x, b.y - p.y); if (d < 130) { bx += p.x - b.x; by += p.y - b.y; bn++; } }
  if (bn) { mx += bx * 1.6; my += by * 1.6; }
  const dead = 14;
  inp.left = mx < -dead; inp.right = mx > dead; inp.up = my < -dead; inp.down = my > dead;
  if (nf) { inp.aimX = nf.x; inp.aimY = nf.y; inp.fire = nd < 560; } else { inp.aimX = p.x + 100; inp.aimY = p.y; inp.fire = false; }
  // Translate into the engine input shape (keys Set + mouse) that
  // sim/player.js reads, so the same demo drives title and selftest alike.
  if (inp.keys && typeof inp.keys.clear === 'function') {
    inp.keys.clear();
    if (inp.left) inp.keys.add('KeyA');
    if (inp.right) inp.keys.add('KeyD');
    if (inp.up) inp.keys.add('KeyW');
    if (inp.down) inp.keys.add('KeyS');
  }
  if (inp.mouse) {
    inp.mouse.x = inp.aimX;
    inp.mouse.y = inp.aimY;
    inp.mouse.down = !!inp.fire;
  }
  return inp;
}
export default demoAI;
