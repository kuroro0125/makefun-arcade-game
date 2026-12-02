// render/world.js — composes one frame: background, pickups, bullets, foes, player, particles
import { NUM } from '../data/numbers.js';
import { drawBackground } from './background.js';
import { drawPlayer, drawFoe, drawBullet, drawPickup } from './sprites.js';
import { drawParticles, drawFloaters } from '../engine/particles.js';
let shakeMod = null;
try { /* static import below is primary; this guard is for shake shape variance */ } catch (e) {}
import * as shakeNs from '../engine/shake.js';
export function renderFrame(ctx, G) {
  if (!ctx || !G) return;
  const W = (NUM && NUM.W) || 1280, H = (NUM && NUM.H) || 800;
  let ox = 0, oy = 0;
  try { const s = shakeNs; const sh = s.shake || s.default || s; if (sh) { if (typeof sh.ox === 'number') ox = sh.ox; if (typeof sh.oy === 'number') oy = sh.oy; if (typeof s.ox === 'number') ox = s.ox; if (typeof s.oy === 'number') oy = s.oy; } } catch (e) {}
  ctx.save(); ctx.translate(ox, oy);
  drawBackground(ctx, G);
  for (const p of (G.pickups || [])) { try { drawPickup(ctx, p); } catch (e) {} }
  for (const b of (G.ebullets || [])) { try { drawBullet(ctx, { ...b, enemy: true, color: b.color || '#ff2a6d' }); } catch (e) {} }
  for (const f of (G.foes || [])) { try { drawFoe(ctx, f); } catch (e) {} }
  if (G.boss) { const present = (G.foes || []).some(f => f === G.boss || f.boss); if (!present) { try { drawFoe(ctx, G.boss); } catch (e) {} } }
  for (const b of (G.bullets || [])) { try { drawBullet(ctx, b); } catch (e) {} }
  if (G.player && G.player.alive !== false) { try { drawPlayer(ctx, G); } catch (e) {} }
  try { drawParticles(ctx, G); } catch (e) {}
  try { drawFloaters(ctx, G); } catch (e) {}
  ctx.restore();
  // low-hp red edge pulse (screen space)
  if (G.player && G.player.maxHp && G.player.hp !== undefined && G.player.hp / G.player.maxHp <= 0.3 && G.player.alive !== false && G.mode === 'play') {
    const a = 0.18 + 0.14 * Math.sin((G.t || 0) * 7);
    ctx.save(); ctx.strokeStyle = `rgba(255,30,60,${Math.max(0.05, a)})`; ctx.lineWidth = 18; ctx.strokeRect(0, 0, W, H); ctx.restore();
  }
}
export default renderFrame;
