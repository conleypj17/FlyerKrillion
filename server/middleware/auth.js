import jwt from 'jsonwebtoken';

export const signToken = user =>
  jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });

export const verifyToken = token =>
  jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] }).sub;

export function requireAuth(req, res, next) {
  try {
    req.userId = verifyToken(req.headers.authorization?.replace('Bearer ', ''));
    next();
  } catch {
    res.status(401).json({ error: 'Please log in again' });
  }
}
