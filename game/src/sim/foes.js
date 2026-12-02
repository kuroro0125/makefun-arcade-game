// foes.js — enemy spawning, per-behavior steering/firing, damage and death rewards.
import { NUM } from '../data/numbers.js';
import { clamp, circleHit, angleTo } from '../engine/collide.js';
import { rand, rng } from '../engine/rng.js';
import { audio } from '../engine/audio.js';
import { shake } from '../engine/shake.js';
import { spawnBurst, addFloater } from '../engine/particles.js';
import { enemyDef } from './state.js';
import { addScore } from './combat.js';
import { playerHit } from './combat.js';
import { maybeDrop } from './pickups.js';

// The data names boss behaviors 'bossRadial'/'bossCharge'; treat all as boss.
export function isBossKind(kind) {
  return !!kind && (kind.behavior === 'boss' || kind.behavior === 'bossRadial' || kind.behavior === 'bossCharge');
}

export function spawnFoe(G, typeId, x, y) {
  const kind = enemyDef(typeId);
  if (!kind) return null;
  if (x === undefined || y === undefined) {
    const edge = rng.randInt(0, 3);
    if (edge === 0) { x = rand(40, NUM.W - 40); y = -30; }
    else if (edge === 1) { x = rand(40, NUM.W - 40); y = NUM.H + 30; }
    else if (edge === 2) { x = -30; y = rand(40, NUM.H - 40); }
    else { x = NUM.W + 30; y = rand(40, NUM.H - 40); }
  }
  const foe = {
    kind, x, y, vx: 0, vy: 0,
    hp: kind.hp, maxHp: kind.hp,
    t: 0, fireT: rand(0.4, 1.4), seed: rand(0, Math.PI * 2),
    flash: 0, spawnT: 0, state: 'roam', stateT: rand(1.8, 3), dashX: 0, dashY: 0,
    dead: false,
  };
  G.foes.push(foe);
  if (isBossKind(kind)) { G.boss = foe; audio.bossAlarm(); shake.add(0.4); }
  return foe;
}

function fireBullet(G, foe, ang, speed = 300, dmg = 10) {
  G.ebullets.push({
    x: foe.x + Math.cos(ang) * (foe.kind.r + 4),
    y: foe.y + Math.sin(ang) * (foe.kind.r + 4),
    vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed,
    r: 5, dmg, foe: true, pierce: 0, src: foe.kind.id,
  });
}

function steer(foe, tx, ty, speed, dt, accel = 6) {
  const a = Math.atan2(ty - foe.y, tx - foe.x);
  const dvx = Math.cos(a) * speed, dvy = Math.sin(a) * speed;
  const k = Math.min(1, accel * dt);
  foe.vx += (dvx - foe.vx) * k;
  foe.vy += (dvy - foe.vy) * k;
}

