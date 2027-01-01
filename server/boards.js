import Run from './models/Run.js';
import { DAILY_MIX } from './bank.js';

const PER_DAY = Object.values(DAILY_MIX).reduce((a, b) => a + b, 0);

// Monday of the week holding this New York date
export function weekStart(day) {
  const date = new Date(`${day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7));
  return date.toISOString().slice(0, 10);
}

// Finished rounds only. Ties: fewer flights first, then username.
async function board(match, userId) {
  const rows = await Run.aggregate([
    { $match: { ...match, [`guesses.${PER_DAY - 1}`]: { $exists: true } } },
    { $group: { _id: '$user', total: { $sum: '$total' }, flights: { $sum: 1 }, best: { $max: '$total' } } },
    { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
    { $unwind: '$user' },
    { $project: { total: 1, flights: 1, best: 1, username: '$user.username' } },
    { $sort: { total: -1, flights: 1, username: 1 } }
  ]);
  const ranked = rows.map(({ _id, ...row }, i) => ({ ...row, rank: i + 1, you: String(_id) === userId }));
  return { rows: ranked.slice(0, 10), me: ranked.find(r => r.you) ?? null, players: ranked.length };
}

export async function leaderboards(userId, day) {
  const [daily, week, all] = await Promise.all([
    board({ day }, userId),
    board({ day: { $gte: weekStart(day), $lte: day } }, userId),
    board({}, userId)
  ]);
  return { day: daily, week, all, bigDawg: week.rows[0]?.username ?? null };
}
