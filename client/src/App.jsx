import { useState } from 'react';
import { getToken, logout } from './api.js';
import AuthForm from './components/AuthForm.jsx';
import Game from './components/Game.jsx';
import Leaderboard from './components/Leaderboard.jsx';

// Plain placeholder UI until the real design
export default function App() {
  const [token, setToken] = useState(getToken);

  function onAuth(t) {
    localStorage.setItem('token', t);
    setToken(t);
  }

  return (
    <main>
      <h1>Rare Flyer</h1>
      {!token ? <AuthForm onAuth={onAuth} /> : (
        <>
          <button onClick={logout}>Log out</button>
          <Game />
          <Leaderboard token={token} />
        </>
      )}
    </main>
  );
}
