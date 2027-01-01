import { useEffect, useState } from 'react';
import { getRecap } from '../api.js';
import { LEVELS, levelOf } from '../levels.js';
import { AltitudeChart, StandingChart } from './Charts.jsx';
import Leaderboard, { Dawg } from './Leaderboard.jsx';

// Rarity tier, header label, and the atmosphere level it belongs to
const TIERS = [['moonshot', 'Moonshot', 4], ['rare', 'Rare', 3], ['medium', 'Medium', 2], ['common', 'Common', 1]];
const tierOf = t => (t === 'one_in_a_krillion' ? 'moonshot' : TIERS.some(([k]) => k === t) ? t : 'common');

export default function Recap({ boards }) {
  const [recap, setRecap] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getRecap().then(setRecap).catch(err => setError(err.message));
  }, []);

  if (!recap) return <section className="ticket">{error || 'Loading your flight report…'}</section>;

  const { standing } = recap;
  const mine = {}; // atmosphere level -> your question numbers
  recap.questions.forEach((q, i) => { if (q.yourAltitude > 0) (mine[levelOf(q.yourAltitude)] ??= []).push(i + 1); });
  const best = Math.max(0, ...recap.questions.map(q => levelOf(q.yourAltitude)));

  const ranks = [['day', 'Today'], ['week', 'This week'], ['all', 'All-time']];

  return (
    <>
      <section className="ticket">
        <h2>Flight Report</h2>
        {boards?.week.me?.rank === 1 && <p className="stand"><Dawg /> You’re ruling the porch this week!</p>}
        <p className="total">{recap.total.toLocaleString()} ft</p>
        {best > 0 && (
          <p>Best answer: <span className="chip" style={{ background: LEVELS[best].color, color: LEVELS[best].fg }}>{LEVELS[best].name}</span></p>
        )}
        <p className="stand">
          {standing.percent !== null ? `Better than ${standing.percent}% of players today` : 'You’re the first flyer today!'}
        </p>
        <StandingChart standing={standing} total={recap.total} />
        <ul className="ranks">
          {boards && ranks.map(([key, label]) => boards[key].me && (
            <li key={key}>{label}<b>#{boards[key].me.rank} of {boards[key].players}</b></li>
          ))}
        </ul>
        <p className="big">Wheels down, Flyer. Go brag on the porch!</p>
        <p>Your next official flight boards after midnight Eastern. Come back and defend your spot.</p>
        <button className="btn" onClick={() => document.getElementById('boards')?.scrollIntoView({ behavior: 'smooth' })}>
          See the leaderboards
        </button>
        <p><small>
          {standing.players} {standing.players === 1 ? 'flyer has' : 'flyers have'} finished today. That’s the gUD Life! Come back tomorrow for a new flight.
        </small></p>
      </section>

      <Leaderboard boards={boards} />

      <section className="ticket">
        <h2>The Atmosphere</h2>
        <p>Every answer is worth a fixed number of feet based on its rarity. The rarer the answer, the higher it flies.</p>
        <ul className="guide">
          {LEVELS.map((l, i) => i > 0 && (
            <li key={l.name} style={{ '--lc': l.color }}>
              <span className="chip" style={{ background: l.color, color: l.fg }}>{l.value.toLocaleString()} ft</span>
              <span><b>{l.name}.</b> {l.desc} <small>({l.rarity} answers)</small></span>
              {mine[i] && <em>Your answers: {mine[i].map(n => `#${n}`).join(', ')}</em>}
            </li>
          ))}
        </ul>
      </section>

      <section className="ticket">
        <h2>How High Each Answer Flies</h2>
        <p>Each dot is one possible answer to that question. Higher dots are rarer. Your answers are the big rings.</p>
        <AltitudeChart questions={recap.questions} />
      </section>

      <section className="ticket">
        <h2>Your Answers</h2>
        <p>Click a question to see every answer by rarity.</p>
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
              {TIERS.map(([key, label, lvl]) => {
                const group = q.answers.filter(a => tierOf(a.tier) === key);
                return group.length > 0 && (
                  <div className="tier" key={key}>
                    <h3><span className="chip" style={{ background: LEVELS[lvl].color, color: LEVELS[lvl].fg }}>{label}</span></h3>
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
    </>
  );
}
