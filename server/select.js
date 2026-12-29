import { DAILY_MIX } from './bank.js';

const shuffle = list => {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
};

// Least recently used in each category, topped up from the rest if one runs short
export function pickDaily(all) {
  const oldest = shuffle([...all]).sort((a, b) => (a.lastUsed ?? '').localeCompare(b.lastUsed ?? ''));
  const picked = Object.entries(DAILY_MIX)
    .flatMap(([category, n]) => oldest.filter(p => p.category === category).slice(0, n));
  const total = Object.values(DAILY_MIX).reduce((a, b) => a + b, 0);
  picked.push(...oldest.filter(p => !picked.includes(p)).slice(0, total - picked.length));
  return shuffle(picked);
}
