import { useEffect, useState } from 'react';
import { getToday, sendGuess } from '../api.js';

export default function Game() {
  const [data, setData] = useState(null);
  const [answer, setAnswer] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const load = () => getToday()
    .then(d => { setData(d); setResult(null); setAnswer(''); setError(''); })
    .catch(err => setError(err.message));
  useEffect(() => { load(); }, []);

  if (!data) return <p>{error || 'Loading…'}</p>;
  const done = new Set(data.guesses.map(g => g.prompt));
  const prompt = data.prompts.find(p => !done.has(p._id));
  const total = data.guesses.reduce((sum, g) => sum + g.altitude, result?.altitude ?? 0);

  async function submit(e) {
    e.preventDefault();
    if (result || !answer.trim()) return;
    try {
      setResult(await sendGuess(prompt._id, answer));
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section>
      <p>Altitude: {total} ft</p>
      {!prompt ? <p>Flight complete. Come back tomorrow.</p> : (
        <form onSubmit={submit}>
          <label>{prompt.text} <input value={answer} onChange={e => setAnswer(e.target.value)} disabled={!!result} /></label>
          {!result && <button>Lock in answer</button>}
        </form>
      )}
      {result && (
        <>
          <p>{result.correct ? `${result.answer}: +${result.altitude} ft` : 'Not on the list: 0 ft'}</p>
          <button onClick={load}>Continue</button>
        </>
      )}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
