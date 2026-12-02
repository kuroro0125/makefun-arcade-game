// ui/gameover.js — run-end screen: final score, stats grid, diagnosis, mini ledger
import { NUM } from '../data/numbers.js';
import { diagnoseRun } from '../meta/diagnosis.js';
const W = (NUM && NUM.W) || 1280, H = (NUM && NUM.H) || 800;
export function drawGameOver(ctx, G) {
  if (!ctx || !G) return;
  const stats = G.stats || {};
  const acc = (stats.shots || 0) > 0 ? Math.round(((stats.hits || 0) / stats.shots) * 100) : 0;
  ctx.save(); ctx.fillStyle = 'rgba(2,0,16,0.62)'; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = 'bold 64px monospace';
  if (G.won) { ctx.fillStyle = '#39ff88'; ctx.shadowColor = '#39ff88'; } else { ctx.fillStyle = '#ff3355'; ctx.shadowColor = '#ff3355'; }
  ctx.shadowBlur = 24; ctx.fillText(G.won ? 'GRID CLEARED!' : 'GAME OVER', W / 2, 92); ctx.shadowBlur = 0;
  ctx.fillStyle = '#8be9ff'; ctx.font = 'bold 13px monospace'; ctx.fillText('FINAL SCORE', W / 2, 138);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 56px monospace'; ctx.fillText(String(Math.floor(G.score || 0)), W / 2, 176);
  ctx.font = 'bold 16px monospace'; ctx.fillStyle = '#ffe66d'; ctx.fillText(`WAVE REACHED: ${G.wave || 1}`, W / 2, 218);
  // stats grid 2x2
  const cells = [[`KILLS`, `${stats.kills || 0}`], [`ACCURACY`, `${acc}%`], [`BEST COMBO`, `x${G.bestCombo || 0}`], [`SHARDS EARNED`, `${(stats.shardsEarned !== undefined ? stats.shardsEarned : (G.shards || 0))}`]];
  ctx.font = 'bold 14px monospace';
  cells.forEach((c, i) => { const cx = W / 2 - 210 + (i % 2) * 420, cy = 262 + Math.floor(i / 2) * 52; ctx.fillStyle = 'rgba(0,240,255,0.12)'; ctx.fillRect(cx - 150, cy - 20, 300, 44); ctx.fillStyle = '#8be9ff'; ctx.fillText(c[0], cx - 60, cy); ctx.fillStyle = '#fff'; ctx.fillText(c[1], cx + 70, cy); });
  // diagnosis
  ctx.fillStyle = '#ff9a3c'; ctx.font = 'bold 15px monospace'; ctx.fillText('— RUN ANALYSIS —', W / 2, 386);
  ctx.font = '13px monospace'; ctx.fillStyle = '#e6f4ff';
  let lines = []; try { lines = diagnoseRun(G) || []; } catch (e) {}
  lines.slice(0, 5).forEach((ln, i) => ctx.fillText(String(ln), W / 2, 410 + i * 20));
  // mini ledger
  const ledger = (G.save && G.save.ledger) || [];
  ctx.fillStyle = '#c792ff'; ctx.font = 'bold 12px monospace'; ctx.fillText('RECENT RUNS', W / 2, 528);
  ctx.font = '12px monospace'; ctx.fillStyle = '#cfe9ff';
  if (!ledger.length) ctx.fillText('No previous runs recorded.', W / 2, 550);
  ledger.slice(-5).reverse().forEach((e, i) => ctx.fillText(`${e.date || ''}   SCORE ${e.score || 0}   WAVE ${e.wave || 1}${e.won ? '   ★ CLEARED' : ''}`, W / 2, 550 + i * 18));
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 17px monospace';
  if (Math.floor((G.t || 0) * 2) % 2 === 0) ctx.fillText('ENTER — RETRY  ·  T — TITLE', W / 2, H - 42);
  ctx.restore();
}
export default drawGameOver;
