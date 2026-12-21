import mongoose from 'mongoose';

const answer = new mongoose.Schema({
  text: { type: String, required: true },
  aliases: [String],
  picks: { type: Number, default: 1 } // higher = more common
});

export default mongoose.model('Prompt', new mongoose.Schema({
  slug: { type: String, unique: true, sparse: true },
  text: { type: String, required: true, unique: true },
  funFact: { type: String, default: '' },
  answers: [answer],
  active: { type: Boolean, default: true },
  lastUsed: { type: String, default: '' }
}));
