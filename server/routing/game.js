import { Router } from 'express';
import Prompt from '../models/Prompt.js';
import Run from '../models/Run.js';
import DailySet from '../models/DailySet.js';
import Miss from '../models/Miss.js';
import { track } from '../events.js';
import { leaderboards } from '../boards.js';
import { pickDaily } from '../select.js';
import { matchKey, altitude, today, levelOfTier } from '../scoring.js';
import { broadcastLeaderboard } from '../realtime/index.js';
import { suggest } from '../suggest.js';
import { allow } from '../middleware/rateLimit.js';

const LIMIT_MS = 30_000;
const GRACE_MS = 2_000; // allows for network delay
const router = Router();

// Same set for everyone: least recently used questions first
async function todaysPrompts(day) {
  let set = await DailySet.findOne({ day }).lean();
  if (!set) {
    const all = await Prompt.find({ active: true }, 'category lastUsed').lean();
    const picked = pickDaily(all);
    await DailySet.updateOne(
      { day }, { $setOnInsert: { prompts: picked.map(p => p._id) } }, { upsert: true });
    set = await DailySet.findOne({ day }).lean();
    await Prompt.updateMany({ _id: { $in: set.prompts } }, { lastUsed: day });
  }
  const found = await Prompt.find({ _id: { $in: set.prompts } }).lean();
  return set.prompts.map(id => found.find(p => String(p._id) === String(id))).filter(Boolean);
}

// Saves a score once, and only for the question on the clock
const record = (key, promptId, score, answer) => Run.updateOne(
  { ...key, 'current.prompt': promptId, 'guesses.prompt': { $ne: promptId } },
  { $push: { guesses: { prompt: promptId, altitude: score, answer } }, $inc: { total: score } }
);

const secondsSince = date => Math.round((Date.now() - date) / 100) / 10;

// Logged once, when the last question gets its score
async function trackFinish(key, count) {
  const run = await Run.findOne(key).lean();
  if (run.guesses.length !== count) return;
  track('round_finish', {
    user: key.user, total: run.total,
    seconds: run.startedAt ? secondsSince(run.startedAt) : undefined
  });
}

router.get('/leaderboards', async (req, res) => {
  res.json(await leaderboards(req.userId, today()));
});

router.get('/today', async (req, res) => {
  const day = today();
  const count = (await todaysPrompts(day)).length;
  const run = await Run.findOne({ user: req.userId, day }).lean();
  res.json({ count, guesses: run?.guesses ?? [] });
});

// Starts (or resumes) the clock. Question text is only sent from here.
router.post('/next', async (req, res) => {
  const day = today();
  const key = { user: req.userId, day };
  const prompts = await todaysPrompts(day);
  const created = await Run.updateOne(
    key, { $setOnInsert: { ...key, startedAt: new Date() } }, { upsert: true });
  if (created.upsertedCount) track('round_start', { user: req.userId });
  let run = await Run.findOne(key).lean();

  // A question abandoned until time ran out scores 0
  const { prompt: openId, startedAt } = run.current ?? {};
  if (openId && Date.now() - startedAt >= LIMIT_MS) {
    if ((await record(key, openId, 0)).modifiedCount) {
      const slug = prompts.find(p => String(p._id) === openId)?.slug;
      track('timeout', { user: req.userId, question: slug });
      await trackFinish(key, prompts.length);
    }
    run = await Run.findOne(key).lean();
  }

  const done = new Set(run.guesses.map(g => g.prompt));
  const prompt = prompts.find(p => !done.has(String(p._id)));
  if (!prompt) return res.json({ guesses: run.guesses });

  const id = String(prompt._id);
  const opened = await Run.updateOne(
    { ...key, 'current.prompt': { $ne: id } },
    { $set: { current: { prompt: id, startedAt: new Date() } } }
  );
  if (opened.modifiedCount) track('question_shown', { user: req.userId, question: prompt.slug });
  run = await Run.findOne(key).lean();
  res.json({
    guesses: run.guesses,
    prompt: { _id: id, text: prompt.text },
    msLeft: Math.max(0, LIMIT_MS - (Date.now() - run.current.startedAt))
  });
});

