// render/background.js — deep-space gradient, scrolling neon grid floor, starfield, vignette
import { NUM } from '../data/numbers.js';
const W = (NUM && NUM.W) || 1280, H = (NUM && NUM.H) || 800;
// seeded starfield
const STARS = [];
(function () { let s = 1337; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; for (let i = 0; i < 320; i++) STARS.push({ x: rnd() * W, y: rnd() * H, r: rnd() * 1.9 + 0.3, p: rnd() * Math.PI * 2, sp: 2 + rnd() * 10 }); })();
// soft nebula clouds: static radial washes that keep the void from reading empty
const NEBULAE = [
  { x: 0.22, y: 0.30, r: 0.42, c: '88,40,180' },
  { x: 0.82, y: 0.22, r: 0.36, c: '190,30,110' },
  { x: 0.62, y: 0.78, r: 0.46, c: '0,110,160' },
  { x: 0.12, y: 0.82, r: 0.30, c: '60,30,150' },
];
export function drawBackground(ctx, G) {
  if (!ctx) return;
  const t = (G && G.t) || 0, combo = (G && G.combo) || 0;
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#05021a'); grad.addColorStop(0.55, '#0a0630'); grad.addColorStop(1, '#12042e');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
  // nebula washes
  for (const n of NEBULAE) {
    const ng = ctx.createRadialGradient(n.x * W, n.y * H, 0, n.x * W, n.y * H, n.r * W);
    ng.addColorStop(0, `rgba(${n.c},0.20)`); ng.addColorStop(1, `rgba(${n.c},0)`);
    ctx.fillStyle = ng; ctx.fillRect(0, 0, W, H);
  }
  // stars
  for (const st of STARS) { const a = 0.55 + 0.4 * Math.sin(t * 1.5 + st.p); ctx.globalAlpha = Math.max(0.15, a); ctx.fillStyle = '#cfe9ff'; ctx.beginPath(); ctx.arc(st.x, (st.y + t * st.sp * 0.15) % H, st.r, 0, Math.PI * 2); ctx.fill(); }
  ctx.globalAlpha = 1;
  // perspective grid floor (lower half) + flat grid hint upper
  const horizon = H * 0.52, pulse = 1 + Math.min(combo, 40) * 0.012;
  ctx.save(); ctx.strokeStyle = `rgba(0,240,255,${0.17 * pulse})`; ctx.lineWidth = 1;
  for (let i = 0; i <= 24; i++) { const x = (i / 24) * W; ctx.beginPath(); ctx.moveTo(W / 2 + (x - W / 2) * 0.25, horizon); ctx.lineTo(x, H); ctx.stroke(); }
  const scroll = (t * 28) % 40;
  for (let row = 0; row < 9; row++) { const p = row / 9, y = horizon + p * p * (H - horizon) + scroll * p * p; if (y > H) continue; ctx.globalAlpha = 0.25 * p + 0.05; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.restore(); ctx.globalAlpha = 1;
  // subtle full-arena grid
  ctx.strokeStyle = 'rgba(120,60,255,0.05)'; ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 80) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, horizon); ctx.stroke(); }
  for (let y = 0; y <= horizon; y += 80) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  // vignette
  const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.85);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.48)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
}
export default drawBackground;
