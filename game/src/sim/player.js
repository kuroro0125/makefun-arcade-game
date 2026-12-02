// player.js — player movement, mouse aim, weapon firing, power/invulnerability timers.
import { NUM } from '../data/numbers.js';
import { clamp } from '../engine/collide.js';
import { audio } from '../engine/audio.js';
import { spawnTrail } from '../engine/particles.js';
import { weaponDef, shipDef } from './state.js';
import { spawnBullet } from './bullets.js';

export function hasPower(G, id) {
  return G.player.power === id && G.player.powerT > 0;
}

export function updatePlayer(G, dt, inp) {
  const p = G.player;
  if (!p.alive) return;
  const ship = shipDef(G);
  const keys = inp.keys;
  let mx = 0, my = 0;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) mx -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) mx += 1;
  if (keys.has('KeyW') || keys.has('ArrowUp')) my -= 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) my += 1;
  const l = Math.hypot(mx, my);
  if (l > 0) { mx /= l; my /= l; }
  // Dash: Shift bursts along the move direction (or facing), brief and
  // cooldown-gated; numbers live in NUM (dashSpeed / dashTime / dashCooldown).
  if (p.dashT === undefined) { p.dashT = 0; p.dashCd = 0; }
  if (p.dashCd > 0) p.dashCd -= dt;
  if (p.dashT > 0) p.dashT -= dt;
  const dashHeld = keys.has('ShiftLeft') || keys.has('ShiftRight');
  if (dashHeld && p.dashCd <= 0 && p.dashT <= 0) {
    p.dashT = NUM.dashTime || 0.16;
    p.dashCd = NUM.dashCooldown || 1.6;
    if (l > 0) { p.dashX = mx; p.dashY = my; }
    else { p.dashX = Math.cos(p.aim || 0); p.dashY = Math.sin(p.aim || 0); }
  }
  let speed = NUM.playerSpeed * (ship.speedMul || 1) * (G.mods ? G.mods.speedMul : 1);
  if (p.dashT > 0) {
    speed = NUM.dashSpeed || 720;
    p.vx = (p.dashX || 0) * speed;
    p.vy = (p.dashY || 0) * speed;
    spawnTrail(G, p.x, p.y, ship.color || '#19e3ff', -p.vx * 0.1, -p.vy * 0.1);
  } else {
    p.vx = mx * speed;
    p.vy = my * speed;
  }
  p.x = clamp(p.x + p.vx * dt, p.r, NUM.W - p.r);
  p.y = clamp(p.y + p.vy * dt, p.r, NUM.H - p.r);

  // Aim: mouse if a pointer is present, else movement/facing direction.
  if (inp.mouse && typeof inp.mouse.x === 'number') {
    p.aim = Math.atan2(inp.mouse.y - p.y, inp.mouse.x - p.x);
  } else if (l > 0) {
    p.aim = Math.atan2(my, mx);
  }

  if (l > 0 && Math.random() < 0.6) {
    spawnTrail(G, p.x - mx * p.r, p.y - my * p.r, ship.color || '#19e3ff', -p.vx * 0.25, -p.vy * 0.25);
  }

  // Timers.
  if (p.invulnT > 0) p.invulnT -= dt;
  if (p.powerT > 0) {
    p.powerT -= dt;
    if (p.powerT <= 0) { p.power = null; p.powerT = 0; }
  }

  // Firing.
  p.fireT -= dt;
  const firing = (inp.mouse && inp.mouse.down) || keys.has('Space');
  if (firing && p.fireT <= 0) {
    const w = weaponDef(G);
    let interval = (w.interval || NUM.fireInterval) * (G.mods ? G.mods.fireMul : 1);
    if (hasPower(G, 'overdrive')) interval *= 0.55;
    p.fireT = Math.max(0.03, interval);
    const count = Math.max(1, (w.projectiles || 1) + (hasPower(G, 'triad') ? 2 : 0));
    const spread = count > 1 ? (w.spread || 0.16) * (count - 1) : 0;
    const dmg = (w.dmg || 1) * (ship.dmgMul || 1);
    for (let i = 0; i < count; i++) {
      const off = count > 1 ? -spread / 2 + (spread * i) / (count - 1) : 0;
      spawnBullet(G, p.x + Math.cos(p.aim) * (p.r + 4), p.y + Math.sin(p.aim) * (p.r + 4),
        p.aim + off, dmg, false, { speed: w.speed || NUM.bulletSpeed, pierce: w.pierce || 0 });
      G.stats.shots += 1;
    }
    audio.shoot();
  }
}
