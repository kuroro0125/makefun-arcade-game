// weapons.js — PULSEGRID weapon definitions: unlockable guns with distinct firing profiles.
export const WEAPONS = [
  { id: 'pulse', name: 'Pulse Blaster', interval: 0.15, dmg: 1, projectiles: 1, spread: 0, speed: 780, unlockWave: 0, desc: 'Standard-issue pulse cannon. Reliable in every fight.' },
  { id: 'twin', name: 'Twin Pulse', interval: 0.15, dmg: 1, projectiles: 2, spread: 0.09, speed: 780, unlockWave: 3, desc: 'Twin barrels fire a paired volley for double coverage.' },
  { id: 'scatter', name: 'Scattergun', interval: 0.34, dmg: 1, projectiles: 5, spread: 0.55, speed: 700, unlockWave: 5, desc: 'Five-way spread that shreds swarms at short range.' },
  { id: 'lance', name: 'Lance', interval: 0.22, dmg: 2, projectiles: 1, spread: 0, speed: 1050, pierce: true, unlockWave: 7, desc: 'High-velocity piercing lance — each shot punches through one extra target.' },
  { id: 'rail', name: 'Rail Repeater', interval: 0.08, dmg: 1, projectiles: 1, spread: 0.03, speed: 920, unlockWave: 10, desc: 'Extreme fire rate. Melts single targets under a stream of rails.' },
  { id: 'nova', name: 'Nova Cannon', interval: 0.55, dmg: 3, projectiles: 1, spread: 0, speed: 640, unlockWave: 13, desc: 'Slow, massive nova shells dealing triple damage per hit.' },
];
