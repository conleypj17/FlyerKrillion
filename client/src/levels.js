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
