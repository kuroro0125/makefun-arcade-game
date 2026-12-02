// spawner.js — wave lifecycle: intro, drip-fed edge spawns, clear bonuses, victory.
import { NUM } from '../data/numbers.js';
import { WAVES, endlessWave } from '../data/waves.js';
import { rand, rng } from '../engine/rng.js';
import { audio } from '../engine/audio.js';
import { addFloater } from '../engine/particles.js';
import { spawnFoe } from './foes.js';
import { endRun } from './combat.js';
import { WEAPONS } from '../data/weapons.js';

export function waveDef(n) {
  if (n >= 1 && n <= WAVES.length) return WAVES[n - 1];
  // endlessWave returns a bare group list; the spawner consumes def objects.
  return { n, title: `WAVE ${n} — ENDLESS`, groups: endlessWave(n), boss: null };
}

export function startWave(G, n) {
  G.wave = n;
  G.waveState = 'intro';
  G.waveT = 0;
  // Weapon unlocks are real: reaching a weapon's wave equips it.
  if (Array.isArray(WEAPONS) && G.player) {
    let best = 0;
    WEAPONS.forEach((w, i) => { if (w && (w.unlockWave || 0) <= n) best = i; });
    if (best !== (G.player.weapon || 0)) {
      G.player.weapon = best;
      const wd = WEAPONS[best];
      if (wd && n > 1) addFloater(G, G.player.x, G.player.y - 44, `WEAPON ONLINE — ${(wd.name || wd.id || '').toUpperCase()}`, '#8be9ff');
    }
  }
  const def = waveDef(n) || { n, title: `WAVE ${n}`, groups: [], boss: null };
  G.waveTitle = def.title || `WAVE ${n}`;
  G.spawnQueue = [];
  for (const grp of def.groups || []) {
    for (let i = 0; i < (grp.count || 0); i++) {
      G.spawnQueue.push({
        type: grp.type,
        at: (grp.delay || 0) + i * (grp.interval || 1),
      });
    }
  }
  G.spawnQueue.sort((a, b) => a.at - b.at);
  if (def.boss) {
    spawnFoe(G, def.boss, NUM.W / 2, 130);
  }
  audio.waveStart();
}

function edgeSpawnPos(G) {
  const p = G.player;
  // Pick an arena edge point at least 260px away from the player.
  for (let tries = 0; tries < 8; tries++) {
    const edge = rng.randInt(0, 3);
    let x, y;
    if (edge === 0) { x = rand(50, NUM.W - 50); y = 36; }
    else if (edge === 1) { x = rand(50, NUM.W - 50); y = NUM.H - 36; }
    else if (edge === 2) { x = 36; y = rand(50, NUM.H - 50); }
    else { x = NUM.W - 36; y = rand(50, NUM.H - 50); }
    if (Math.hypot(x - p.x, y - p.y) >= 260 || tries === 7) return { x, y };
  }
  return { x: 60, y: 60 };
}

export function updateSpawner(G, dt) {
  G.waveT += dt;
  if (G.waveState === 'intro') {
    if (G.waveT >= NUM.waveIntroTime) {
      G.waveState = 'active';
      G.waveT = 0;
    }
    return;
  }
  if (G.waveState !== 'active') return;

  // Drip-feed the queue.
  while (G.spawnQueue.length && G.spawnQueue[0].at <= G.waveT) {
    const item = G.spawnQueue.shift();
    const pos = edgeSpawnPos(G);
    const foe = spawnFoe(G, item.type, pos.x, pos.y);
    // Endless waves scale foe hulls per NUM.endlessScaleHp.
    if (foe && G.wave > 16 && NUM.endlessScaleHp) {
      const mul = 1 + (G.wave - 16) * NUM.endlessScaleHp;
      foe.maxHp = Math.round(foe.maxHp * mul);
      foe.hp = foe.maxHp;
    }
  }

  if (!G.spawnQueue.length && G.foes.length === 0 && !G.boss) {
    // Wave clear.
    G.waveState = 'clear';
    G.stats.wavesCleared += 1;
    const bonus = 250 + G.wave * 50;
    G.score += bonus;
    const shardBonus = 5 + G.wave;
    G.shards += shardBonus;
    G.stats.shardsEarned += shardBonus;
    addFloater(G, NUM.W / 2, NUM.H / 2 - 40, `WAVE ${G.wave} CLEAR +${bonus}`, '#7dff8a');
    if (G.demo) {
      startWave(G, (G.wave % 3) + 1);
      return;
    }
    if (G.wave >= WAVES.length && !G.endless) {
      G.won = true;
      endRun(G);
      return;
    }
    startWave(G, G.wave + 1);
  }
}