export function updateFoes(G, dt) {
  const p = G.player;
  for (let i = G.foes.length - 1; i >= 0; i--) {
    const foe = G.foes[i];
    if (foe.dead || foe.hp <= 0) { G.foes.splice(i, 1); continue; }
    foe.t += dt;
    foe.spawnT += dt;
    if (foe.flash > 0) foe.flash -= dt;
    const kind = foe.kind;
    const dx = p.x - foe.x, dy = p.y - foe.y;
    const dist = Math.hypot(dx, dy) || 1;
    const toPlayer = Math.atan2(dy, dx);
    const speed = kind.speed || 90;
    // Normalize data behavior names onto the steering cases below.
    let beh = kind.behavior;
    if (beh === 'sniper') beh = 'snipe';
    if (kind.id === 'bulwark') beh = 'tank';
    if (isBossKind(kind)) beh = 'boss';

    switch (beh) {
      case 'sine': {
        steer(foe, p.x, p.y, speed, dt);
        const px = -Math.sin(toPlayer), py = Math.cos(toPlayer);
        const w = Math.sin(foe.t * 3.2 + foe.seed) * 90;
        foe.vx += px * w * dt * 4; foe.vy += py * w * dt * 4;
        break;
      }
      case 'strafe': {
        const want = 300;
        const tx = foe.x + (dist < want - 30 ? -dx / dist * 100 : dist > want + 30 ? dx / dist * 100 : Math.cos(foe.t * 0.9 + foe.seed) * 120);
        const ty = foe.y + (dist < want - 30 ? -dy / dist * 100 : dist > want + 30 ? dy / dist * 100 : Math.sin(foe.t * 0.9 + foe.seed) * 120);
        steer(foe, tx, ty, speed, dt);
        tryFire(G, foe, dt, toPlayer, 300, 10);
        break;
      }
      case 'snipe':
      case 'sniper': {
        const want = 520;
        const tx = foe.x + (dist < want - 40 ? -dx / dist * 120 : dist > want + 40 ? dx / dist * 120 : Math.sin(foe.t * 0.5 + foe.seed) * 60);
        const ty = foe.y + (dist < want - 40 ? -dy / dist * 120 : dist > want + 40 ? dy / dist * 120 : Math.cos(foe.t * 0.5 + foe.seed) * 60);
        steer(foe, tx, ty, speed, dt);
        tryFire(G, foe, dt, toPlayer, 380, 12);
        break;
      }
      case 'orbit': {
        const want = 230;
        const tang = toPlayer + Math.PI / 2;
        const radial = dist > want + 20 ? toPlayer : dist < want - 20 ? toPlayer + Math.PI : tang;
        const move = radial === tang ? tang : radial;
        foe.vx += (Math.cos(move) * speed - foe.vx) * Math.min(1, 5 * dt);
        foe.vy += (Math.sin(move) * speed - foe.vy) * Math.min(1, 5 * dt);
        tryFire(G, foe, dt, toPlayer, 290, 10);
        break;
      }
      case 'kamikaze': {
        const boost = 1 + Math.max(0, (260 - dist) / 260) * 0.9;
        steer(foe, p.x, p.y, speed * boost, dt, 8);
        if (dist < foe.kind.r + p.r + 10 && p.alive) {
          spawnBurst(G, foe.x, foe.y, kind.color, 26, 340);
          shake.add(0.45);
          audio.boom(false);
          if (dist < 92) playerHit(G, 20, kind.id);
          foe.dead = true;
          G.foes.splice(i, 1);
          continue;
        }
        break;
      }
      case 'tank': {
        steer(foe, p.x, p.y, speed, dt, 3);
        foe.fireT -= dt;
        if (foe.fireT <= 0 && kind.fireInterval) {
          foe.fireT = kind.fireInterval;
          for (const off of [-0.16, 0, 0.16]) fireBullet(G, foe, toPlayer + off, 270, 12);
        }
        break;
      }
      case 'boss':
        updateBoss(G, foe, dt, dist, toPlayer);
        break;
      case 'split':
      case 'chase':
      default:
        steer(foe, p.x, p.y, speed, dt);
        break;
    }

    foe.x += foe.vx * dt;
    foe.y += foe.vy * dt;
    foe.x = clamp(foe.x, kind.r * 0.4, NUM.W - kind.r * 0.4);
    foe.y = clamp(foe.y, kind.r * 0.4, NUM.H - kind.r * 0.4);

    // Contact damage (kamikaze handles itself above).
    if (p.alive && kind.behavior !== 'kamikaze' && circleHit(foe.x, foe.y, kind.r * 0.9, p.x, p.y, p.r)) {
      playerHit(G, isBossKind(kind) ? 20 : (kind.dmg || 12), kind.id);
      foe.vx = -foe.vx * 0.4; foe.vy = -foe.vy * 0.4;
    }
  }
  // Gentle separation so swarms don't stack into one sprite.
  const foes = G.foes;
  for (let i = 0; i < foes.length; i++) {
    for (let j = i + 1; j < foes.length; j++) {
      const a = foes[i], b = foes[j];
      const ddx = b.x - a.x, ddy = b.y - a.y;
      const d2 = ddx * ddx + ddy * ddy;
      const min = a.kind.r + b.kind.r;
      if (d2 > 0.01 && d2 < min * min) {
        const d = Math.sqrt(d2);
        const push = ((min - d) / d) * 0.5;
        a.x -= ddx * push * 0.5; a.y -= ddy * push * 0.5;
        b.x += ddx * push * 0.5; b.y += ddy * push * 0.5;
      }
    }
  }
}

