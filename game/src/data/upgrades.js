// upgrades.js — PULSEGRID hangar upgrade definitions: persistent shard-bought ship improvements.
export const UPGRADES = [
  { id: 'hull', name: 'Reinforced Hull', stat: 'maxHp', per: 20, max: 5, costs: [8, 14, 22, 32, 45], desc: '+20 max hull HP per level.' },
  { id: 'engine', name: 'Ion Engine', stat: 'speedMul', per: 0.06, max: 5, costs: [8, 14, 22, 32, 45], desc: '+6% movement speed per level.' },
  { id: 'loader', name: 'Rapid Loader', stat: 'intervalMul', per: -0.05, max: 5, costs: [10, 16, 24, 34, 48], desc: '-5% weapon fire interval per level. Faster shooting.' },
  { id: 'plating', name: 'Ablative Plating', stat: 'armorPer', per: 0.08, max: 5, costs: [10, 18, 26, 38, 52], desc: 'Damage taken reduced by 8% per level.' },
  { id: 'scoop', name: 'Salvage Scoop', stat: 'pickupChance', per: 0.04, max: 5, costs: [6, 12, 20, 30, 42], desc: '+4% powerup drop chance per level.' },
  { id: 'capacitor', name: 'Flux Capacitor', stat: 'powerDuration', per: 0.15, max: 5, costs: [6, 12, 20, 30, 42], desc: '+15% powerup duration per level.' },
];
