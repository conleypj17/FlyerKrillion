import mongoose from 'mongoose';
import Miss from './models/Miss.js';

await mongoose.connect(process.env.MONGO_URI);
const top = await Miss.find().sort({ count: -1 }).limit(100).lean();
for (const m of top) console.log(`${m.count}\t${m.slug}\t${m.guess}`);
await mongoose.disconnect();
