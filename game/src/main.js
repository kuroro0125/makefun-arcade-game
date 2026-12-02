// main.js — boot, mode routing, the fixed-step simulation glue, shot/selftest hooks.
import { NUM } from './data/numbers.js';
import { UPGRADES } from './data/upgrades.js';
import { SHIPS } from './data/ships.js';
import { createGame, resetRun, computeMods, asArray } from './sim/state.js';
import { updatePlayer } from './sim/player.js';
import { updateFoes } from './sim/foes.js';
import { updateBullets } from './sim/bullets.js';
import { updateSpawner, startWave } from './sim/spawner.js';
import { updatePickups } from './sim/pickups.js';
import { input, attachInput, clearPressed } from './engine/input.js';
import { startLoop } from './engine/loop.js';
import { audio } from './engine/audio.js';
import { shake } from './engine/shake.js';
import { updateParticles, drawParticles, drawFloaters, spawnBurst } from './engine/particles.js';
import { loadSave, storeSave } from './meta/save.js';
import { demoAI } from './meta/demo.js';
import { applyShot } from './meta/shots.js';
import { runSelftest } from './meta/selftest.js';
import { renderFrame } from './render/world.js';
import { drawHUD } from './ui/hud.js';
import { drawTitle } from './ui/title.js';
import { drawGameOver } from './ui/gameover.js';
import { drawHangar } from './ui/hangar.js';
import { drawRecords } from './ui/records.js';
import { drawBanners } from './ui/banners.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
attachInput(canvas);

const save = loadSave();
const G = createGame(save);
window.__PG__ = G;

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const selftestMode = params.get('selftest') === '1';
const frozen = shotName !== null || selftestMode;
let selftestResult = null;

const demoInput = { keys: new Set(), mouse: { x: NUM.W / 2, y: NUM.H / 3, down: false }, pressed: new Set() };

// ---------- run / mode control ----------

function startRun(endless) {
  resetRun(G, endless);
  G.mode = 'play';
  shake.reset();
  startWave(G, 1);
  audio.ensure();
  audio.startMusic();
}

function toTitle() {
  G.mode = 'title';
  resetRun(G, false);
  G.mode = 'title';
  G.demo = true;
  G.player.invulnT = 9999;
  startWave(G, 1);
  audio.stopMusic();
}

function currencyField() {
  for (const k of ['shards', 'bank', 'credits']) {
    if (typeof G.save[k] === 'number') return k;
  }
  return null;
}

function buyUpgrade(idx) {
  const list = asArray(UPGRADES);
  const def = list[idx];
  if (!def) return;
  if (!G.save.upgrades) G.save.upgrades = {};
  const level = G.save.upgrades[def.id] || 0;
  if (typeof def.max === 'number' && level >= def.max) return;
  const cost = Array.isArray(def.costs) ? def.costs[level] : def.costs;
  const field = currencyField();
  if (typeof cost === 'number' && cost > 0) {
    if (!field || G.save[field] < cost) { audio.uiMove(); return; }
    G.save[field] -= cost;
  }
  G.save.upgrades[def.id] = level + 1;
  G.mods = computeMods(G.save);
  G.player.maxHp = G.mods.maxHp;
  G.player.hp = Math.min(G.player.hp, G.player.maxHp);
  G.player.armor = G.mods.armor;
  try { storeSave(G.save); } catch (err) { /* best-effort */ }
  audio.pickup();
}

function cycleShip() {
  const list = asArray(SHIPS);
  if (!list.length) return;
  const reached = (G.save && G.save.best && G.save.best.wave) || 0;
  const unlocked = list.map((s, i) => ({ s, i })).filter(({ s }) => !s.unlockWave || s.unlockWave <= Math.max(1, reached));
  const pool = unlocked.length ? unlocked : list.map((s, i) => ({ s, i }));
  const cur = pool.findIndex(({ i }) => i === G.player.ship);
  const next = pool[(cur + 1) % pool.length];
  G.player.ship = next.i;
  G.save.ship = next.i;
  if (typeof next.s.r === 'number') G.player.r = next.s.r;
  try { storeSave(G.save); } catch (err) { /* best-effort */ }
  audio.uiMove();
}

function handleKeys() {
  const pressed = input.pressed;
  if (!pressed.size) return;
  const has = (c) => pressed.has(c);
  if (G.mode === 'title') {
    if (has('Enter') || has('MouseDown')) startRun(false);
    else if (has('KeyE')) startRun(true);
    else if (has('KeyH')) { G.mode = 'hangar'; audio.uiMove(); }
    else if (has('KeyR')) { G.mode = 'records'; audio.uiMove(); }
  } else if (G.mode === 'play') {
    if (has('Escape') || has('KeyP')) { G.paused = !G.paused; audio.uiMove(); }
  } else if (G.mode === 'over') {
    if (has('Enter')) startRun(G.endless);
    else if (has('Escape') || has('KeyT')) toTitle();
  } else if (G.mode === 'hangar') {
    if (has('Escape') || has('Enter')) { if (has('Escape')) toTitle(); }
    else if (has('KeyC') || has('KeyQ') || has('KeyE')) cycleShip();
    else {
      for (let i = 0; i < 9; i++) {
        if (has(`Digit${i + 1}`) || has(`Numpad${i + 1}`)) { buyUpgrade(i); break; }
      }
    }
  } else if (G.mode === 'records') {
    if (has('Escape') || has('Enter') || has('KeyT')) toTitle();
  }
  clearPressed();
}

