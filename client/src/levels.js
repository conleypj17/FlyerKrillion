// Four atmosphere levels, one per rarity tier. Feet per level match the server (scoring.js).
export const LEVELS = [
  { name: 'Grounded', value: 0, color: '#8A8F98', fg: '#fff' },
  { name: 'Chapel Flyover', rarity: 'Common', value: 100, color: '#5E6E84', fg: '#fff', desc: 'Barely over the steeple. Plenty of flyers up here.' },
  { name: 'Stratosphere', rarity: 'Medium', value: 400, color: '#1F6FBF', fg: '#fff', desc: 'Smooth air above the clouds. Now you’re cruising.' },
  { name: 'Thermosphere Launch', rarity: 'Rare', value: 700, color: '#C2410C', fg: '#fff', desc: 'Rocket-engine rare. Seriously high flying.' },
  { name: 'Space Moonshot', rarity: 'Moonshot', value: 1000, color: '#F2C200', fg: '#14213D', desc: 'One in a million. Weightless, and a little bit famous.' }
];
export const levelOf = alt => (alt <= 0 ? 0 : LEVELS.findLastIndex(l => alt >= l.value));

export const STEP_MS = 900; // time to cross one atmosphere level
export const climbMs = level => Math.max(0, level - 1) * STEP_MS + STEP_MS;
