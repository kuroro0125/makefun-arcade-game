// meta/save.js — persistent save: load/store/record runs in localStorage ('pulsegrid-save-v1')
const KEY = 'pulsegrid-save-v1';
export function defaultSave() {
  return { shards: 0, upgrades: {}, ship: 0, best: { score: 0, wave: 0 }, ledger: [], totals: { runs: 0, kills: 0 } };
}
export function loadSave() {
  try {
    const raw = (typeof localStorage !== 'undefined') ? localStorage.getItem(KEY) : null;
    if (!raw) return defaultSave();
    const parsed = JSON.parse(raw);
    const d = defaultSave();
    const s = { ...d, ...parsed, best: { ...d.best, ...(parsed.best || {}) }, totals: { ...d.totals, ...(parsed.totals || {}) }, upgrades: { ...(parsed.upgrades || {}) }, ledger: Array.isArray(parsed.ledger) ? parsed.ledger : [] };
    if (typeof s.shards !== 'number') s.shards = 0;
    if (typeof s.ship !== 'number') s.ship = 0;
    return s;
  } catch (e) { return defaultSave(); }
}
export function storeSave(save) {
  try { if (typeof localStorage !== 'undefined' && save) localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {}
  return save;
}
export function recordRun(save, G) {
  if (!save) save = defaultSave();
  if (!G) return save;
  const entry = {
    score: Math.floor(G.score || 0),
    wave: G.wave || 1,
    kills: (G.stats && G.stats.kills) || 0,
    ship: (G.player && typeof G.player.ship !== 'undefined') ? G.player.ship : (save.ship || 0),
    won: !!G.won,
    date: new Date().toISOString().slice(0, 10),
  };
  if (!Array.isArray(save.ledger)) save.ledger = [];
  save.ledger.push(entry);
  while (save.ledger.length > 8) save.ledger.shift();
  if (!save.best) save.best = { score: 0, wave: 0 };
  save.best.score = Math.max(save.best.score || 0, entry.score);
  save.best.wave = Math.max(save.best.wave || 0, entry.wave);
  if (!save.totals) save.totals = { runs: 0, kills: 0 };
  save.totals.runs = (save.totals.runs || 0) + 1;
  save.totals.kills = (save.totals.kills || 0) + entry.kills;
  save.shards = (save.shards || 0) + Math.floor((G.stats && G.stats.shardsEarned) || G.shards || 0);
  storeSave(save);
  return save;
}
export default { loadSave, storeSave, recordRun, defaultSave };
