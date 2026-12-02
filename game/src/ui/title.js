// ui/title.js — title screen: glowing logo, menu, controls, live demo behind
import { NUM } from '../data/numbers.js';
import { ENEMY_TYPES } from '../data/enemies.js';
import { WEAPONS } from '../data/weapons.js';
import { POWERUPS } from '../data/powerups.js';
import { SHIPS } from '../data/ships.js';
import { WAVES } from '../data/waves.js';
const W = (NUM && NUM.W) || 1280, H = (NUM && NUM.H) || 800;
const len = a => { try { return Array.isArray(a) ? a.length : 0; } catch (e) { return 0; } };
export function drawTitle(ctx, G) {
  if (!ctx || !G) return;
  const save = G.save || {}, best = save.best || {};
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  // logo
  ctx.font = 'bold 92px monospace';
  ctx.fillStyle = 'rgba(123,47,255,0.55)'; ctx.fillText('PULSEGRID', W / 2 + 4, 128 + 4);
  ctx.shadowColor = '#00f0ff'; ctx.shadowBlur = 30; ctx.fillStyle = '#eafcff'; ctx.fillText('PULSEGRID', W / 2, 128); ctx.shadowBlur = 0;
  ctx.fillStyle = '#ff2a6d'; ctx.font = 'bold 17px monospace'; ctx.fillText('NEON ARENA WAVE SHOOTER', W / 2, 182);
  ctx.fillStyle = '#8be9ff'; ctx.font = 'bold 14px monospace';
  ctx.fillText(`BEST  SCORE ${best.score || 0}  ·  WAVE ${best.wave || 0}`, W / 2, 210);
  // translucent panel behind menu only
  const px = W / 2 - 300, py = 238, pw = 600, ph = 252;
  ctx.fillStyle = 'rgba(3,2,20,0.45)'; ctx.strokeStyle = 'rgba(0,240,255,0.4)'; ctx.lineWidth = 1.5;
  ctx.fillRect(px, py, pw, ph); ctx.strokeRect(px, py, pw, ph);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 21px monospace';
  const blink = Math.floor((G.t || 0) * 2) % 2 === 0;
  if (blink) ctx.fillText('ENTER — START RUN', W / 2, py + 38);
  ctx.font = 'bold 17px monospace'; ctx.fillStyle = '#cfe9ff';
  ctx.fillText('E — ENDLESS', W / 2, py + 76);
  ctx.fillText('H — HANGAR', W / 2, py + 108);
  ctx.fillText('R — RECORDS', W / 2, py + 140);
  ctx.font = '13px monospace'; ctx.fillStyle = '#9fb7d9';
  ctx.fillText('WASD / ARROWS — MOVE    MOUSE — AIM    CLICK / SPACE — FIRE', W / 2, py + 182);
  ctx.fillText('SHIFT — DASH    P — PAUSE    GRAB ◆ POWER-UPS TO SURVIVE', W / 2, py + 206);
  ctx.fillStyle = '#ffe66d'; ctx.font = 'bold 13px monospace';
  const scope = `${len(WAVES) || 16} WAVES · ${len(ENEMY_TYPES) || 11} ENEMY TYPES · ${len(WEAPONS) || 6} WEAPONS · ${len(POWERUPS) || 6} POWER-UPS · ${len(SHIPS) || 3} SHIPS`;
  ctx.fillText(scope, W / 2, py + 232);
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.font = '12px monospace';
  ctx.fillText('DEMO PLAYING — PRESS ENTER TO TAKE CONTROL', W / 2, H - 28);
  ctx.restore();
}
export default drawTitle;
