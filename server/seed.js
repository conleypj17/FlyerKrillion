import { readFile } from 'node:fs/promises';
import Prompt from './models/Prompt.js';
import { normalize } from './scoring.js';

const TIERS = { common: 30, medium: 15, rare: 5, one_in_a_krillion: 1 }; // starting pick counts

// Checks the whole file before anything is written
function parse(questions) {
  const ids = new Set();
  return questions.map(q => {
    if (!q.id || !q.question || ids.has(q.id)) throw new Error(`Missing or repeated id: ${q.id}`);
    ids.add(q.id);
    const seen = new Set();
    const { fun_fact: funFact = '', ...tiers } = q.answers ?? {};
    if (typeof funFact !== 'string') throw new Error(`${q.id}: fun_fact must be a string`);
    const answers = Object.entries(tiers).flatMap(([tier, entries]) => {
      if (!TIERS[tier]) throw new Error(`${q.id}: unknown tier "${tier}"`);
      return entries.map(entry => {
        const [text, ...aliases] = entry.split('|').map(s => s.trim());
        for (const name of new Set([text, ...aliases].map(normalize))) {
          if (!name || seen.has(name)) throw new Error(`${q.id}: blank or repeated answer "${entry}"`);
          seen.add(name);
        }
        return { text, aliases, picks: TIERS[tier] };
      });
    });
    if (!answers.length) throw new Error(`${q.id}: no answers`);
    return { slug: q.id, text: q.question, funFact, answers };
  });
}

export async function seed() {
  const file = new URL('./data/questions.json', import.meta.url);
  const questions = parse(JSON.parse(await readFile(file, 'utf8')));

  for (const q of questions) {
    const doc = await Prompt.findOne({ slug: q.slug })
      ?? await Prompt.findOne({ text: q.text }) ?? new Prompt();
    const old = new Map(doc.answers.map(a => [normalize(a.text), a]));
    const answers = q.answers.map(a => {
      const prev = old.get(normalize(a.text));
      return prev ? { ...a, _id: prev._id, picks: prev.picks } : a; // keep real pick counts
    });
    doc.set({ ...q, answers, active: true });
    await doc.save();
  }
  // Questions removed from the file are retired, not deleted
  await Prompt.updateMany({ slug: { $nin: questions.map(q => q.slug) } }, { active: false });
}
