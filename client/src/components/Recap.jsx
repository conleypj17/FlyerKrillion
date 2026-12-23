import { useEffect, useState } from 'react';
import { getRecap } from '../api.js';
import Leaderboard from './Leaderboard.jsx';

const TIERS = [['moonshot', 'Moonshot'], ['rare', 'Rare'], ['medium', 'Medium'], ['common', 'Common']];
const tierOf = t => (t === 'one_in_a_krillion' ? 'moonshot' : TIERS.some(([k]) => k === t) ? t : 'common');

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
        <p>That’s the gUD Life! Click a question to see every answer by rarity. Come back tomorrow for a new flight.</p>
        {recap.questions.map((q, i) => {
          const fact = q.funFact && <aside className="fact"><strong>Fun fact:</strong> {q.funFact}</aside>;
          const hasTop = q.answers.some(a => tierOf(a.tier) === 'moonshot');
          return (
            <details key={q.text} className="row">
              <summary>
                <span><b className="num">{i + 1}</b>{q.text}</span>
                <b>{q.yourAnswer ?? 'Rolled'} · +{q.yourAltitude} ft</b>
              </summary>
              {!hasTop && fact}
              {TIERS.map(([key, label]) => {
                const group = q.answers.filter(a => tierOf(a.tier) === key);
                return group.length > 0 && (
                  <div className="tier" key={key}>
                    <h3>{label}</h3>
                    <ul>
                      {group.map(a => <li key={a.text} className={a.text === q.yourAnswer ? 'mine' : ''}>{a.text}</li>)}
                    </ul>
                    {key === 'moonshot' && fact}
                  </div>
                );
              })}
            </details>
          );
        })}
      </section>
      <Leaderboard token={token} />
    </>
  );
}
