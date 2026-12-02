// render/sprites.js — neon ship, geometric foes per type, bullets and pickups
import { SHIPS } from '../data/ships.js';
import { POWERUPS } from '../data/powerups.js';
function shipColor(G) {
  try { const idx = (G && G.player && G.player.ship) || 0; const s = (SHIPS || [])[idx]; if (s && s.color) return s.color; } catch (e) {}
  return '#00f0ff';
}
function poly(ctx, n, r, rot) { ctx.beginPath(); for (let i = 0; i < n; i++) { const a = rot + (i / n) * Math.PI * 2; const x = Math.cos(a) * r, y = Math.sin(a) * r; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.closePath(); }
export function drawPlayer(ctx, G) {
  if (!ctx || !G || !G.player) return;
  const p = G.player; if (p.alive === false) return;
  const x = p.x || 0, y = p.y || 0, col = shipColor(G);
  const ang = (p.aim !== undefined && p.aim !== null && typeof p.aim === 'number') ? p.aim : Math.atan2((p.vy || 0), (p.vx || 1)) || 0;
  const face = (p.aimX !== undefined && p.aimY !== undefined) ? Math.atan2(p.aimY - y, p.aimX - x) : ang;
  ctx.save(); ctx.translate(x, y);
  // aim indicator
  ctx.save(); ctx.rotate(face); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.moveTo(22, 0); ctx.lineTo(38, 0); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
  // invuln blink ring
  if ((p.invulnT || 0) > 0 && Math.floor(((G.t || 0) * 12)) % 2 === 0) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, (p.r || 14) + 8, 0, Math.PI * 2); ctx.stroke(); }
  // aegis bubble
  if (p.power === 'aegis') { ctx.fillStyle = 'rgba(80,200,255,0.14)'; ctx.strokeStyle = 'rgba(80,220,255,0.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, (p.r || 14) + 16 + Math.sin((G.t || 0) * 6) * 2, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
  ctx.rotate(face);
  // engine flame flicker
  const flick = 8 + Math.random() * 8 + Math.min(10, Math.hypot(p.vx || 0, p.vy || 0) * 0.03);
  ctx.fillStyle = '#ff9a3c'; ctx.beginPath(); ctx.moveTo(-12, 5); ctx.lineTo(-12 - flick, 0); ctx.lineTo(-12, -5); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffe66d'; ctx.beginPath(); ctx.moveTo(-12, 3); ctx.lineTo(-12 - flick * 0.55, 0); ctx.lineTo(-12, -3); ctx.closePath(); ctx.fill();
  // sleek arrow ship
  ctx.shadowColor = col; ctx.shadowBlur = 16; ctx.fillStyle = col; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(-8, 11); ctx.lineTo(-13, 5); ctx.lineTo(-13, -5); ctx.lineTo(-8, -11); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.shadowBlur = 0; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(4, 0, 3.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
export function drawFoe(ctx, foe) {
  if (!ctx || !foe) return;
  const kind = foe.kind || {}; const id = kind.id || foe.id || kind.behavior || 'dart';
  const behavior = kind.behavior || id;
  const r = foe.r || kind.r || 16, x = foe.x || 0, y = foe.y || 0, t = foe.t || 0;
  const col = foe.flash > 0 ? '#ffffff' : (kind.color || foe.color || '#ff2a6d');
  ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.7);
  ctx.shadowColor = col; ctx.shadowBlur = 12; ctx.fillStyle = col; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.2;
  const key = String(id).toLowerCase(), beh = String(behavior).toLowerCase();
  if (key.includes('dart') || beh.includes('dart')) { ctx.beginPath(); ctx.moveTo(r, 0); ctx.lineTo(-r, r * 0.7); ctx.lineTo(-r * 0.4, 0); ctx.lineTo(-r, -r * 0.7); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  else if (key.includes('mite')) { poly(ctx, 4, r, Math.PI / 4); ctx.fill(); ctx.stroke(); }
  else if (key.includes('weaver')) { ctx.beginPath(); ctx.moveTo(r, 0); ctx.lineTo(0, r * 0.8); ctx.lineTo(-r, 0); ctx.lineTo(0, -r * 0.8); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  else if (key.includes('strafer')) { ctx.fillRect(-r * 0.8, -r * 0.8, r * 1.6, r * 1.6); ctx.strokeRect(-r * 0.8, -r * 0.8, r * 1.6, r * 1.6); }
  else if (key.includes('sniper')) { poly(ctx, 6, r, 0); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2); ctx.fill(); }
  else if (key.includes('splitter')) { poly(ctx, 5, r, -Math.PI / 2); ctx.fill(); ctx.stroke(); }
  else if (key.includes('orbiter')) { ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, r * 0.45, 0, Math.PI * 2); ctx.fill(); }
  else if (key.includes('kamikaze')) { for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.7, Math.sin(a) * r * 0.7); ctx.lineTo(Math.cos(a) * r * 1.25, Math.sin(a) * r * 1.25); ctx.stroke(); } ctx.beginPath(); ctx.arc(0, 0, r * 0.75, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
  else if (key.includes('bulwark')) { poly(ctx, 8, r, Math.PI / 8); ctx.fill(); ctx.stroke(); poly(ctx, 8, r * 0.55, 0); ctx.stroke(); }
  else if (key.includes('boss') || key.includes('warden') || key.includes('dread') || foe.boss || (kind && kind.boss)) {
    poly(ctx, 8, r, Math.PI / 8); ctx.fill(); ctx.stroke(); ctx.rotate(-t * 1.2); poly(ctx, 6, r * 0.65, 0); ctx.stroke(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, r * 0.16, 0, Math.PI * 2); ctx.fill();
  } else { poly(ctx, 6, r, 0); ctx.fill(); ctx.stroke(); }
  ctx.shadowBlur = 0; ctx.restore();
  // hp arc when damaged
  const maxHp = foe.maxHp || kind.hp || 0;
  if (maxHp > 0 && foe.hp !== undefined && foe.hp < maxHp) {
    ctx.save(); ctx.strokeStyle = '#ff3355'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r + 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0, foe.hp / maxHp)); ctx.stroke(); ctx.restore();
  }
}
export function drawBullet(ctx, b) {
  if (!ctx || !b) return; const x = b.x || 0, y = b.y || 0, col = b.color || (b.enemy ? '#ff2a6d' : '#aefcff');
  ctx.save(); ctx.shadowColor = col; ctx.shadowBlur = 10; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, b.r || 4, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 1.6, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}
export function drawPickup(ctx, p) {
  if (!ctx || !p) return; const x = p.x || 0, y = p.y || 0, t = p.t || 0;
  let col = '#ffe66d', letter = '?', kind = p.kind;
  try { const def = (POWERUPS || []).find(u => u && (u.id === kind || u.kind === kind || u === kind)); if (def) { col = def.color || col; letter = (def.name || def.id || '?').charAt(0).toUpperCase(); } else if (typeof kind === 'string') letter = kind.charAt(0).toUpperCase(); else if (kind && typeof kind === 'object') { col = kind.color || col; letter = (kind.name || kind.id || '?').charAt(0).toUpperCase(); } } catch (e) {}
  const pulse = 1 + Math.sin(t * 6) * 0.15;
  ctx.save(); ctx.translate(x, y); ctx.scale(pulse, pulse); ctx.strokeStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 14; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0; ctx.fillStyle = col; ctx.font = 'bold 13px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(letter, 0, 1); ctx.restore();
}
export default { drawPlayer, drawFoe, drawBullet, drawPickup };
