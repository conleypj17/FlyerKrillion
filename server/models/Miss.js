import mongoose from 'mongoose';

// Rejected guesses, counted so missing aliases can be found
const schema = new mongoose.Schema({
  slug: String,
  guess: String,
  count: { type: Number, default: 0 }
});
schema.index({ slug: 1, guess: 1 }, { unique: true });

export default mongoose.model('Miss', schema);