function tryFire(G, foe, dt, ang, speed, dmg) {
  foe.fireT -= dt;
  const interval = foe.kind.fireInterval;
  if (!interval || interval <= 0) return;
  if (foe.fireT <= 0) {
    foe.fireT = interval * rand(0.85, 1.15);
    fireBullet(G, foe, ang, speed, dmg);
  }
}

function updateBoss(G, foe, dt, dist, toPlayer) {
  const kind = foe.kind;
  const isDread = String(kind.id).includes('dread') || kind.behavior === 'bossCharge';
  foe.fireT -= dt;
  if (isDread) {
    foe.stateT -= dt;
    if (foe.state === 'roam') {
      steer(foe, G.player.x, G.player.y, kind.speed || 55, dt, 3);
      if (foe.fireT <= 0 && kind.fireInterval) {
        foe.fireT = kind.fireInterval;
        for (let k = -2; k <= 2; k++) fireBullet(G, foe, toPlayer + k * 0.13, 330, 14);
      }
      if (foe.stateT <= 0) { foe.state = 'telegraph'; foe.stateT = 0.7; foe.flash = 0.7; }
    } else if (foe.state === 'telegraph') {
      foe.vx *= (1 - 6 * dt); foe.vy *= (1 - 6 * dt);
      foe.dashX = Math.cos(toPlayer); foe.dashY = Math.sin(toPlayer);
      if (foe.stateT <= 0) { foe.state = 'dash'; foe.stateT = 0.45; audio.boom(false); }
    } else if (foe.state === 'dash') {
      foe.vx = foe.dashX * 640; foe.vy = foe.dashY * 640;
      if (foe.stateT <= 0) { foe.state = 'roam'; foe.stateT = rand(2.2, 3.2); }
    }
  } else {
    // Warden: slow chase, radial bursts, mite spawns.
    steer(foe, G.player.x, G.player.y, kind.speed || 48, dt, 3);
    if (foe.fireT <= 0 && kind.fireInterval) {
      foe.fireT = kind.fireInterval;
      const n = 14;
      const base = rand(0, Math.PI * 2);
      for (let k = 0; k < n; k++) fireBullet(G, foe, base + (k / n) * Math.PI * 2, 240, 12);
      audio.hit();
    }
    if (foe.spawnT >= 4) {
      foe.spawnT = 0;
      if (G.foes.length < 42) {
        spawnFoe(G, 'mite', foe.x + rand(-50, 50), foe.y + rand(-50, 50));
        spawnFoe(G, 'mite', foe.x + rand(-50, 50), foe.y + rand(-50, 50));
      }
    }
  }
}

export function damageFoe(G, foe, dmg, src) {
  if (!foe || foe.dead || foe.hp <= 0) return;
  foe.hp -= dmg;
  foe.flash = 0.08;
  if (foe.hp > 0) return;
  foe.dead = true;
  const idx = G.foes.indexOf(foe);
  if (idx >= 0) G.foes.splice(idx, 1);
  const kind = foe.kind;
  const isBoss = isBossKind(kind);
  G.stats.kills += 1;
  const gained = addScore(G, foe);
  addFloater(G, foe.x, foe.y - kind.r, `+${gained}`, isBoss ? '#ffe95e' : '#9df3ff');
  spawnBurst(G, foe.x, foe.y, kind.color, isBoss ? 70 : 16, isBoss ? 460 : 300);
  if (isBoss) {
    spawnBurst(G, foe.x, foe.y, '#ffffff', 30, 380);
    shake.add(0.9);
    audio.boom(true);
    if (G.boss === foe) G.boss = null;
    G.score += 5000;
    G.shards += 50; G.stats.shardsEarned += 50;
    addFloater(G, foe.x, foe.y - 40, 'BOSS DOWN +5000', '#ffe95e');
    G.ebullets.length = 0;
  } else {
    audio.boom(false);
    if (kind.behavior === 'split' || kind.id === 'splitter') {
      spawnFoe(G, 'mite', foe.x - 14, foe.y);
      spawnFoe(G, 'mite', foe.x + 14, foe.y);
    }
  }
  maybeDrop(G, foe.x, foe.y);
}
