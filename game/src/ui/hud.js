// ui/hud.js — in-run HUD: score, lives/HP, wave, combo, weapon/power, shards, boss bar, radar
import { NUM } from '../data/numbers.js';
import { WEAPONS } from '../data/weapons.js';
import { drawRadar } from './minimap.js';
const W = (NUM && NUM.W) || 1280, H = (NUM && NUM.H) || 800;
function bar(ctx, x, y, w, h, frac, col, bg) { ctx.fillStyle = bg || 'rgba(255,255,255,0.14)'; ctx.fillRect(x, y, w, h); ctx.fillStyle = col; ctx.fillRect(x, y, w * Math.max(0, Math.min(1, frac || 0)), h); }
export function drawHUD(ctx, G) {
  if (!ctx || !G || G.mode !== 'play') return;
  const save = G.save || {}, best = (save.best && save.best.score) || 0;
  ctx.save(); ctx.textBaseline = 'top';
  // (b) LIVES + HP top-left
  ctx.textAlign = 'left'; ctx.fillStyle = '#00f0ff'; ctx.font = 'bold 12px monospace'; ctx.fillText('LIVES', 16, 12);
  const lives = Math.max(0, G.lives || 0);
  for (let i = 0; i < lives; i++) { const x = 22 + i * 24, y = 42; ctx.fillStyle = '#00f0ff'; ctx.beginPath(); ctx.moveTo(x + 9, y); ctx.lineTo(x, y + 14); ctx.lineTo(x + 18, y + 14); ctx.closePath(); ctx.fill(); }
  if (G.player) { const f = (G.player.maxHp || 1) ? (G.player.hp || 0) / G.player.maxHp : 0; bar(ctx, 16, 62, 170, 10, f, f > 0.3 ? '#39ff88' : '#ff3355'); ctx.fillStyle = '#fff'; ctx.font = 'bold 10px monospace'; ctx.fillText(`HP ${Math.ceil(G.player.hp || 0)}/${G.player.maxHp || 0}`, 16, 74); }
  // (a) SCORE top-center
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff'; ctx.font = 'bold 34px monospace'; ctx.shadowColor = '#00f0ff'; ctx.shadowBlur = 14;
  ctx.fillText(String(Math.floor(G.score || 0)).padStart(6, '0'), W / 2, 8); ctx.shadowBlur = 0;
  ctx.fillStyle = '#8be9ff'; ctx.font = 'bold 12px monospace'; ctx.fillText(`HI-SCORE ${Math.max(best, Math.floor(G.score || 0))}`, W / 2, 46);
  // (g) BOSS bar
  if (G.boss) { const b = G.boss, f = (b.maxHp || 1) ? (b.hp || 0) / b.maxHp : 0; ctx.fillStyle = '#ff2a6d'; ctx.font = 'bold 11px monospace'; ctx.fillText(((b.kind && b.kind.name) || 'BOSS').toUpperCase(), W / 2, 62); bar(ctx, W / 2 - 220, 78, 440, 12, f, '#ff2a6d'); }
  // (c) WAVE top-right
  ctx.textAlign = 'right'; ctx.fillStyle = '#ffe66d'; ctx.font = 'bold 22px monospace'; ctx.fillText(`WAVE ${String(G.wave || 1).padStart(2, '0')}`, W - 16, 10);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 12px monospace'; ctx.fillText(`FOES ${(G.foes || []).length}`, W - 16, 38);
  try { drawRadar(ctx, G); } catch (e) {}
  // (d) COMBO vertical meter right-center
  const combo = G.combo || 0, comboFrac = Math.max(0, Math.min(1, (G.comboT || 0) / 3));
  const cx = W - 34, cy = H / 2 - 90, ch = 180;
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(cx, cy, 12, ch);
  const lowT = (G.comboT || 0) < 1 && combo > 0;
  ctx.fillStyle = lowT && Math.floor((G.t || 0) * 10) % 2 === 0 ? '#ff3355' : '#ff9a3c'; ctx.fillRect(cx, cy + ch * (1 - comboFrac), 12, ch * comboFrac);
  ctx.textAlign = 'center'; ctx.fillStyle = combo > 0 ? '#ffb347' : 'rgba(255,255,255,0.4)'; ctx.font = 'bold 20px monospace'; ctx.fillText(`x${combo}`, cx + 6, cy + ch + 8);
  ctx.font = 'bold 9px monospace'; ctx.fillText('COMBO', cx + 6, cy - 14);
  // (e) WEAPON + POWER bottom-left
  ctx.textAlign = 'left'; let wname = 'PULSE';
  try { const wid = G.player && G.player.weapon; const wd = Array.isArray(WEAPONS) ? WEAPONS[wid] : null; if (wd) wname = (wd.name || wd.id || '').toUpperCase(); } catch (e) {}
  ctx.fillStyle = '#00f0ff'; ctx.font = 'bold 16px monospace'; ctx.fillText(wname, 16, H - 52);
  const power = G.player && G.player.power;
  ctx.font = 'bold 12px monospace';
  if (power) { ctx.fillStyle = '#ffe66d'; ctx.fillText(`POWER: ${String(power).toUpperCase()}`, 16, H - 30); bar(ctx, 130, H - 28, 120, 8, Math.max(0, Math.min(1, (G.player.powerT || 0) / 10)), '#ffe66d'); }
  else { ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillText('POWER: —', 16, H - 30); }
  // (f) SHARDS bottom-right
  ctx.textAlign = 'right'; ctx.fillStyle = '#c792ff'; ctx.font = 'bold 18px monospace';
  ctx.fillText(`◆ ${Math.floor(G.shards || 0)} SHARDS`, W - 16, H - 34);
  ctx.restore();
}
export default drawHUD;
