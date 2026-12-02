// state.js — builds the game state G from the save, applying ship + upgrade modifiers.
import { NUM } from '../data/numbers.js';
import { WEAPONS } from '../data/weapons.js';
import { SHIPS } from '../data/ships.js';
import { POWERUPS } from '../data/powerups.js';
import { UPGRADES } from '../data/upgrades.js';
import { ENEMY_TYPES } from '../data/enemies.js';

export function asArray(coll) {
  if (!coll) return [];
  return Array.isArray(coll) ? coll : Object.values(coll);
}

export function byId(coll, id) {
  if (!coll) return null;
  if (Array.isArray(coll)) return coll.find((e) => e && e.id === id) || null;
  if (coll[id]) return coll[id];
  return Object.values(coll).find((e) => e && e.id === id) || null;
}

export function weaponDef(G) {
  const list = asArray(WEAPONS);
  return list[G.player.weapon] || list[0] || { id: 'pulse', interval: NUM.fireInterval, dmg: 1, projectiles: 1, spread: 0, speed: NUM.bulletSpeed };
}

export function shipDef(G) {
  const list = asArray(SHIPS);
  return list[G.player.ship] || list[0] || { id: 'dart', color: '#19e3ff', speedMul: 1, dmgMul: 1, r: NUM.playerR };
}

export function powerDef(id) {
  return byId(POWERUPS, id);
}

export function enemyDef(id) {
  return byId(ENEMY_TYPES, id);
}

export function upgradeLevel(save, id) {
  const u = (save && save.upgrades) || {};
  const v = u[id];
  return typeof v === 'number' ? v : 0;
}

// Derived modifiers from persistent upgrades. `per` comes from the upgrade
// definition when present, with sensible fallbacks per upgrade id.
export function computeMods(save) {
  const per = (id, fallback) => {
    const d = byId(UPGRADES, id);
    return d && typeof d.per === 'number' ? d.per : fallback;
  };
  const lv = (id) => upgradeLevel(save, id);
  return {
    hullLv: lv('hull'), engineLv: lv('engine'), loaderLv: lv('loader'),
    platingLv: lv('plating'), scoopLv: lv('scoop'), capacitorLv: lv('capacitor'),
    maxHp: NUM.playerHp + lv('hull') * per('hull', 20),
    speedMul: 1 + lv('engine') * per('engine', 0.05),
    // Loader `per` is a signed interval delta (-0.05/level in the data).
    fireMul: Math.min(1.5, Math.max(0.45, 1 + lv('loader') * per('loader', -0.05))),
    // Plating `per` is a damage-reduction fraction (0.08/level).
    armor: lv('plating') * per('plating', 0.08),
    magnetR: 110 + lv('scoop') * 15,
    pickupChance: NUM.pickupChance + lv('scoop') * per('scoop', 0.04),
    powerDurMul: 1 + lv('capacitor') * per('capacitor', 0.15),
  };
}

export function createGame(save) {
  const s = save || {};
  const mods = computeMods(s);
  const shipIdx = typeof s.ship === 'number' ? s.ship : 0;
  const G = {
    mode: 'title',
    demo: true,
    endless: false,
    paused: false,
    t: 0,
    score: 0,
    shards: 0,
    lives: NUM.startLives,
    wave: 0,
    waveState: 'intro',
    waveT: 0,
    combo: 0,
    comboT: 0,
    bestCombo: 0,
    won: false,
    player: {
      x: NUM.W / 2, y: NUM.H / 2, vx: 0, vy: 0,
      r: NUM.playerR, hp: mods.maxHp, maxHp: mods.maxHp,
      weapon: 0, power: null, powerT: 0, invulnT: 0,
      alive: true, ship: shipIdx, armor: mods.armor,
      aim: 0, fireT: 0,
    },
    foes: [],
    bullets: [],
    ebullets: [],
    parts: [],
    pickups: [],
    floaters: [],
    stats: { kills: 0, shots: 0, hits: 0, taken: 0, deathsBy: {}, wavesCleared: 0, shardsEarned: 0 },
    boss: null,
    save: s,
    mods,
    spawnQueue: [],
    banner: null,
  };
  const ship = shipDef(G);
  if (ship && typeof ship.r === 'number') G.player.r = ship.r;
  return G;
}

export function resetRun(G, endless = false) {
  G.mods = computeMods(G.save);
  const mods = G.mods;
  G.endless = !!endless;
  G.demo = false;
  G.paused = false;
  G.t = 0;
  G.score = 0;
  G.shards = 0;
  G.lives = NUM.startLives;
  G.wave = 0;
  G.waveState = 'intro';
  G.waveT = 0;
  G.combo = 0;
  G.comboT = 0;
  G.bestCombo = 0;
  G.won = false;
  G.foes.length = 0;
  G.bullets.length = 0;
  G.ebullets.length = 0;
  G.pickups.length = 0;
  G.floaters.length = 0;
  G.boss = null;
  G.spawnQueue = [];
  G.stats = { kills: 0, shots: 0, hits: 0, taken: 0, deathsBy: {}, wavesCleared: 0, shardsEarned: 0 };
  const p = G.player;
  p.x = NUM.W / 2; p.y = NUM.H / 2; p.vx = 0; p.vy = 0;
  p.maxHp = mods.maxHp;
  p.hp = p.maxHp;
  p.armor = mods.armor;
  p.weapon = 0;
  p.power = null; p.powerT = 0;
  p.invulnT = NUM.invulnTime;
  p.alive = true;
  p.fireT = 0;
  if (typeof G.save.ship === 'number') p.ship = G.save.ship;
  const ship = shipDef(G);
  if (ship && typeof ship.r === 'number') p.r = ship.r;
  return G;
}
