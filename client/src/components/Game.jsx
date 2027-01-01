import { useEffect, useRef, useState } from 'react';
import { getSuggestions, getToday, nextQuestion, sendGuess } from '../api.js';
import { FEEDBACK_EMAIL } from '../brand.js';
import { LEVELS, climbMs, levelOf } from '../levels.js';
import Recap from './Recap.jsx';
import Leaderboard, { Dawg, useBoards } from './Leaderboard.jsx';

const SECONDS = 30;

const Hud = ({ n, count, total }) => (
  <div className="hud">
    <span>Question {n} of {count}</span>
    <span>Altitude {total.toLocaleString()} ft</span>
  </div>
);

export default function Game({ token, onFly }) {
  const boards = useBoards(token);
  const [data, setData] = useState(null);
  const [phase, setPhase] = useState('home'); // home, takeoff, question, climbing, result, done
  const [question, setQuestion] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(SECONDS);
  const [answer, setAnswer] = useState('');
  const [notFound, setNotFound] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const sending = useRef(false);
  const inputRef = useRef(null);
  const [suggestions, setSuggestions] = useState([]);
  const [pick, setPick] = useState(0);
  const lastAsked = useRef(0);
  const accepted = useRef(false);

  function finish(guesses) {
    onFly(levelOf(Math.max(0, ...guesses.map(g => g.altitude))), true); // sky shows your best answer
    setPhase('done');
  }

  useEffect(() => {
    getToday().then(d => {
      setData(d);
      if (d.guesses.length >= d.count) finish(d.guesses);
    }).catch(err => setError(err.message));
  }, []);

  // Countdown for the open question
  useEffect(() => {
    if (phase !== 'question') return;
    const end = Date.now() + question.msLeft;
    const id = setInterval(
      () => setSecondsLeft(Math.max(0, Math.ceil((end - Date.now()) / 1000))), 200);
    return () => clearInterval(id);
  }, [phase, question]);

  // At zero, send whatever has been typed
  useEffect(() => {
    if (phase === 'question' && secondsLeft === 0) submit();
  }, [secondsLeft]);

  // After a short pause in typing, ask the server for typo fixes
  useEffect(() => {
    const ask = ++lastAsked.current;
    if (phase !== 'question' || answer.trim().length < 3 || accepted.current) {
      setSuggestions([]);
      return;
    }
    const id = setTimeout(async () => {
      try {
        const { suggestions: found } = await getSuggestions(question._id, answer);
        if (ask === lastAsked.current) { setSuggestions(found); setPick(0); }
      } catch {
        setSuggestions([]);
      }
    }, 300);
    return () => clearTimeout(id);
  }, [answer, phase]);

  function accept(text) {
    accepted.current = true;
    setAnswer(text);
    setSuggestions([]);
    setNotFound(false);
    inputRef.current?.focus();
  }

  // Enter or Tab fills the box with the highlighted suggestion; a second Enter submits
  function onKeyDown(e) {
    if (!suggestions.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      setPick(p => (p + (e.key === 'ArrowDown' ? 1 : -1) + suggestions.length) % suggestions.length);
    } else if (e.key === 'Enter' || e.key === 'Tab') {
      e.preventDefault();
      accept(suggestions[pick]);
    } else if (e.key === 'Escape') {
      setSuggestions([]);
    }
  }

  async function next() {
    try {
      const d = await nextQuestion();
      setData(old => ({ ...old, guesses: d.guesses }));
      if (!d.prompt) return finish(d.guesses);
      setQuestion({ ...d.prompt, msLeft: d.msLeft });
      setSecondsLeft(Math.ceil(d.msLeft / 1000));
      setAnswer('');
      accepted.current = false;
      setNotFound(false);
      setResult(null);
      setError('');
      sending.current = false;
      onFly(1);
      setPhase('question');
    } catch (err) {
      setError(err.message);
      setPhase('home');
    }
  }

  function start() {
    if (data.guesses.length) return next();
    setPhase('takeoff');
    setTimeout(next, 2500);
  }

  async function submit(e) {
    e?.preventDefault();
    if (phase !== 'question' || sending.current) return;
    if (e && !answer.trim()) return;
    sending.current = true;
    try {
      const r = await sendGuess(question._id, answer, accepted.current);
      if (r.notFound) { // not an answer: try again while time remains
        sending.current = false;
        if (secondsLeft === 0) return setTimeout(submit, 400); // clock skew: ask again
        setNotFound(true);
        inputRef.current?.select();
        return;
      }
      const level = levelOf(r.altitude);
      setResult(r);
      setData(old => ({ ...old, guesses: [...old.guesses, { prompt: question._id, altitude: r.altitude }] }));
      onFly(level);
      if (level >= 2) { // fly up through each level before showing the result
        setPhase('climbing');
        setTimeout(() => setPhase('result'), climbMs(level));
      } else {
        setPhase('result');
      }
    } catch (err) {
      sending.current = false;
      setError(err.message);
    }
  }

  if (phase === 'done') return <Recap boards={boards} />;
  if (!data) return <section className="ticket">{error || 'Loading…'}</section>;

  const answered = data.guesses.length;
  const total = data.guesses.reduce((sum, g) => sum + g.altitude, 0);

  if (phase === 'home') {
    return (
      <>
      <section className="ticket">
        {boards?.bigDawg && <p className="stand"><Dawg /> Top of the porch this week: <b>{boards.bigDawg}</b></p>}
        <h2>Today’s Flight Plan</h2>
        <p><b>{answered ? 'Your flight is still in the air.' : 'You haven’t flown today.'}</b> One official flight a day.</p>
        <ol className="rules">
          <li>{data.count} questions, {SECONDS} seconds each.</li>
          <li>Name something that fits. The rarer your answer, the higher you climb.</li>
          <li>Common answers barely clear the chapel. Rare ones break the clouds, and the rarest reach space.</li>
          <li>Not on the list? You can try again until the clock runs out, or you’ve been rolled.</li>
        </ol>
        <p className="note">
          Still in development! Send feedback or bugs to{' '}
          <a href={`mailto:${FEEDBACK_EMAIL}`}>{FEEDBACK_EMAIL}</a>.
        </p>
        {error && <p role="alert" className="error">{error}</p>}
        <button className="btn" onClick={start}>
          {answered ? `Resume flight (question ${answered + 1})` : 'Roll ’Yers!'}
        </button>
      </section>
      <Leaderboard boards={boards} />
      </>
    );
  }

  if (phase === 'takeoff') {
    return (
      <section className="ticket takeoff">
        <h2>Getting Ready for Takeoff<span className="dots" /></h2>
      </section>
    );
  }

  if (phase === 'question') {
    return (
      <section className="ticket">
        <Hud n={answered + 1} count={data.count} total={total} />
        <h2 className="q"><span className="num">{answered + 1}</span>{question.text}</h2>
        <div className={`timer ${secondsLeft <= 10 ? 'low' : ''}`}>
          <span className="clock" role="timer">{secondsLeft}</span>
          <div className="gauge"><i style={{ width: `${(secondsLeft / SECONDS) * 100}%` }} /></div>
        </div>
        <form onSubmit={submit}>
          <input ref={inputRef} autoFocus value={answer} placeholder="Type your answer"
            autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="send"
            onChange={e => { accepted.current = false; setAnswer(e.target.value); setNotFound(false); }}
            onKeyDown={onKeyDown} disabled={secondsLeft === 0} />
          {suggestions.length > 0 && secondsLeft > 0 && (
            <div className="suggest">
              <p className="hint">Did you mean… (tap, Enter or Tab to use)</p>
              <ul role="listbox" aria-label="Did you mean">
                {suggestions.map((s, i) => (
                  <li key={s} role="option" aria-selected={i === pick} className={i === pick ? 'on' : ''}
                    onMouseDown={e => { e.preventDefault(); accept(s); }}>{s}</li>
                ))}
              </ul>
            </div>
          )}
          <button className="btn">Lock it in</button>
        </form>
        {notFound && <p role="alert" className="error">Answer not found, try again</p>}
        {error && <p role="alert" className="error">{error}</p>}
      </section>
    );
  }

  if (phase === 'climbing') {
    return (
      <section className="ticket climb">
        <h2>{result.answer}</h2>
        <p>Climbing…</p>
      </section>
    );
  }

  const level = levelOf(result.altitude);
  const last = answered >= data.count;
  return (
    <section className={`ticket ${level >= 4 ? 'shake' : ''}`}>
      <Hud n={answered} count={data.count} total={total} />
      {result.altitude > 0 ? (
        <>
          <h2 className="banner pop" style={{ background: LEVELS[level].color, color: LEVELS[level].fg }}>{LEVELS[level].name}{level >= 3 ? '!' : ''}</h2>
          <p className="big">{result.answer}</p>
          <p className="gain">+{result.altitude} ft</p>
        </>
      ) : (
        <>
          <h2 className="banner pop" style={{ background: '#C8102E', color: '#fff' }}>You’ve been rolled.</h2>
          <p>Time ran out. Let’s take a nap and rally!</p>
        </>
      )}
      {result.funFact && <aside className="fact"><strong>Fun fact:</strong> {result.funFact}</aside>}
      <button className="btn" onClick={() => (last ? finish(data.guesses) : next())}>
        {last ? 'See my flight report' : 'Next question'}
      </button>
    </section>
  );
}