// ---------- simulation ----------

function simulate(dt, inp) {
  G.t += dt;
  if (G.comboT > 0) {
    G.comboT -= dt;
    if (G.comboT <= 0) G.combo = 0;
  }
  updateSpawner(G, dt);
  updatePlayer(G, dt, inp);
  updateFoes(G, dt);
  updateBullets(G, dt);
  updatePickups(G, dt);
  updateParticles(G, dt);
  shake.update(dt);
}

function step(dt) {
  if (frozen) {
    // Shot / selftest scenes stay composed: only gentle ambient motion.
    updateParticles(G, dt * 0.3);
    shake.update(dt * 0.3);
    return;
  }
  handleKeys();
  if (G.mode === 'title') {
    G.demo = true;
    demoAI(G, dt, demoInput);
    simulate(dt, demoInput);
  } else if (G.mode === 'play') {
    if (!G.paused) simulate(dt, input);
  } else if (G.mode === 'over') {
    updateParticles(G, dt);
    shake.update(dt);
  }
}

function drawSelftestOverlay() {
  if (!selftestResult) return;
  ctx.save();
  ctx.fillStyle = 'rgba(2,2,12,0.82)';
  ctx.fillRect(0, 0, NUM.W, NUM.H);
  ctx.textAlign = 'center';
  ctx.font = 'bold 44px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = selftestResult.pass ? '#7dff8a' : '#ff3b6b';
  ctx.fillText(selftestResult.pass ? 'SELFTEST PASS' : 'SELFTEST FAIL', NUM.W / 2, 150);
  ctx.font = '20px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = '#c8f6ff';
  const checks = selftestResult.checks || {};
  Object.keys(checks).forEach((k, i) => {
    const v = checks[k];
    ctx.fillText(`${k}: ${v === true ? 'ok' : v === false ? 'FAIL' : String(v)}`, NUM.W / 2, 210 + i * 30);
  });
  ctx.restore();
}

function render() {
  if (G.mode === 'hangar') { drawHangar(ctx, G); return; }
  if (G.mode === 'records') { drawRecords(ctx, G); return; }
  renderFrame(ctx, G);
  drawParticles(ctx, G);
  drawFloaters(ctx, G);
  if (G.mode === 'title') drawTitle(ctx, G);
  else if (G.mode === 'over') drawGameOver(ctx, G);
  else if (G.mode === 'play') {
    drawHUD(ctx, G);
    drawBanners(ctx, G);
    if (G.paused) {
      ctx.save();
      ctx.fillStyle = 'rgba(2,2,12,0.55)';
      ctx.fillRect(0, 0, NUM.W, NUM.H);
      ctx.fillStyle = '#c8f6ff';
      ctx.font = 'bold 48px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PAUSED', NUM.W / 2, NUM.H / 2);
      ctx.font = '18px "Segoe UI", system-ui, sans-serif';
      ctx.fillText('Esc / P to resume', NUM.W / 2, NUM.H / 2 + 36);
      ctx.restore();
    }
  }
  if (selftestResult) drawSelftestOverlay();
}

// ---------- audio on first gesture ----------
const onGesture = () => {
  audio.ensure();
  if (G.mode === 'play' && !G.paused) audio.startMusic();
};
window.addEventListener('pointerdown', onGesture);
window.addEventListener('keydown', onGesture);

// ---------- boot paths ----------
if (selftestMode) {
  selftestResult = runSelftest(G);
  window.__SELFTEST__ = selftestResult;
  render();
} else if (shotName !== null) {
  const handled = applyShot(G, shotName || 'title');
  if (!handled && G.mode === 'title') toTitle();
  // Run a few fixed updates so the composed scene is alive. Title gets a
  // long demo run so a real fight is underway; composed play/boss scenes
  // get only a short drift so their hand-placed action survives intact.
  const warmSteps = G.mode === 'title' ? 420 : (G.mode === 'play' ? 40 : 0);
  for (let i = 0; i < warmSteps; i++) {
    if (G.mode === 'title') { demoAI(G, 1 / 60, demoInput); simulate(1 / 60, demoInput); }
    else if (G.mode === 'play') { demoAI(G, 1 / 60, demoInput); simulate(1 / 60, demoInput); }
    else { updateParticles(G, 1 / 60); }
  }
  G.t = 0.1; // land the title's blink cycle on its visible phase for captures
  // Ignite fresh explosions at foe positions so captures show live impacts,
  // not just composed sprites (frozen mode then drifts them gently).
  for (const f of (G.foes || []).slice(0, 2)) {
    spawnBurst(G, f.x, f.y, (f.kind && f.kind.color) || '#ff2a6d', 18, 300);
  }
  render();
  window.__SHOT_READY__ = true;
} else {
  toTitle();
}

startLoop(step, render);
