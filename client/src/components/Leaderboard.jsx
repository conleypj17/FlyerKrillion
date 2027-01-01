import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { getLeaderboards } from '../api.js';

// Reloads whenever the server says a score changed
export function useBoards(token) {
  const [boards, setBoards] = useState(null);
  useEffect(() => {
    const load = () => getLeaderboards().then(setBoards).catch(() => {});
    load();
    const socket = io({ auth: { token } });
    socket.on('leaderboard', load);
    return () => socket.disconnect();
  }, [token]);
  return boards;
}

const TABS = [['week', 'This Week'], ['all', 'All-Time'], ['day', 'Today']];
export const Dawg = () => <span className="dawg">🐶 Big Dawg</span>;

export default function Leaderboard({ boards }) {
  const [tab, setTab] = useState('week');
  if (!boards) return <section className="ticket" id="boards">Loading the leaderboards…</section>;
  const { rows, me } = boards[tab];
  const list = me && me.rank > rows.length ? [...rows, me] : rows;

  return (
    <section className="ticket" id="boards">
      <h2>Highest Flyers</h2>
      <div className="tabs">
        {TABS.map(([key, label]) => (
          <button key={key} className={`btn small ${tab === key ? '' : 'alt'}`} aria-pressed={tab === key}
            onClick={() => setTab(key)}>{label}</button>
        ))}
      </div>
      <ol className="board">
        {list.map(r => (
          <li key={r.username} className={`${r.rank === 1 ? 'first' : ''} ${r.you ? 'you' : ''}`}>
            <span>
              {r.rank === 1 ? '👑' : `${r.rank}.`} {r.username} {r.username === boards.bigDawg && <Dawg />}
            </span>
            <span><b>{r.total.toLocaleString()} ft</b>
              {tab !== 'day' && <small> · {r.flights} {r.flights === 1 ? 'flight' : 'flights'}, best {r.best.toLocaleString()}</small>}
            </span>
          </li>
        ))}
      </ol>
      {!list.length && <p>The runway’s empty. Finish a flight to claim the top spot.</p>}
      <small>Finished flights only. Weeks reset Monday, Eastern time. Ties go to fewer flights, then A to Z.</small>
    </section>
  );
}
