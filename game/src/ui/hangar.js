// ui/hangar.js — hangar screen: upgrade shop, ship cards, weapons list + hangarActions mutations
import { NUM } from '../data/numbers.js';
import { UPGRADES } from '../data/upgrades.js';
import { SHIPS } from '../data/ships.js';
import { WEAPONS } from '../data/weapons.js';
import { loadSave, storeSave } from '../meta/save.js';
const W = (NUM && NUM.W) || 1280, H = (NUM && NUM.H) || 800;
function ups() { return Array.isArray(UPGRADES) ? UPGRADES : []; }
function lvl(save, u) { return (save.upgrades && save.upgrades[u.id]) || 0; }
function cost(u, l) { if (!u) return Infinity; if (Array.isArray(u.costs)) return u.costs[l] !== undefined ? u.costs[l] : Infinity; if (typeof u.cost === 'number') return u.cost * (l + 1); return 100 * (l + 1); }
function maxLvl(u) { if (Array.isArray(u.costs)) return u.costs.length; return u.maxLevel || u.max || 5; }
export const hangarActions = {
  _G: null,
  bind(G) { this._G = G; return this; },
  buy(i) {
    const G = this._G; const save = (G && G.save) || loadSave(); const u = ups()[i]; if (!u || !save) return false;
    const l = lvl(save, u); if (l >= maxLvl(u)) return false; const c = cost(u, l);
    if ((save.shards || 0) < c) return false;
    save.shards -= c; if (!save.upgrades) save.upgrades = {}; save.upgrades[u.id] = l + 1; storeSave(save); if (G) G.save = save; return true;
  },
  cycleShip(dir) {
    const G = this._G; const save = (G && G.save) || loadSave(); const list = Array.isArray(SHIPS) ? SHIPS : []; if (!list.length || !save) return false;
    let idx = save.ship || 0;
    for (let step = 0; step < list.length; step++) { idx = (idx + (dir >= 0 ? 1 : -1) + list.length) % list.length; const s = list[idx]; const need = s.unlockWave || 0; if (((save.best && save.best.wave) || 0) >= need) { save.ship = idx; storeSave(save); if (G) { G.save = save; if (G.player) G.player.ship = idx; } return true; } }
    return false;
  },
  selectShip(i) { const G = this._G; const save = (G && G.save) || loadSave(); const s = (SHIPS || [])[i]; if (!s || !save) return false; if (((save.best && save.best.wave) || 0) < (s.unlockWave || 0)) return false; save.ship = i; storeSave(save); if (G) G.save = save; return true; },
};
export function drawHangar(ctx, G) {
  if (!ctx || !G) return;
  hangarActions._G = G;
  const save = G.save || loadSave();
  ctx.save(); ctx.fillStyle = 'rgba(2,0,16,0.55)'; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#00f0ff'; ctx.font = 'bold 40px monospace'; ctx.shadowColor = '#00f0ff'; ctx.shadowBlur = 16; ctx.fillText('HANGAR', W / 2, 52); ctx.shadowBlur = 0;
  ctx.fillStyle = '#c792ff'; ctx.font = 'bold 18px monospace'; ctx.fillText(`◆ SHARDS: ${Math.floor(save.shards || 0)}`, W / 2, 88);
  // upgrades left
  ctx.textAlign = 'left'; ctx.fillStyle = '#ffe66d'; ctx.font = 'bold 14px monospace'; ctx.fillText('UPGRADES  (press 1-6 to buy)', 60, 122);
  ups().slice(0, 6).forEach((u, i) => {
    const y = 152 + i * 52, l = lvl(save, u), mx = maxLvl(u), c = cost(u, l), maxed = l >= mx, afford = !maxed && (save.shards || 0) >= c;
    ctx.fillStyle = afford ? 'rgba(57,255,136,0.13)' : 'rgba(255,255,255,0.06)'; ctx.fillRect(50, y - 20, 620, 44);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 14px monospace'; ctx.fillText(`${i + 1}. ${u.name || u.id}`, 62, y - 4);
    ctx.font = '11px monospace'; ctx.fillStyle = '#9fb7d9'; ctx.fillText(u.desc || u.effect || '', 62, y + 13);
    // pips
    for (let p = 0; p < mx; p++) { ctx.fillStyle = p < l ? '#39ff88' : 'rgba(255,255,255,0.2)'; ctx.fillRect(430 + p * 18, y - 8, 13, 13); }
    ctx.textAlign = 'right'; ctx.fillStyle = maxed ? '#39ff88' : (afford ? '#ffe66d' : '#ff6677'); ctx.font = 'bold 13px monospace'; ctx.fillText(maxed ? 'MAX' : `◆ ${c}`, 660, y); ctx.textAlign = 'left';
  });
  // ships right / below upgrades
  ctx.fillStyle = '#ffe66d'; ctx.font = 'bold 14px monospace'; ctx.fillText('SHIPS  (Q / E to cycle)', 710, 122);
  (Array.isArray(SHIPS) ? SHIPS : []).slice(0, 3).forEach((s, i) => {
    const y = 152 + i * 52, locked = ((save.best && save.best.wave) || 0) < (s.unlockWave || 0), sel = (save.ship || 0) === i;
    ctx.fillStyle = sel ? 'rgba(0,240,255,0.18)' : 'rgba(255,255,255,0.06)'; ctx.fillRect(700, y - 20, 520, 44);
    if (sel) { ctx.strokeStyle = '#00f0ff'; ctx.strokeRect(700, y - 20, 520, 44); }
    ctx.fillStyle = locked ? '#778' : (s.color || '#fff'); ctx.font = 'bold 14px monospace'; ctx.fillText(`${s.name || 'SHIP ' + (i + 1)}${sel ? '  ◀ SELECTED' : ''}${locked ? `  🔒 WAVE ${s.unlockWave}` : ''}`, 712, y - 4);
    ctx.font = '11px monospace'; ctx.fillStyle = '#9fb7d9'; ctx.fillText(s.desc || `SPD ${s.speed || ''}  HP ${s.hp || s.maxHp || ''}`, 712, y + 13);
  });
  // weapons list bottom
  ctx.fillStyle = '#ffe66d'; ctx.font = 'bold 14px monospace'; ctx.fillText('WEAPONS', 60, 486);
  ctx.font = '12px monospace';
  (Array.isArray(WEAPONS) ? WEAPONS : []).forEach((w, i) => { const locked = w.unlockWave && ((save.best && save.best.wave) || 0) < w.unlockWave; ctx.fillStyle = locked ? '#667' : '#cfe9ff'; ctx.fillText(`${locked ? '🔒' : '▸'} ${w.name || w.id}${locked ? ` (Wave ${w.unlockWave})` : ''} — ${w.desc || ''}`, 60 + (i % 2) * 590, 512 + Math.floor(i / 2) * 22); });
  ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = 'bold 15px monospace';
  ctx.fillText('1-6 BUY  ·  Q/E SHIP  ·  H / ESC — BACK', W / 2, H - 30);
  ctx.restore();
}
export default drawHangar;
