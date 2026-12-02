// meta/shots.js — composed screenshot scenes: hand-placed fights for start/play/boss/end captures
import { ENEMY_TYPES } from '../data/enemies.js';
import { defaultSave } from './save.js';
import { spawnFoe } from '../sim/foes.js';
function kind(id) { const f = (ENEMY_TYPES || []).find(e => e && e.id === id); return f || (ENEMY_TYPES || [])[0] || { id, name: id, hp: 10, r: 16, color: '#ff2a6d', behavior: id }; }
// Place foes through the real spawner so they carry every field the sim
// updates (velocity, state, timers); then trim hp to the composed fraction.
function foe(G, id, x, y, hpFrac) { const f = spawnFoe(G, id, x, y); if (f && hpFrac !== undefined) f.hp = Math.max(1, Math.round(f.maxHp * hpFrac)); return f; }
function bullet(x, y, vx, vy, enemy) { return { x, y, vx, vy, r: 4, enemy: !!enemy, dmg: enemy ? 8 : 1, pierce: 0, color: enemy ? '#ff2a6d' : '#aefcff' }; }
function base(G) { G.foes = []; G.bullets = []; G.ebullets = []; G.parts = G.parts || []; G.pickups = []; G.floaters = G.floaters || []; G.boss = null; if (G.player) { G.player.alive = true; G.player.invulnT = 0; G.player.power = null; G.player.powerT = 0; } }
export function applyShot(G, name) {
  if (!G) return false;
  try {
    if (name === 'start') {
      base(G); G.mode = 'title'; G.demo = true; G.wave = 2; G.waveState = 'active';
      if (G.player) { G.player.x = 470; G.player.y = 470; G.player.vx = 60; G.player.vy = -30; G.player.aimX = 760; G.player.aimY = 320; }
      foe(G, 'dart', 780, 300); foe(G, 'mite', 860, 380, 0.7); foe(G, 'weaver', 700, 210); foe(G, 'mite', 920, 280, 0.5);
      G.bullets.push(bullet(520, 445, 300, -90, false), bullet(545, 435, 300, -80, false));
      G.pickups.push({ kind: 'overdrive', x: 600, y: 300, t: 1.2 });
      return true;
    }
    if (name === 'play') {
      base(G); G.mode = 'play'; G.demo = false; G.wave = 5; G.waveState = 'active'; G.waveT = 8; G.score = 12450; G.combo = 23; G.comboT = 2.1; G.bestCombo = 31; G.lives = 2; G.shards = 148;
      if (G.player) { G.player.x = 430; G.player.y = 480; G.player.vx = 90; G.player.vy = -40; G.player.hp = 72; G.player.maxHp = 100; G.player.weapon = 2; G.player.power = 'overdrive'; G.player.powerT = 6.5; G.player.aimX = 760; G.player.aimY = 330; }
      const spots = [['dart', 790, 310, 1], ['dart', 850, 390, 0.6], ['mite', 700, 230, 0.8], ['mite', 930, 300, 1], ['weaver', 640, 170, 0.75], ['strafer', 1010, 470, 0.9], ['sniper', 1080, 190, 1], ['splitter', 880, 560, 0.65], ['orbiter', 300, 220, 1], ['kamikaze', 980, 620, 0.85]];
      for (const [id, x, y, f] of spots) foe(G, id, x, y, f);
      G.bullets.push(bullet(490, 455, 320, -100, false), bullet(520, 445, 320, -90, false), bullet(550, 438, 320, -85, false), bullet(610, 400, 300, -60, false));
      G.ebullets.push(bullet(1010, 230, -180, 60, true), bullet(760, 350, -140, 110, true), bullet(900, 520, -120, -40, true));
      G.pickups.push({ kind: 'aegis', x: 590, y: 590, t: 2.4 });
      if (G.stats) { G.stats.kills = 87; G.stats.shots = 640; G.stats.hits = 402; }
      return true;
    }
    if (name === 'boss') {
      base(G); G.mode = 'play'; G.demo = false; G.wave = 8; G.waveState = 'active'; G.waveT = 14; G.score = 28750; G.combo = 17; G.comboT = 2.6; G.bestCombo = 34; G.lives = 2; G.shards = 262;
      if (G.player) { G.player.x = 380; G.player.y = 540; G.player.vx = 70; G.player.vy = -20; G.player.hp = 64; G.player.maxHp = 100; G.player.power = 'aegis'; G.player.powerT = 5; G.player.aimX = 820; G.player.aimY = 300; }
      const boss = foe(G, 'warden', 840, 300, 0.55);
      foe(G, 'orbiter', 700, 180); foe(G, 'orbiter', 980, 430, 0.8); foe(G, 'dart', 1020, 200, 0.9); foe(G, 'mite', 640, 430, 0.7);
      G.boss = boss;
      G.bullets.push(bullet(450, 515, 330, -110, false), bullet(485, 505, 330, -100, false), bullet(700, 360, 260, -40, false));
      G.ebullets.push(bullet(760, 330, -200, 90, true), bullet(730, 290, -210, 30, true), bullet(700, 380, -190, 130, true), bullet(950, 460, -150, 80, true));
      // the Warden's signature radial ring, caught mid-burst around it
      for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + 0.26; G.ebullets.push(bullet(840 + Math.cos(a) * 95, 300 + Math.sin(a) * 95, Math.cos(a) * 120, Math.sin(a) * 120, true)); }
      G.pickups.push({ kind: 'repair', x: 520, y: 260, t: 0.8 });
      if (G.stats) { G.stats.kills = 164; G.stats.shots = 1210; G.stats.hits = 760; }
      return true;
    }
    if (name === 'end') {
      base(G); G.mode = 'over'; G.demo = false; G.won = false; G.wave = 9; G.score = 34120; G.combo = 0; G.comboT = 0; G.bestCombo = 38; G.lives = 0; G.shards = 96;
      if (G.player) { G.player.hp = 0; G.player.alive = false; }
      G.stats = { kills: 203, shots: 1580, hits: 948, taken: 14, deathsBy: { sniper: 2, dart: 1 }, wavesCleared: 8, shardsEarned: 96 };
      const demo = defaultSave(); demo.shards = 412; demo.best = { score: 38900, wave: 11 };
      demo.totals = { runs: 5, kills: 812 }; demo.ship = 0;
      demo.ledger = [
        { score: 18200, wave: 6, kills: 121, ship: 0, won: false, date: '2026-11-28' },
        { score: 22450, wave: 7, kills: 148, ship: 0, won: false, date: '2026-11-29' },
        { score: 27100, wave: 8, kills: 176, ship: 0, won: false, date: '2026-11-30' },
        { score: 38900, wave: 11, kills: 260, ship: 0, won: false, date: '2026-12-01' },
        { score: 34120, wave: 9, kills: 203, ship: 0, won: false, date: '2026-12-02' },
      ];
      G.save = demo;
      return true;
    }
    return false;
  } catch (e) { return false; }
}
export default applyShot;
