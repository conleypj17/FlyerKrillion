import { Server } from 'socket.io';
import Run from '../models/Run.js';
import { verifyToken } from '../middleware/auth.js';
import { today } from '../scoring.js';

let io;

async function leaderboard() {
  const runs = await Run.find({ day: today() }).sort('-total').limit(10)
    .populate('user', 'username').lean();
  return runs.map(r => ({ username: r.user?.username, total: r.total }));
}

export function startRealtime(server) {
  io = new Server(server);
  io.use((socket, next) => {
    try {
      verifyToken(socket.handshake.auth.token);
      next();
    } catch {
      next(new Error('unauthorized'));
    }
  });
  io.on('connection', async socket => socket.emit('leaderboard', await leaderboard()));
}

export async function broadcastLeaderboard() {
  io?.emit('leaderboard', await leaderboard());
}
