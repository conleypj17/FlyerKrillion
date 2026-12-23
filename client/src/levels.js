// Where an answer's altitude (feet) lands in the atmosphere
export const LEVELS = [
  { name: 'Grounded', min: 0 },
  { name: 'Chapel Flyover', min: 1 },
  { name: 'Troposphere', min: 300 },
  { name: 'Stratosphere', min: 500 },
  { name: 'Mesosphere', min: 700 },
  { name: 'Thermosphere Launch', min: 850 },
  { name: 'Space Moonshot', min: 950 }
];
export const levelOf = alt => (alt <= 0 ? 0 : LEVELS.findLastIndex(l => alt >= l.min));

export const STEP_MS = 900; // time to cross one atmosphere level
export const climbMs = level => Math.max(0, level - 1) * STEP_MS + STEP_MS;
