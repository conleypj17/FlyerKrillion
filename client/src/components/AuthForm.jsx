import { useState } from 'react';
import { authenticate } from '../api.js';
import { hideIfMissing } from '../brand.js';

export default function AuthForm({ onAuth }) {
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    const mode = e.nativeEvent.submitter.value;
    const { username, password } = Object.fromEntries(new FormData(e.target));
    try {
      onAuth((await authenticate(mode, username, password)).token);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="ticket auth">
      <img className="rudy" src="/rudy.png" alt="Rudy Flyer" onError={hideIfMissing} />
      <div>
        <h2>Check in for today’s flight</h2>
        <p>Log in or create an account to board.</p>
        <form onSubmit={submit}>
          <label>Username <input name="username" autoComplete="username" autoCapitalize="none" autoCorrect="off" required /></label>
          <label>Password <input name="password" type="password" autoComplete="current-password" required /></label>
          <div className="actions">
            <button className="btn" value="login">Log in</button>
            <button className="btn alt" value="register">Create account</button>
          </div>
          {error && <p role="alert" className="error">{error}</p>}
        </form>
      </div>
    </section>
  );
}
