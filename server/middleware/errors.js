export function errors(err, req, res, next) {
  console.error(err);
  res.status(err.status || 500).json({ error: 'Something went wrong' });
}
