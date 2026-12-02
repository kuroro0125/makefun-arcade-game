// combat.js — scoring/combo, player damage & death, and ending a run.
import { NUM } from '../data/numbers.js';
import { audio } from '../engine/audio.js';
import { shake } from '../engine/shake.js';
import { spawnBurst, addFloater } from '../engine/particles.js';
import { recordRun, storeSave } from '../meta/save.js';
import { shipDef } from './state.js';

export function comboMult(G) {
  return 1 + Math.min(2, G.combo * 0.05);
}

export function addScore(G, foe) {
  G.combo += 1;
  G.comboT = NUM.comboWindow;
  if (G.combo > G.bestCombo) G.bestCombo = G.combo;
  const base = (foe && foe.kind && foe.kind.score) || 10;
  const gained = Math.round(base * comboMult(G));
  G.score += gained;
  const shards = Math.max(1, Math.round(base / 25));
  G.shards += shards;
  G.stats.shardsEarned += shards;
  return gained;
}

export function addBonus(G, points, x, y, label) {
  G.score += points;
  if (x !== undefined) addFloater(G, x, y, `${label || '+'}${points}`, '#ffe95e');
}

export function playerHit(G, dmg, srcId) {
  const p = G.player;
  if (!p.alive || p.invulnT > 0 || G.mode !== 'play') return false;
  if (p.power === 'aegis' && p.powerT > 0) {
    p.power = null; p.powerT = 0;
    p.invulnT = Math.max(p.invulnT, 0.6);
    spawnBurst(G, p.x, p.y, '#57fff2', 16, 240);
    addFloater(G, p.x, p.y - 24, 'AEGIS BLOCK', '#57fff2');
    audio.pickup();
    return false;
  }
  let amount = dmg;
  if (typeof amount !== 'number') amount = 10;
  const armor = p.armor || 0;
  if (armor > 0 && armor < 1) amount = amount * (1 - armor); // fractional plating
  else if (armor >= 1) amount = amount - armor; // flat plating
  amount = Math.max(1, Math.round(amount));
  p.hp -= amount;
  G.stats.taken += amount;
  shake.add(0.35);
  audio.hurt();
  spawnBurst(G, p.x, p.y, '#ff3b6b', 10, 220);
  if (p.hp <= 0) {
    if (G.demo) { p.hp = p.maxHp; p.invulnT = NUM.invulnTime; return true; }
    killPlayer(G, srcId);
  }
  return true;
}

export function killPlayer(G, srcId) {
  const p = G.player;
  p.alive = false;
  G.combo = 0; G.comboT = 0;
  G.lives -= 1;
  const key = srcId || 'unknown';
  G.stats.deathsBy[key] = (G.stats.deathsBy[key] || 0) + 1;
  const color = (shipDef(G) && shipDef(G).color) || '#19e3ff';
  spawnBurst(G, p.x, p.y, color, 46, 420);
  spawnBurst(G, p.x, p.y, '#ffffff', 18, 300);
  shake.add(0.8);
  audio.boom(true);
  if (G.lives > 0) {
    p.x = NUM.W / 2; p.y = NUM.H / 2;
    p.vx = 0; p.vy = 0;
    p.hp = p.maxHp;
    p.alive = true;
    p.invulnT = NUM.invulnTime * 1.5;
    p.power = null; p.powerT = 0;
    G.ebullets.length = 0;
    addFloater(G, p.x, p.y - 30, 'REDEPLOY', '#19e3ff');
  } else {
    endRun(G);
  }
}

export function endRun(G) {
  if (G.mode === 'over') return;
  G.mode = 'over';
  G.paused = false;
  try {
    recordRun(G.save, G);
    storeSave(G.save);
  } catch (err) { /* save is best-effort */ }
  audio.stopMusic();
  audio.gameOver();
}
