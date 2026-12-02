// bullets.js — bullet spawning, movement, culling and bullet-vs-actor collisions.
import { NUM } from '../data/numbers.js';
import { circleHit } from '../engine/collide.js';
import { audio } from '../engine/audio.js';
import { damageFoe } from './foes.js';
import { playerHit } from './combat.js';

export function spawnBullet(G, x, y, ang, dmg, foe, opts = {}) {
  const speed = opts.speed || NUM.bulletSpeed;
  const b = {
    x, y,
    vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed,
    r: opts.r || NUM.bulletR,
    dmg, foe: !!foe,
    pierce: opts.pierce || 0,
    src: opts.src || null,
    hitSet: opts.pierce ? new Set() : null,
  };
  (foe ? G.ebullets : G.bullets).push(b);
  return b;
}

const MARGIN = 60;

function offArena(b) {
  return b.x < -MARGIN || b.x > NUM.W + MARGIN || b.y < -MARGIN || b.y > NUM.H + MARGIN;
}

export function updateBullets(G, dt) {
  const p = G.player;
  // Player bullets vs foes.
  for (let i = G.bullets.length - 1; i >= 0; i--) {
    const b = G.bullets[i];
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (offArena(b)) { G.bullets.splice(i, 1); continue; }
    let consumed = false;
    for (const foe of G.foes) {
      if (foe.hp <= 0) continue;
      if (b.hitSet && b.hitSet.has(foe)) continue;
      if (circleHit(b.x, b.y, b.r, foe.x, foe.y, foe.kind.r)) {
        if (b.hitSet) b.hitSet.add(foe);
        G.stats.hits += 1;
        audio.hit();
        damageFoe(G, foe, b.dmg, 'player');
        if (b.pierce > 0) { b.pierce -= 1; } else { consumed = true; }
        break;
      }
    }
    if (consumed) G.bullets.splice(i, 1);
  }
  // Enemy bullets vs player.
  for (let i = G.ebullets.length - 1; i >= 0; i--) {
    const b = G.ebullets[i];
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (offArena(b)) { G.ebullets.splice(i, 1); continue; }
    if (p.alive && circleHit(b.x, b.y, b.r, p.x, p.y, p.r)) {
      G.ebullets.splice(i, 1);
      playerHit(G, typeof b.dmg === 'number' ? b.dmg : 10, b.src);
    }
  }
}
