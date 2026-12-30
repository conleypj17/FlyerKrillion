import mongoose from 'mongoose';

// One player's answers for one day
const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  day: { type: String, required: true },
  guesses: [{ _id: false, prompt: String, altitude: Number, answer: String }],
  total: { type: Number, default: 0 },
  current: { prompt: String, startedAt: Date }, // the question on the clock
  startedAt: Date // when the round began
});
schema.index({ user: 1, day: 1 }, { unique: true });
schema.index({ day: 1, total: -1 });

export default mongoose.model('Run', schema);
