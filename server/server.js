import http from 'node:http';
import mongoose from 'mongoose';
import app from './app.js';
import { startRealtime } from './realtime/index.js';
import { seed } from './seed.js';


await mongoose.connect(process.env.MONGO_URI);
await seed();
const server = http.createServer(app);
startRealtime(server);
server.listen(process.env.PORT || 3000, () => console.log('API ready'));
