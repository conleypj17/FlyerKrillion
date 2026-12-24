const hits = new Map(); // in memory: resets on restart, separate per server copy

export function allow(key, limit = 60, windowMs = 60_000) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter(t => now - t < windowMs);
  const ok = recent.length < limit;
  if (ok) recent.push(now);
  hits.set(key, recent);
  return ok;
}
