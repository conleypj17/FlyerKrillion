import mongoose from 'mongoose';

// The questions for one day, fixed once chosen
export default mongoose.model('DailySet', new mongoose.Schema({
  day: { type: String, required: true, unique: true },
  prompts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Prompt' }]
}));
