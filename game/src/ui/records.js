// ui/records.js — pilot records: ledger table, totals, bests
import { NUM } from '../data/numbers.js';
const W = (NUM && NUM.W) || 1280, H = (NUM && NUM.H) || 800;
export function drawRecords(ctx, G) {
  if (!ctx || !G) return;
  const save = G.save || {}, ledger = save.ledger || [], totals = save.totals || {}, best = save.best || {};
  ctx.save(); ctx.fillStyle = 'rgba(2,0,16,0.6)'; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#00f0ff'; ctx.font = 'bold 40px monospace'; ctx.shadowColor = '#00f0ff'; ctx.shadowBlur = 16; ctx.fillText('PILOT RECORDS', W / 2, 58); ctx.shadowBlur = 0;
  // header
  const cols = [W / 2 - 360, W / 2 - 150, W / 2 + 30, W / 2 + 170, W / 2 + 290];
  ctx.font = 'bold 12px monospace'; ctx.fillStyle = '#ffe66d';
  ['DATE', 'SCORE', 'WAVE', 'KILLS', 'RESULT'].forEach((h, i) => ctx.fillText(h, cols[i], 118));
  ctx.strokeStyle = 'rgba(0,240,255,0.4)'; ctx.beginPath(); ctx.moveTo(W / 2 - 440, 134); ctx.lineTo(W / 2 + 440, 134); ctx.stroke();
  ctx.font = '14px monospace';
  const rows = ledger.slice(-8).reverse();
  if (!rows.length) { ctx.fillStyle = '#9fb7d9'; ctx.fillText('No runs recorded yet — fly your first run!', W / 2, 180); }
  rows.forEach((e, i) => { const y = 162 + i * 34; ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.04)' : 'transparent'; ctx.fillRect(W / 2 - 440, y - 15, 880, 30); ctx.fillStyle = '#e6f4ff'; ctx.fillText(String(e.date || '—'), cols[0], y); ctx.fillText(String(e.score || 0), cols[1], y); ctx.fillText(String(e.wave || 1), cols[2], y); ctx.fillText(String(e.kills || 0), cols[3], y); ctx.fillStyle = e.won ? '#39ff88' : '#ff6677'; ctx.fillText(e.won ? 'CLEARED' : 'DOWN', cols[4], y); });
  const ty = 162 + Math.max(rows.length, 1) * 34 + 28;
  ctx.fillStyle = '#c792ff'; ctx.font = 'bold 16px monospace';
  ctx.fillText(`TOTAL RUNS ${totals.runs || ledger.length}  ·  TOTAL KILLS ${totals.kills || 0}  ·  BEST SCORE ${best.score || 0}  ·  BEST WAVE ${best.wave || 0}`, W / 2, ty);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 15px monospace'; ctx.fillText('T — TITLE', W / 2, H - 34);
  ctx.restore();
}
export default drawRecords;
