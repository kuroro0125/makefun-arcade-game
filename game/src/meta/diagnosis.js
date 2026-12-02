// meta/diagnosis.js — pure run analysis: turns G.stats into human-readable verdict lines
import { ENEMY_TYPES } from '../data/enemies.js';
function foeName(id) {
  try { const f = (ENEMY_TYPES || []).find(e => e && (e.id === id || e.behavior === id)); if (f) return f.name || String(id).toUpperCase(); } catch (e) {}
  return String(id || 'UNKNOWN').toUpperCase();
}
const ADVICE = {
  sniper: 'Keep moving perpendicular to sniper lines.',
  dart: 'Strafe early — darts commit to a line, so sidestep it.',
  mite: 'Use wide sweeps; mites punish tunnel vision.',
  weaver: 'Lead weavers — they weave, so aim where they will be.',
  strafer: 'Match strafer rhythm, then cut across their lane.',
  splitter: 'Finish splitters at range so fragments spawn far away.',
  orbiter: 'Break orbiters\' ring by dashing through the gap.',
  kamikaze: 'Pop kamikazes early — never let them close the distance.',
  bulwark: 'Focus bulwarks down one at a time; do not split fire.',
  strafe: 'Keep moving perpendicular to enemy lines.',
};
export function diagnoseRun(G) {
  const lines = [];
  if (!G) return ['No run data recorded.'];
  const stats = G.stats || {};
  const deathsBy = stats.deathsBy || {};
  if (G.won) {
    lines.push('Grid cleared — flawless sector sweep. The arena bows to you.');
  }
  // primary threat
  let topId = null, topN = 0, totalDeaths = 0;
  for (const k of Object.keys(deathsBy)) { const n = deathsBy[k] || 0; totalDeaths += n; if (n > topN) { topN = n; topId = k; } }
  if (!G.won && topId && topN > 0) {
    lines.push(`Primary threat: ${foeName(topId)} fire accounted for ${topN} of ${Math.max(totalDeaths, topN)} losses.`);
  } else if (!G.won) {
    if ((G.lives !== undefined && G.lives <= 0) || (G.player && G.player.alive === false)) lines.push('Primary threat: sustained arena pressure wore the hull down.');
    else lines.push('Run ended under heavy arena pressure.');
  }
  // accuracy
  const shots = stats.shots || 0, hits = stats.hits || 0;
  if (shots > 0) {
    const acc = Math.round((hits / shots) * 100);
    if (acc >= 65) lines.push(`Accuracy ${acc}% — surgical. Every burst counted.`);
    else if (acc >= 40) lines.push(`Accuracy ${acc}% — solid. Tighten bursts at long range.`);
    else lines.push(`Accuracy ${acc}% — spray-heavy. Shorter bursts will raise your score.`);
  } else lines.push('Accuracy — no shots recorded.');
  // combo
  const bc = G.bestCombo || stats.bestCombo || 0;
  if (bc >= 30) lines.push(`Best combo x${bc} — relentless chaining, elite pace.`);
  else if (bc >= 15) lines.push(`Best combo x${bc} — good flow. Chain kills faster to push higher.`);
  else lines.push(`Best combo x${bc || 0} — combo dropped often. Stay aggressive between kills.`);
  // advice tied to cause
  if (G.won) lines.push('Advice: push Endless mode and bank shards for hull upgrades.');
  else if (topId && ADVICE[topId]) lines.push(ADVICE[topId]);
  else if (topId && ADVICE[String(topId).toLowerCase()]) lines.push(ADVICE[String(topId).toLowerCase()]);
  else lines.push('Advice: grab power-ups early and keep the combo timer alive.');
  // wave context
  if (stats.wavesCleared) lines.push(`Cleared ${stats.wavesCleared} wave${stats.wavesCleared === 1 ? '' : 's'} — next run, pace your power-ups for the boss.`);
  return lines;
}
export default diagnoseRun;
