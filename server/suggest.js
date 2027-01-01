import { matchKey } from './scoring.js';

// Edit distance where swapping two neighbouring letters counts as one edit
function distance(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[a.length][b.length];
}

// Typo fixes only: the typed text must be close to a real answer or nickname
export function suggest(text, answers, ignore = []) {
  const typed = matchKey(text, ignore);
  if (typed.length < 3) return [];
  const names = answers.flatMap(a => [a.text, ...a.aliases].map(n => [matchKey(n, ignore), a.text]));
  if (names.some(([n]) => n === typed)) return []; // already a valid answer

  const limit = typed.length >= 8 ? 2 : 1; // allowed edits
  const best = new Map();
  for (const [n, name] of names) {
    if (n.length < 3) continue; // skip tiny abbreviations
    const dist = distance(typed, n);
    if (dist <= limit && dist < (best.get(name) ?? Infinity)) best.set(name, dist);
  }
  return [...best].sort((a, b) => a[1] - b[1] || a[0].localeCompare(b[0])).slice(0, 3).map(([name]) => name);
}
