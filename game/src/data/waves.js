// waves.js — PULSEGRID wave definitions: 16 authored waves plus procedural endless scaling.
export const WAVES = [
  { n: 1, title: 'First Contact', groups: [{ type: 'dart', count: 6, interval: 0.9, delay: 0.5 }] },
  { n: 2, title: 'Swarm Rising', groups: [{ type: 'dart', count: 8, interval: 0.8, delay: 0.5 }, { type: 'mite', count: 6, interval: 0.5, delay: 4 }] },
  { n: 3, title: 'Crosswind', groups: [{ type: 'dart', count: 8, interval: 0.75, delay: 0.5 }, { type: 'weaver', count: 5, interval: 1.0, delay: 3 }] },
  { n: 4, title: 'Pincer', groups: [{ type: 'mite', count: 10, interval: 0.4, delay: 0.5 }, { type: 'weaver', count: 6, interval: 0.9, delay: 2 }, { type: 'dart', count: 6, interval: 0.8, delay: 5 }] },
  { n: 5, title: 'Crossfire', groups: [{ type: 'strafer', count: 4, interval: 1.4, delay: 0.5 }, { type: 'dart', count: 8, interval: 0.7, delay: 2 }, { type: 'mite', count: 8, interval: 0.4, delay: 5 }] },
  { n: 6, title: 'Long Shots', groups: [{ type: 'sniper', count: 3, interval: 2.0, delay: 0.5 }, { type: 'weaver', count: 7, interval: 0.85, delay: 2 }, { type: 'dart', count: 8, interval: 0.7, delay: 4 }] },
  { n: 7, title: 'Fission', groups: [{ type: 'splitter', count: 5, interval: 1.3, delay: 0.5 }, { type: 'strafer', count: 4, interval: 1.3, delay: 3 }, { type: 'mite', count: 8, interval: 0.4, delay: 5 }] },
  { n: 8, title: 'The Warden', groups: [{ type: 'dart', count: 6, interval: 0.8, delay: 0.5 }, { type: 'weaver', count: 4, interval: 1.0, delay: 3 }], boss: 'warden' },
  { n: 9, title: 'Close Orbit', groups: [{ type: 'orbiter', count: 5, interval: 1.4, delay: 0.5 }, { type: 'sniper', count: 3, interval: 2.0, delay: 3 }, { type: 'dart', count: 8, interval: 0.65, delay: 4 }] },
  { n: 10, title: 'No Retreat', groups: [{ type: 'kamikaze', count: 8, interval: 0.7, delay: 0.5 }, { type: 'splitter', count: 5, interval: 1.2, delay: 3 }, { type: 'strafer', count: 5, interval: 1.2, delay: 5 }] },
  { n: 11, title: 'Iron Wall', groups: [{ type: 'bulwark', count: 2, interval: 3.0, delay: 0.5 }, { type: 'mite', count: 12, interval: 0.35, delay: 1 }, { type: 'orbiter', count: 4, interval: 1.4, delay: 5 }] },
  { n: 12, title: 'Kill Box', groups: [{ type: 'kamikaze', count: 10, interval: 0.6, delay: 0.5 }, { type: 'sniper', count: 4, interval: 1.8, delay: 2 }, { type: 'weaver', count: 8, interval: 0.8, delay: 4 }, { type: 'strafer', count: 5, interval: 1.2, delay: 6 }] },
  { n: 13, title: 'Overload', groups: [{ type: 'bulwark', count: 3, interval: 2.8, delay: 0.5 }, { type: 'splitter', count: 6, interval: 1.1, delay: 2 }, { type: 'orbiter', count: 5, interval: 1.3, delay: 5 }] },
  { n: 14, title: 'Full Spectrum', groups: [{ type: 'dart', count: 10, interval: 0.55, delay: 0.5 }, { type: 'kamikaze', count: 8, interval: 0.6, delay: 2 }, { type: 'sniper', count: 4, interval: 1.8, delay: 3 }, { type: 'strafer', count: 6, interval: 1.1, delay: 5 }] },
  { n: 15, title: 'Last Light', groups: [{ type: 'bulwark', count: 3, interval: 2.6, delay: 0.5 }, { type: 'orbiter', count: 6, interval: 1.2, delay: 2 }, { type: 'splitter', count: 6, interval: 1.0, delay: 4 }, { type: 'weaver', count: 8, interval: 0.75, delay: 6 }] },
  { n: 16, title: 'Dreadnought', groups: [{ type: 'strafer', count: 4, interval: 1.3, delay: 0.5 }, { type: 'kamikaze', count: 6, interval: 0.65, delay: 2 }, { type: 'sniper', count: 3, interval: 2.0, delay: 4 }], boss: 'dreadnought' },
];

export function endlessWave(n) {
  const over = Math.max(1, n - 16);
  const scale = 1 + (over - 1) * 0.18;
  const pick = (base) => Math.max(1, Math.round(base * scale));
  const groups = [
    { type: 'dart', count: pick(8), interval: Math.max(0.35, 0.7 - over * 0.02), delay: 0.5 },
    { type: 'mite', count: pick(8), interval: 0.4, delay: 2 },
    { type: 'weaver', count: pick(6), interval: 0.8, delay: 3 },
    { type: 'strafer', count: pick(4), interval: 1.2, delay: 4 },
  ];
  if (over >= 2) groups.push({ type: 'splitter', count: pick(4), interval: 1.1, delay: 5 });
  if (over >= 3) groups.push({ type: 'sniper', count: pick(3), interval: 1.8, delay: 6 });
  if (over >= 4) groups.push({ type: 'orbiter', count: pick(4), interval: 1.3, delay: 7 });
  if (over >= 5) groups.push({ type: 'kamikaze', count: pick(6), interval: 0.6, delay: 8 });
  if (over >= 6) groups.push({ type: 'bulwark', count: pick(2), interval: 2.6, delay: 9 });
  if (n % 8 === 0) groups.push({ type: n % 16 === 0 ? 'dreadnought' : 'warden', count: 1, interval: 1, delay: 10 });
  return groups;
}
