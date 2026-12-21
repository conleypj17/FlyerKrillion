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
    <section>
      <h2>Today’s highest flyers</h2>
      <ol>{rows.map(r => <li key={r.username}>{r.username}: {r.total} ft</li>)}</ol>
    </section>
  );
}
