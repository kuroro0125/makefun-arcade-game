// powerups.js — PULSEGRID powerup definitions: timed buffs and instant effects dropped by enemies.
export const POWERUPS = [
  { id: 'aegis', name: 'Aegis Shield', color: '#00e5ff', duration: 8, desc: 'Energy shield that fully blocks the next hit within 8 seconds.' },
  { id: 'overdrive', name: 'Overdrive', color: '#ffea00', duration: 8, desc: 'Fire rate doubled for 8 seconds.' },
  { id: 'triad', name: 'Triad Splitter', color: '#ff2ee6', duration: 10, desc: '+2 projectiles on every shot for 10 seconds.' },
  { id: 'magnet', name: 'Shard Magnet', color: '#2ee6a8', duration: 10, desc: 'Pulls shards and pickups toward you for 10 seconds.' },
  { id: 'nova', name: 'Nova Bomb', color: '#ff5a3a', duration: 0, desc: 'Instant bomb: destroys every enemy on screen.' },
  { id: 'repair', name: 'Repair Kit', color: '#7bf13a', duration: 0, desc: 'Instantly restores 40 hull HP.' },
];
