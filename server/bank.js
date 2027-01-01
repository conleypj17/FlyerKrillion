import { matchKey } from './scoring.js';

export const TIERS = { common: 30, medium: 15, rare: 5, moonshot: 1, one_in_a_krillion: 1 }; // starting pick counts
export const DAILY_MIX = { ud: 2, college: 1, screen: 1, geography: 1, music: 1, sports: 1 };

// Checks the whole file and reports every problem at once
export function parse(questions) {
  const errors = [];
  const ids = new Set();
  const texts = new Set();
  const parsed = questions.map((q, i) => {
    const fail = msg => errors.push(`${q.id ?? `question #${i + 1}`}: ${msg}`);
    if (!q.id || ids.has(q.id)) fail('missing or repeated id');
    if (!q.question || texts.has(q.question)) fail('missing or repeated question text');
    if (!Object.hasOwn(DAILY_MIX, q.category)) fail(`unknown category "${q.category}"`);
    ids.add(q.id);
    texts.add(q.question);
    const ignore = q.ignore ?? [];
    const { fun_fact, ...tiers } = q.answers ?? {};
    const funFact = q.funFact ?? fun_fact;
    if (!funFact) fail('no fun fact');
    if (!tiers.common?.length) fail('needs at least one common answer');
    const moonshots = [...(tiers.moonshot ?? []), ...(tiers.one_in_a_krillion ?? [])].length;
    if (moonshots !== 1) fail(`needs exactly one moonshot answer, has ${moonshots}`);
    const seen = new Map();
    const answers = Object.entries(tiers).flatMap(([tier, entries]) => {
      if (!TIERS[tier] || !Array.isArray(entries)) {
        fail(`bad tier "${tier}"`);
        return [];
      }
      return entries.map(entry => {
        const [text, ...aliases] = String(entry).split('|').map(s => s.trim());
        for (const name of new Set([text, ...aliases].map(n => matchKey(n, ignore)))) {
          if (!name) fail(`blank answer in "${entry}"`);
          else if (seen.has(name)) fail(`"${entry}" repeats "${seen.get(name)}"`);
          else seen.set(name, entry);
        }
        return { text, aliases, tier, picks: TIERS[tier] };
      });
    });
    return { slug: q.id, text: q.question, category: q.category, ignore, funFact, answers };
  });
  if (errors.length) throw new Error(`questions.json has ${errors.length} problem(s):\n${errors.join('\n')}`);
  return parsed;
}
