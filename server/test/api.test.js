import { test, after } from 'node:test';
import assert from 'node:assert/strict';

const uri = process.env.TEST_MONGO_URI;
// Fixed test database names: these are wiped after the run
process.env.ANALYTICS_DB = 'rareflyer_analytics_test';
process.env.JWT_SECRET = 'test-secret';
process.env.DEPLOYMENT_NAME = 'test';

test('a full round scores, logs events and unlocks the recap', { skip: !uri && 'set TEST_MONGO_URI' }, async () => {
  const { default: mongoose } = await import('mongoose');
  const { default: app } = await import('../app.js');
  const { seed } = await import('../seed.js');
  const { flush } = await import('../events.js');
  const { default: Event } = await import('../models/Event.js');
  const { default: Prompt } = await import('../models/Prompt.js');

  await mongoose.connect(uri, { dbName: 'rareflyer_test' });
  await mongoose.connection.dropDatabase();
  await Event.db.dropDatabase();
  await Event.init();
  await seed();
  const server = app.listen(0);
  after(async () => {
    server.close();
    await flush();
    await mongoose.connection.dropDatabase();
    await Event.db.dropDatabase();
    await mongoose.disconnect();
  });

  let token;
  const call = async (path, body) => {
    const res = await fetch(`http://localhost:${server.address().port}/api${path}`, {
      method: body ? 'POST' : 'GET',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: body && JSON.stringify(body)
    });
    return { status: res.status, ...await res.json() };
  };

  ({ token } = await call('/auth/register', { username: 'tester', password: 'password123' }));
  assert.ok(token);
  assert.equal((await call('/game/recap')).status, 403);

  for (let i = 0; i < 7; i++) {
    const { prompt } = await call('/game/next', {});
    const wrong = await call('/game/guess', { promptId: prompt._id, answer: 'zzzz' });
    assert.equal(wrong.notFound, true);
    const { answers } = await Prompt.findById(prompt._id).lean();
    if (i === 0) {
      // Push the clock past the limit to force a timeout
      await mongoose.connection.collection('runs')
        .updateOne({}, { $set: { 'current.startedAt': new Date(Date.now() - 60_000) } });
    }
    const result = await call('/game/guess', { promptId: prompt._id, answer: answers[0].text });
    assert.equal(result.correct, i !== 0);
  }

  assert.equal((await call('/game/recap')).status, 200);
  // One official flight a day
  assert.equal((await call('/game/next', {})).prompt, undefined);
  const boards = await call('/game/leaderboards');
  assert.equal(boards.bigDawg, 'tester');
  assert.equal(boards.week.me.rank, 1);
  assert.equal(boards.all.me.flights, 1);

  // Simultaneous starts still make one run, and unfinished runs are not ranked
  ({ token } = await call('/auth/register', { username: 'second', password: 'password123' }));
  await Promise.all([1, 2, 3, 4, 5].map(() => call('/game/next', {})));
  assert.equal(await mongoose.connection.collection('runs').countDocuments(), 2);
  assert.equal((await call('/game/leaderboards')).all.me, null);

  await flush();
  const count = type => Event.countDocuments({ type, deployment: 'test' });
  assert.equal(await count('signup'), 2);
  assert.equal(await count('round_start'), 2);
  assert.equal(await count('question_shown'), 8);
  assert.equal(await count('guess'), 13);
  assert.equal(await count('timeout'), 1);
  assert.equal(await count('round_finish'), 1);
});
