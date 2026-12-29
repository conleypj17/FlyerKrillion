import { readFile } from 'node:fs/promises';
import { parse, DAILY_MIX } from './bank.js';

try {
  const file = new URL('./data/questions.json', import.meta.url);
  const questions = parse(JSON.parse(await readFile(file, 'utf8')));
  console.log(`OK: ${questions.length} questions`);
  for (const [category, perDay] of Object.entries(DAILY_MIX)) {
    const n = questions.filter(q => q.category === category).length;
    console.log(`  ${category}: ${n} (${perDay} per day)${n < perDay * 14 ? ', under two weeks' : ''}`);
  }
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
}
