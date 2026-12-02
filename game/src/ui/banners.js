// ui/banners.js — wave intro/clear banners, low-HP warning, pause overlay
import { NUM } from '../data/numbers.js';
import { WAVES } from '../data/waves.js';
const W = (NUM && NUM.W) || 1280, H = (NUM && NUM.H) || 800;
export function drawBanners(ctx, G) {
  if (!ctx || !G) return;
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  // wave intro: first ~2.2s of a wave
  if (G.mode === 'play' && (G.waveState === 'intro' || (G.waveT !== undefined && G.waveT < 2.2 && (G.waveT || 0) >= 0 && G.waveState !== 'active'))) {
    const wt = G.waveT || 0; const a = wt < 0.3 ? wt / 0.3 : (wt > 1.7 ? Math.max(0, (2.2 - wt) / 0.5) : 1);
    let title = ''; try { const wv = (WAVES || [])[(G.wave || 1) - 1]; if (wv) title = wv.title || wv.name || ''; } catch (e) {}
    ctx.globalAlpha = Math.max(0, Math.min(1, a));
    ctx.fillStyle = '#00f0ff'; ctx.font = 'bold 54px monospace'; ctx.shadowColor = '#00f0ff'; ctx.shadowBlur = 22;
    ctx.fillText(`WAVE ${G.wave || 1}${title ? ' — ' + title : ''}`, W / 2, H / 2 - 30); ctx.shadowBlur = 0;
    ctx.fillStyle = '#fff'; ctx.font = 'bold 16px monospace'; ctx.fillText('GET READY', W / 2, H / 2 + 22);
    ctx.globalAlpha = 1;
  }
  if (G.mode === 'play' && G.waveState === 'clear') {
    ctx.fillStyle = '#39ff88'; ctx.font = 'bold 48px monospace'; ctx.shadowColor = '#39ff88'; ctx.shadowBlur = 20;
    ctx.fillText('WAVE CLEAR', W / 2, H / 2 - 20); ctx.shadowBlur = 0;
  }
  if (G.mode === 'play' && G.player && G.player.maxHp && (G.player.hp / G.player.maxHp) <= 0.25 && G.player.alive !== false) {
    if (Math.floor((G.t || 0) * 3) % 2 === 0) { ctx.fillStyle = '#ff3355'; ctx.font = 'bold 20px monospace'; ctx.fillText('⚠ HULL CRITICAL ⚠', W / 2, 120); }
  }
  if (G.paused) {
    ctx.fillStyle = 'rgba(2,0,16,0.72)'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 52px monospace'; ctx.shadowColor = '#7b2fff'; ctx.shadowBlur = 20; ctx.fillText('PAUSED', W / 2, H / 2 - 16); ctx.shadowBlur = 0;
    ctx.font = 'bold 15px monospace'; ctx.fillStyle = '#8be9ff'; ctx.fillText('ESC / P — RESUME', W / 2, H / 2 + 30);
  }
  ctx.restore();
}
export default drawBanners;
