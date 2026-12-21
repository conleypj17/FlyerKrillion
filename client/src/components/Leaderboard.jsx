import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';

export default function Leaderboard({ token }) {
  const [rows, setRows] = useState([]);

  useEffect(() => {
    const socket = io({ auth: { token } });
    socket.on('leaderboard', setRows);
    return () => socket.disconnect();
  }, [token]);

  return (
    <section className="ticket">
      <h2>Today’s Highest Flyers</h2>
      <ol className="board">
        {rows.map(r => (
          <li key={r.username}><span>{r.username}</span><b>{r.total.toLocaleString()} ft</b></li>
        ))}
      </ol>
    </section>
  );
}
