import express from 'express';
import auth from './routing/auth.js';
import game from './routing/game.js';
import { requireAuth } from './middleware/auth.js';
import { errors } from './middleware/errors.js';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '10kb' }));
app.use('/api/auth', auth);
app.use('/api/game', requireAuth, game);
app.use(errors);
// Serve the built frontend files from ./public
app.use(express.static(path.join(__dirname, 'public')));

// Fallback to index.html for client-side routing (React Router, etc.)
app.get('/{*splat}', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});
export default app;
