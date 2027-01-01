import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { parse, DAILY_MIX } from '../bank.js';
import { weekStart } from '../boards.js';
import { pickDaily } from '../select.js';
import { matchKey, altitude } from '../scoring.js';
import { suggest } from '../suggest.js';

const file = new URL('../data/questions.json', import.meta.url);
const bank = parse(JSON.parse(await readFile(file, 'utf8')));
const question = (answers, extra) => ({ id: 'q', category: 'ud', question: 'Q?', answers, ...extra });
const good = { common: ['Alpha|A1'], one_in_a_krillion: ['Omega'], fun_fact: 'Fact' };

test('matching ignores case, punctuation and filler words', () => {
  assert.equal(matchKey('Pre-Med'), matchKey('premed'));
  assert.equal(matchKey('PreMed major', ['major']), matchKey('Pre-Med', ['major']));
  assert.equal(matchKey('major', ['major']), 'major');
});

test('validator rejects duplicates and a wrong moonshot count', () => {
  assert.doesNotThrow(() => parse([question(good)]));
  assert.throws(() => parse([question({ ...good, common: ['Alpha', 'alpha'] })]), /repeats/);
  assert.throws(() => parse([question({ ...good, one_in_a_krillion: [] })]), /moonshot/);
});

test('daily pick follows the category mix and prefers unused questions', () => {
  const used = bank.map((q, i) => ({ ...q, lastUsed: i % 2 ? '2026-01-01' : undefined }));
  const picked = pickDaily(used);
  assert.equal(new Set(picked).size, 7);
  for (const [category, n] of Object.entries(DAILY_MIX)) {
    const chosen = picked.filter(q => q.category === category);
    assert.equal(chosen.length, n);
    const unused = used.filter(q => q.category === category && !q.lastUsed).length;
    assert.equal(chosen.filter(q => !q.lastUsed).length, Math.min(n, unused));
  }
});

test('rarer tiers climb higher', () => {
  assert.ok(altitude('common') < altitude('medium'));
  assert.ok(altitude('medium') < altitude('rare'));
  assert.ok(altitude('rare') < altitude('one_in_a_krillion'));
});

test('weeks start on Monday', () => {
  assert.equal(weekStart('2027-01-03'), '2026-12-28'); // Sunday
  assert.equal(weekStart('2027-01-04'), '2027-01-04'); // Monday
});

test('suggestions fix a typo', () => {
  assert.deepEqual(suggest('Jacksonvile', [{ text: 'Jacksonville', aliases: [] }]), ['Jacksonville']);
});
