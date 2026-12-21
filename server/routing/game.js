import { Router } from 'express';
import Prompt from '../models/Prompt.js';
import Run from '../models/Run.js';
import { normalize, altitude, today } from '../scoring.js';
import { broadcastLeaderboard } from '../realtime/index.js';

const PER_DAY = 5;
const router = Router();

// Same set for everyone
async function todaysPrompts(day) {
  const all = await Prompt.find().sort('_id').lean();
  const count = Math.min(PER_DAY, all.length);
  const start = (Date.parse(day) / 86400000) * count;
  return Array.from({ length: count }, (_, i) => all[(start + i) % all.length]);
}

router.get('/today', async (req, res) => {
  const day = today();
  const prompts = (await todaysPrompts(day)).map(({ _id, text }) => ({ _id, text }));
  const run = await Run.findOne({ user: req.userId, day }).lean();
  res.json({ prompts, guesses: run?.guesses ?? [] });
});

router.post('/guess', async (req, res) => {
  const { promptId, answer } = req.body ?? {};
  if (typeof answer !== 'string') return res.status(400).json({ error: 'Answer required' });
  const day = today();
  const prompt = (await todaysPrompts(day)).find(p => String(p._id) === promptId);
  if (!prompt) return res.status(404).json({ error: 'Not one of today’s questions' });

  const guess = normalize(answer);
  const match = prompt.answers.find(a => [a.text, ...a.aliases].some(t => normalize(t) === guess));
  const score = match ? altitude(match.picks, prompt.answers) : 0;

  const key = { user: req.userId, day };
  await Run.updateOne(key, { $setOnInsert: key }, { upsert: true });
  // Matches only if this question is still unanswered, so no retries
  const saved = await Run.updateOne(
    { ...key, 'guesses.prompt': { $ne: promptId } },
    { $push: { guesses: { prompt: promptId, altitude: score } }, $inc: { total: score } }
  );
  if (!saved.modifiedCount) return res.status(409).json({ error: 'Already answered' });

  if (match) {
    await Prompt.updateOne({ _id: promptId, 'answers._id': match._id }, { $inc: { 'answers.$.picks': 1 } });
  }
  await broadcastLeaderboard();
  res.json({ correct: !!match, answer: match?.text, altitude: score });
});

export default router;
