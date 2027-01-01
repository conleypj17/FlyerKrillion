import Event from './models/Event.js';
import { today } from './scoring.js';

const pending = new Set();

// Never awaited by a request: a failed write must not slow or break the game
export function track(type, fields) {
  const write = Event.create({
    type,
    day: today(),
    deployment: process.env.DEPLOYMENT_NAME || 'local',
    version: process.env.APP_VERSION || 'dev',
    ...fields
  })
    .catch(err => console.error('Event log failed', err.message))
    .finally(() => pending.delete(write));
  pending.add(write);
}

export const flush = () => Promise.all(pending);
