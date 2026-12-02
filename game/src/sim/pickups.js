// pickups.js — powerup drops, magnet drift, lifetime, and applying power effects.
import { NUM } from '../data/numbers.js';
import { POWERUPS } from '../data/powerups.js';
import { clamp, circleHit } from '../engine/collide.js';
import { rand, chance, pick } from '../engine/rng.js';
import { audio } from '../engine/audio.js';
import { spawnBurst, addFloater } from '../engine/particles.js';
import { asArray, powerDef } from './state.js';
import { damageFoe } from './foes.js';

const LIFETIME = typeof NUM.pickupLifetime === 'number' ? NUM.pickupLifetime : 12;

export function maybeDrop(G, x, y) {
  const list = asArray(POWERUPS).filter((d) => d && d.id);
  if (!list.length) return null;
  // Repair drops are rarer and only useful when hurt; keep the table simple:
  // roll the global chance, then pick a powerup at random.
  const dropChance = G.mods && typeof G.mods.pickupChance === 'number' ? G.mods.pickupChance : NUM.pickupChance;
  if (!chance(dropChance)) return null;
  const def = pick(list);
  const pk = { kind: def.id, x, y, t: 0 };
  G.pickups.push(pk);
  return pk;
}

export function applyPower(G, kind) {
  const p = G.player;
  const def = powerDef(kind);
  const durMul = G.mods ? G.mods.powerDurMul : 1;
  const dur = def && typeof def.duration === 'number' ? def.duration * durMul : 8 * durMul;
  audio.pickup();
  spawnBurst(G, p.x, p.y, (def && def.color) || '#ffe95e', 18, 260);
  switch (kind) {
    case 'nova': {
      addFloater(G, p.x, p.y - 30, 'NOVA!', '#ff9d5c');
      const foes = [...G.foes];
      for (const foe of foes) damageFoe(G, foe, NUM.novaDamage || 999, 'nova');
      G.ebullets.length = 0;
      break;
    }
    case 'repair': {
      p.hp = Math.min(p.maxHp, p.hp + 40);
      addFloater(G, p.x, p.y - 30, '+40 HULL', '#7dff8a');
      break;
    }
    case 'aegis':
    case 'overdrive':
    case 'triad':
    case 'magnet':
    default: {
      p.power = kind;
      p.powerT = dur;
      addFloater(G, p.x, p.y - 30, (def && def.name) || String(kind).toUpperCase(), (def && def.color) || '#ffe95e');
      break;
    }
  }
}

export function updatePickups(G, dt) {
  const p = G.player;
  const magnetR = (G.mods ? G.mods.magnetR : 90) * (p.power === 'magnet' && p.powerT > 0 ? 2.6 : 1);
  for (let i = G.pickups.length - 1; i >= 0; i--) {
    const pk = G.pickups[i];
    pk.t += dt;
    if (pk.t > LIFETIME) { G.pickups.splice(i, 1); continue; }
    // Idle drift + bob.
    pk.x += Math.sin(pk.t * 2 + pk.y * 0.05) * 6 * dt;
    pk.y += Math.cos(pk.t * 1.7 + pk.x * 0.05) * 6 * dt;
    if (p.alive) {
      const dx = p.x - pk.x, dy = p.y - pk.y;
      const d = Math.hypot(dx, dy);
      if (d < magnetR && d > 1) {
        const pull = 340 * (1 - d / (magnetR * 1.6));
        pk.x += (dx / d) * pull * dt;
        pk.y += (dy / d) * pull * dt;
      }
      if (circleHit(pk.x, pk.y, 14, p.x, p.y, p.r + 4)) {
        G.pickups.splice(i, 1);
        applyPower(G, pk.kind);
        continue;
      }
    }
    pk.x = clamp(pk.x, 16, NUM.W - 16);
    pk.y = clamp(pk.y, 16, NUM.H - 16);
  }
}
