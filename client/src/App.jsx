import { useState } from 'react';
import { getToken, logout } from './api.js';
import { NAME, TAGLINE, hideIfMissing } from './brand.js';
import { LEVELS } from './levels.js';
import { useClimb } from './useClimb.js';
import Scene from './components/Scene.jsx';
import AuthForm from './components/AuthForm.jsx';
import Game from './components/Game.jsx';

export default function App() {
  const [token, setToken] = useState(getToken);
  const [sky, setSky] = useState({ level: 1, pulse: 0, instant: false });
  const fly = (level, instant = false) => setSky(s => ({ level, pulse: s.pulse + 1, instant }));
  const { shown, label } = useClimb(sky.level, sky.instant);

  function onAuth(t) {
    localStorage.setItem('token', t);
    setToken(t);
  }

  return (
    <>
      <Scene level={shown} arrived={shown === sky.level} rising={!!label} pulse={sky.pulse} />
      {label && (
        <div key={label} className="levelLabel" style={{ background: LEVELS[label].color, color: LEVELS[label].fg }}>
          {LEVELS[label].name}
        </div>
      )}
      <div className="app">
        <header className="masthead">
          <img className="logo" src="/dayton-logo.png" alt="" onError={hideIfMissing} />
          <div>
            <h1>{NAME}</h1>
            <p>{TAGLINE}</p>
          </div>
          {token && <button className="btn small alt" onClick={logout}>Log out</button>}
        </header>
        {token ? <Game token={token} onFly={fly} /> : <AuthForm onAuth={onAuth} />}
      </div>
    </>
  );
}
