// ui/minimap.js — radar panel: player centred, foes as dots, boss as big dot
import { NUM } from '../data/numbers.js';
export function drawRadar(ctx, G) {
  if (!ctx || !G) return;
  const W = (NUM && NUM.W) || 1280, H = (NUM && NUM.H) || 800;
  const pw = 150, ph = 96, x = W - pw - 16, y = 86;
  ctx.save();
  ctx.fillStyle = 'rgba(4,8,28,0.78)'; ctx.strokeStyle = 'rgba(0,240,255,0.55)'; ctx.lineWidth = 1.5;
  ctx.fillRect(x, y, pw, ph); ctx.strokeRect(x, y, pw, ph);
  ctx.fillStyle = '#00f0ff'; ctx.font = 'bold 9px monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText('RADAR', x + 6, y + 4);
  const sx = v => x + 6 + (Math.max(0, Math.min(W, v || 0)) / W) * (pw - 12);
  const sy = v => y + 18 + (Math.max(0, Math.min(H, v || 0)) / H) * (ph - 24);
  for (const f of (G.foes || [])) { if (!f) continue; const c = (f.kind && f.kind.color) || f.color || '#ff2a6d'; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(sx(f.x), sy(f.y), (f.boss || G.boss === f) ? 5 : 2.6, 0, Math.PI * 2); ctx.fill(); }
  if (G.boss && !(G.foes || []).includes(G.boss)) { ctx.fillStyle = '#ff0044'; ctx.beginPath(); ctx.arc(sx(G.boss.x), sy(G.boss.y), 5.5, 0, Math.PI * 2); ctx.fill(); }
  if (G.player) { ctx.fillStyle = '#ffffff'; ctx.shadowColor = '#00f0ff'; ctx.shadowBlur = 8; ctx.beginPath(); ctx.arc(sx(G.player.x), sy(G.player.y), 3.4, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0; }
  for (const p of (G.pickups || [])) { ctx.fillStyle = '#ffe66d'; ctx.fillRect(sx(p.x) - 2, sy(p.y) - 2, 4, 4); }
  ctx.restore();
}
export default drawRadar;
