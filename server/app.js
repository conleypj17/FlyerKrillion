import express from 'express';
import auth from './routing/auth.js';
import game from './routing/game.js';
import { requireAuth } from './middleware/auth.js';
import { errors } from './middleware/errors.js';

const app = express();
app.use(express.json({ limit: '10kb' }));
app.use('/api/auth', auth);
app.use('/api/game', requireAuth, game);
app.use(errors);
export default app;
