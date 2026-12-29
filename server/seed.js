import { readFile } from 'node:fs/promises';
import Prompt from './models/Prompt.js';
import { normalize } from './scoring.js';
import { parse } from './bank.js';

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
