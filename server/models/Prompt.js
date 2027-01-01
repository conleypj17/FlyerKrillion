import mongoose from 'mongoose';

const answer = new mongoose.Schema({
  text: { type: String, required: true },
  aliases: [String],
  tier: String,
  picks: { type: Number, default: 1 } // higher = more common
});

export default mongoose.model('Prompt', new mongoose.Schema({
  slug: { type: String, unique: true, sparse: true },
  text: { type: String, required: true, unique: true },
  category: String,
  ignore: [String], // filler words dropped before matching
  funFact: String,
  answers: [answer],
  active: { type: Boolean, default: true },
  lastUsed: { type: String, default: '' }
}));
