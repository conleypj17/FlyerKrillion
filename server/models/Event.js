import mongoose from 'mongoose';

// Kept in its own database, so resetting the game data leaves history alone
const db = mongoose.connection.useDb(process.env.ANALYTICS_DB || 'rareflyer_analytics', { useCache: true });

const schema = new mongoose.Schema({
  type: { type: String, required: true },
  at: { type: Date, default: Date.now },
  day: String,
  user: mongoose.Schema.Types.ObjectId,
  question: String, // question id from questions.json
  text: String, // what was typed
  correct: Boolean,
  usedSuggestion: Boolean,
  seconds: Number,
  total: Number,
  deployment: String,
  version: String
});
schema.index({ type: 1, at: 1 });
schema.index({ user: 1, at: 1 });

export default db.model('Event', schema);
