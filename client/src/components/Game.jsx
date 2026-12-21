import { useEffect, useRef, useState } from 'react';
import { getToday, nextQuestion, sendGuess } from '../api.js';

export default function Game() {
  const [data, setData] = useState(null);
  const [question, setQuestion] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [answer, setAnswer] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const sending = useRef(false);

  useEffect(() => {
    getToday().then(setData).catch(err => setError(err.message));
  }, []);

  // Countdown for the open question
  useEffect(() => {
    if (!question || result) return;
    const end = Date.now() + question.msLeft;
    const id = setInterval(
      () => setSecondsLeft(Math.max(0, Math.ceil((end - Date.now()) / 1000))), 200);
    return () => clearInterval(id);
  }, [question, result]);

  // At zero, send whatever has been typed
  useEffect(() => {
    if (secondsLeft === 0) submit();
  }, [secondsLeft]);

  async function next() {
    try {
      const d = await nextQuestion();
      setData(old => ({ ...old, guesses: d.guesses }));
      setQuestion(d.prompt ? { ...d.prompt, msLeft: d.msLeft } : null);
      setSecondsLeft(Math.ceil((d.msLeft ?? 30000) / 1000));
      setAnswer('');
      setResult(null);
      setError('');
      sending.current = false;
    } catch (err) {
      setError(err.message);
    }
  }

  async function submit(e) {
    e?.preventDefault();
    if (!question || sending.current) return;
    if (e && !answer.trim()) return;
    sending.current = true;
    try {
      const r = await sendGuess(question._id, answer);
      setResult(r);
      setData(old => ({ ...old, guesses: [...old.guesses, { prompt: question._id, altitude: r.altitude }] }));
      setError('');
    } catch (err) {
      sending.current = false;
      setError(err.message);
    }
  }

  if (!data) return <p>{error || 'Loading…'}</p>;
  const answered = data.guesses.length;
  const total = data.guesses.reduce((sum, g) => sum + g.altitude, 0);
  const finished = answered >= data.count;
  const open = question && !result;

  return (
    <section>
      <p>Altitude: {total} ft</p>
      {question && (
        <form onSubmit={submit}>
          <p>Question {result ? answered : answered + 1} of {data.count}</p>
          {open && <p role="timer">{secondsLeft} seconds left</p>}
          <label>{question.text} <input key={question._id} autoFocus value={answer}
            onChange={e => setAnswer(e.target.value)} disabled={!open || secondsLeft === 0} /></label>
          {open && <button>Lock in answer</button>}
        </form>
      )}
      {result && (
        <p>{result.correct ? `${result.answer}: +${result.altitude} ft`
          : result.timedOut ? 'Time ran out: 0 ft' : 'Not on the list: 0 ft'}</p>
      )}
      {!open && !finished && (
        <button onClick={next}>{answered ? 'Next question' : 'Start the 30-second clock'}</button>
      )}
      {finished && <p>Flight complete. Come back tomorrow.</p>}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
