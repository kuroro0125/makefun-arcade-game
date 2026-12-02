// enemies.js — PULSEGRID enemy type definitions: stats, colors and behaviors for all hostiles.
export const ENEMY_TYPES = [
  { id: 'dart', name: 'Dart', hp: 2, speed: 145, r: 14, score: 100, color: '#ff2d78', behavior: 'chase', fireInterval: 0, desc: 'Basic chaser. Dives straight at your ship and never lets up.' },
  { id: 'mite', name: 'Mite', hp: 1, speed: 225, r: 9, score: 60, color: '#ff9f1c', behavior: 'chase', fireInterval: 0, desc: 'Tiny and fast. Fragile alone, lethal in a swarm.' },
  { id: 'weaver', name: 'Weaver', hp: 3, speed: 155, r: 15, score: 150, color: '#2ee6a8', behavior: 'sine', fireInterval: 0, desc: 'Weaves side to side on approach, making clean shots hard.' },
  { id: 'strafer', name: 'Strafer', hp: 4, speed: 130, r: 16, score: 200, color: '#00cfff', behavior: 'strafe', fireInterval: 2.4, desc: 'Slides across the arena and fires while strafing.' },
  { id: 'sniper', name: 'Sniper', hp: 3, speed: 95, r: 15, score: 250, color: '#c77dff', behavior: 'sniper', fireInterval: 3.2, desc: 'Keeps its range and takes slow, accurate aimed shots.' },
  { id: 'splitter', name: 'Splitter', hp: 5, speed: 105, r: 19, score: 220, color: '#7bf13a', behavior: 'chase', fireInterval: 0, desc: 'Splits into 2 Mites when destroyed. Clear the children fast.' },
  { id: 'orbiter', name: 'Orbiter', hp: 5, speed: 165, r: 16, score: 300, color: '#ffe93a', behavior: 'orbit', fireInterval: 2.0, desc: 'Circles your ship at close range, shooting from the orbit.' },
  { id: 'kamikaze', name: 'Kamikaze', hp: 2, speed: 120, r: 14, score: 180, color: '#ff5a3a', behavior: 'kamikaze', fireInterval: 0, desc: 'Accelerates toward you and explodes. Shoot it before it arrives.' },
  { id: 'bulwark', name: 'Bulwark', hp: 18, speed: 52, r: 28, score: 600, color: '#4d7cff', behavior: 'chase', fireInterval: 0, desc: 'Slow armored tank. Soaks fire while everything else closes in.' },
  { id: 'warden', name: 'Warden', hp: 220, speed: 62, r: 44, score: 5000, color: '#ff2ee6', behavior: 'bossRadial', fireInterval: 1.6, desc: 'BOSS — Fires radial bursts and spawns Mites to overwhelm you.' },
  { id: 'dreadnought', name: 'Dreadnought', hp: 380, speed: 55, r: 54, score: 9000, color: '#ff1744', behavior: 'bossCharge', fireInterval: 1.9, desc: 'BOSS — Aimed spread volleys, then a devastating charge attack.' },
];
