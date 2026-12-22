import { useEffect, useState } from 'react';
import { getRecap } from '../api.js';
import Leaderboard from './Leaderboard.jsx';

export default function Recap({ token }) {
  const [recap, setRecap] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getRecap().then(setRecap).catch(err => setError(err.message));
  }, []);

  if (!recap) return <section className="ticket">{error || 'Loading your flight report…'}</section>;

  return (
    <>
      <section className="ticket">
        <h2>Flight Report</h2>
        <p className="total">{recap.total.toLocaleString()} ft</p>
        <p>That’s the gUD Life! Click a question to see every answer and its altitude. Come back tomorrow for a new flight.</p>
        {recap.questions.map(q => (
          <details key={q.text} className="row">
            <summary>
              <span>{q.text}</span>
              <b>{q.yourAnswer ?? 'Rolled'} · +{q.yourAltitude} ft</b>
            </summary>
            <ul>
              {q.answers.map(a => (
                <li key={a.text} className={a.text === q.yourAnswer ? 'mine' : ''}>
                  <span>{a.text}</span><span>{a.altitude} ft</span>
                </li>
              ))}
            </ul>
            {q.funFact && <aside className="fact"><strong>Fun fact:</strong> {q.funFact}</aside>}
          </details>
        ))}
        <small>Altitudes shift a little as more flyers play.</small>
      </section>
      <Leaderboard token={token} />
    </>
  );
}
