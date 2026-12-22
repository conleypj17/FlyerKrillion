export const normalize = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');

// Rarer answer flies higher: 100 to 1000 feet
export function altitude(picks, answers) {
  const max = Math.max(...answers.map(a => a.picks));
  return Math.round(100 + 900 * (1 - picks / max));
}

// Changes at midnight in Dayton
export const today = () =>
  new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' });

export const MOONSHOT = 950; // altitude that counts as the rarest answer
