// ships.js — PULSEGRID ship definitions: selectable frames with different speed, damage and size.
export const SHIPS = [
  { id: 'interceptor', name: 'Interceptor', color: '#00e5ff', speedMul: 1.0, dmgMul: 1.0, r: 14, unlockWave: 0, desc: 'Balanced all-rounder. The grid standard for a reason.' },
  { id: 'bulwark-frame', name: 'Bulwark Frame', color: '#4d7cff', speedMul: 0.82, dmgMul: 1.25, r: 18, unlockWave: 4, desc: 'Slow and tanky: bigger hull, heavier hits, shrugs off pressure.' },
  { id: 'phantom', name: 'Phantom', color: '#c77dff', speedMul: 1.28, dmgMul: 0.9, r: 11, unlockWave: 9, desc: 'Fast and fragile: tiny frame that dances through bullet patterns.' },
];
