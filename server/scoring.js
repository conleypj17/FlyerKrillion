export const normalize = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');

// normalize, after dropping a question's filler words ("premed major" -> "premed")
export const matchKey = (s, ignore = []) => {
  const skip = ignore.map(normalize);
  const kept = s.split(/[\s-]+/).filter(w => !skip.includes(normalize(w)));
  return normalize(kept.join('')) || normalize(s);
};

// Each rarity tier is one atmosphere level, worth a fixed number of feet
const LEVEL_BY_TIER = { common: 1, medium: 2, rare: 3, moonshot: 4, one_in_a_krillion: 4 };
const FEET_BY_LEVEL = { 1: 100, 2: 400, 3: 700, 4: 1000 };
export const levelOfTier = tier => LEVEL_BY_TIER[tier] ?? 1;
export const altitude = tier => FEET_BY_LEVEL[levelOfTier(tier)];

// Changes at midnight in Dayton
export const today = () =>
  new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
