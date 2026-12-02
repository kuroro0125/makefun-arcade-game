// particles.js — particle bursts, engine trails and floating score text (spawn, update, draw).
import { rand } from './rng.js';

const MAX_PARTS = 900;

export function spawnBurst(G, x, y, color, n = 14, speed = 260) {
  for (let i = 0; i < n; i++) {
    if (G.parts.length >= MAX_PARTS) break;
    const a = rand(0, Math.PI * 2);
    const sp = rand(speed * 0.25, speed);
    const life = rand(0.25, 0.7);
    G.parts.push({
      x, y,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
      life, max: life,
      color, size: rand(1.5, 3.6),
    });
  }
}

export function spawnTrail(G, x, y, color, vx = 0, vy = 0) {
  if (G.parts.length >= MAX_PARTS) return;
  const life = rand(0.18, 0.34);
  G.parts.push({
    x: x + rand(-3, 3), y: y + rand(-3, 3),
    vx: vx + rand(-24, 24), vy: vy + rand(-24, 24),
    life, max: life,
    color, size: rand(1.2, 2.6),
  });
}

export function spawnRing(G, x, y, color, n = 22, speed = 340) {
  spawnBurst(G, x, y, color, n, speed);
}

export function addFloater(G, x, y, text, color = '#c8f6ff') {
  G.floaters.push({ x, y, text: String(text), color, t: 0 });
  if (G.floaters.length > 40) G.floaters.splice(0, G.floaters.length - 40);
}

export function updateParticles(G, dt) {
  const parts = G.parts;
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    p.life -= dt;
    if (p.life <= 0) { parts.splice(i, 1); continue; }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= (1 - 2.4 * dt);
    p.vy *= (1 - 2.4 * dt);
  }
  const fl = G.floaters;
  for (let i = fl.length - 1; i >= 0; i--) {
    const f = fl[i];
    f.t += dt;
    f.y -= 42 * dt;
    if (f.t > 1.1) fl.splice(i, 1);
  }
}

export function drawParticles(ctx, G) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const p of G.parts) {
    const a = Math.max(0, p.life / p.max);
    ctx.globalAlpha = a;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * (0.4 + 0.6 * a), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawFloaters(ctx, G) {
  ctx.save();
  ctx.font = 'bold 15px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  for (const f of G.floaters) {
    const a = f.t < 0.8 ? 1 : Math.max(0, 1 - (f.t - 0.8) / 0.3);
    ctx.globalAlpha = a;
    ctx.fillStyle = f.color;
    ctx.shadowColor = f.color;
    ctx.shadowBlur = 8;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.restore();
}
