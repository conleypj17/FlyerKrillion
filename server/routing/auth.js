import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { track } from '../events.js';
import User from '../models/User.js';
import { signToken } from '../middleware/auth.js';

const router = Router();

function credentials(req, res, next) {
  const { username, password } = req.body ?? {};
  const ok = typeof username === 'string' && /^\w{3,20}$/.test(username)
    && typeof password === 'string' && password.length >= 8 && password.length <= 72;
  if (!ok) return res.status(400).json({ error: 'Use a 3–20 character username and a password of at least 8 characters' });
  next();
}

router.post('/register', credentials, async (req, res) => {
  const username = req.body.username.toLowerCase();
  try {
    const user = await User.create({ username, passwordHash: await bcrypt.hash(req.body.password, 12) });
    track('signup', { user: user._id });
    res.status(201).json({ token: signToken(user) });
  } catch (err) {
    if (err.code !== 11000) throw err;
    res.status(409).json({ error: 'That username is taken' });
  }
});

router.post('/login', credentials, async (req, res) => {
  const user = await User.findOne({ username: req.body.username.toLowerCase() });
  if (!user || !(await bcrypt.compare(req.body.password, user.passwordHash))) {
    return res.status(401).json({ error: 'Wrong username or password' });
  }
  track('login', { user: user._id });
  res.json({ token: signToken(user) });
});

export default router;
