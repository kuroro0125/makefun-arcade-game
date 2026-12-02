// rng.js — seedable mulberry32 RNG plus convenience helpers on a shared instance.
export class Rng {
  constructor(seed = 0x9e3779b9) {
    this.s = seed >>> 0;
  }
  next() {
    this.s = (this.s + 0x6d2b79f5) >>> 0;
    let t = this.s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  rand(a = 1, b) {
    if (b === undefined) { b = a; a = 0; }
    return a + this.next() * (b - a);
  }
  randInt(a, b) {
    return Math.floor(this.rand(a, b + 1));
  }
  pick(arr) {
    return arr[Math.floor(this.next() * arr.length)];
  }
  chance(p) {
    return this.next() < p;
  }
}

export function makeRng(seed) {
  return new Rng(seed);
}

// Shared instance used across the simulation.
export const rng = new Rng((Math.random() * 0xffffffff) >>> 0);
export const rand = (a, b) => rng.rand(a, b);
export const randInt = (a, b) => rng.randInt(a, b);
export const pick = (arr) => rng.pick(arr);
export const chance = (p) => rng.chance(p);