router.post('/guess', async (req, res) => {
  const { promptId, answer, usedSuggestion } = req.body ?? {};
  if (typeof answer !== 'string') return res.status(400).json({ error: 'Answer required' });
  const day = today();
  const key = { user: req.userId, day };
  const prompts = await todaysPrompts(day);
  const prompt = prompts.find(p => String(p._id) === promptId);
  const run = await Run.findOne(key).lean();
  if (!prompt || run?.current?.prompt !== promptId) {
    return res.status(409).json({ error: 'That question isn’t open. Refresh the page.' });
  }

  const timedOut = Date.now() - run.current.startedAt > LIMIT_MS + GRACE_MS;
  const guess = matchKey(answer, prompt.ignore);
  const match = timedOut ? undefined
    : prompt.answers.find(a => [a.text, ...a.aliases].some(t => matchKey(t, prompt.ignore) === guess));
  const score = match ? altitude(match.tier) : 0;

  const event = {
    user: req.userId,
    question: prompt.slug,
    text: answer.trim().slice(0, 60),
    correct: !!match,
    usedSuggestion: usedSuggestion === true,
    seconds: secondsSince(run.current.startedAt)
  };

  // A wrong answer doesn't use up the question until the clock runs out
  if (!match && Date.now() - run.current.startedAt < LIMIT_MS) {
    const miss = answer.trim().toLowerCase().slice(0, 60);
    if (miss) {
      // Logging must never break a guess
      await Miss.updateOne({ slug: prompt.slug, guess: miss }, { $inc: { count: 1 } }, { upsert: true })
        .catch(err => console.error('Miss log failed', err.message));
    }
    if (miss) track('guess', event);
    return res.json({ notFound: true });
  }

  const saved = await record(key, promptId, score, match?.text);
  if (!saved.modifiedCount) return res.status(409).json({ error: 'Already answered' });

  if (match) {
    await Prompt.updateOne({ _id: promptId, 'answers._id': match._id }, { $inc: { 'answers.$.picks': 1 } });
  }
  track(match ? 'guess' : 'timeout', event);
  await trackFinish(key, prompts.length);
  await broadcastLeaderboard();
  res.json({
    correct: !!match, timedOut: !match, answer: match?.text, altitude: score,
    funFact: levelOfTier(match?.tier) === 4 ? prompt.funFact : undefined // only for the rarest tier
  });
});

// Typo fixes for the question on the clock. Never scores or reveals rarity.
router.post('/suggest', async (req, res) => {
  const { promptId, text } = req.body ?? {};
  if (typeof text !== 'string' || text.length > 100) return res.status(400).json({ error: 'Text required' });
  if (!allow(req.userId)) return res.status(429).json({ error: 'Slow down a little' });

  const run = await Run.findOne({ user: req.userId, day: today() }).lean();
  const open = run?.current?.prompt === promptId
    && Date.now() - run.current.startedAt < LIMIT_MS
    && !run.guesses.some(g => g.prompt === promptId);
  if (!open) return res.json({ suggestions: [] });

  const prompt = await Prompt.findById(promptId, 'answers ignore').lean();
  res.json({ suggestions: suggest(text, prompt.answers, prompt.ignore) });
});

// Every answer and its value, once the round is finished
router.get('/recap', async (req, res) => {
  const day = today();
  const prompts = await todaysPrompts(day);
  const run = await Run.findOne({ user: req.userId, day }).lean();
  if (!run || run.guesses.length < prompts.length) {
    return res.status(403).json({ error: 'Finish today’s flight first' });
  }

  // How today's finished rounds compare
  const finished = await Run.find(
    { day, $expr: { $gte: [{ $size: '$guesses' }, prompts.length] } }, 'total').lean();
  const totals = finished.map(r => r.total);
  const others = totals.length - 1;
  const below = totals.filter(t => t < run.total).length;
  const binSize = 500;
  const bins = Array(Math.ceil((prompts.length * 1000) / binSize)).fill(0);
  for (const t of totals) bins[Math.min(Math.floor(t / binSize), bins.length - 1)]++;
  const standing = {
    players: totals.length,
    percent: others > 0 ? Math.round((100 * below) / others) : null,
    bins,
    binSize
  };
  res.json({
    total: run.total,
    standing,
    questions: prompts.map(p => {
      const g = run.guesses.find(x => x.prompt === String(p._id));
      return {
        text: p.text,
        funFact: p.funFact,
        yourAnswer: g?.answer ?? null,
        yourAltitude: g?.altitude ?? 0,
        answers: p.answers.map(a => ({ text: a.text, tier: a.tier, altitude: altitude(a.tier) }))
      };
    })
  });
});

export default router;
