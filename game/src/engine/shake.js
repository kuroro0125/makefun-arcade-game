// shake.js — trauma-based screen shake: offsets scale with trauma squared and decay over time.
import { rand } from './rng.js';

export const shake = {
  trauma: 0,
  ox: 0,
  oy: 0,
  add(x) {
    this.trauma = Math.min(1, this.trauma + Math.max(0, x || 0));
  },
  update(dt) {
    this.trauma = Math.max(0, this.trauma - dt * 1.6);
    const s = this.trauma * this.trauma * 22;
    this.ox = rand(-s, s);
    this.oy = rand(-s, s);
    if (this.trauma <= 0) { this.ox = 0; this.oy = 0; }
  },
  reset() {
    this.trauma = 0; this.ox = 0; this.oy = 0;
  },
};
