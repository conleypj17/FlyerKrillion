import { useState } from 'react';
import { authenticate } from '../api.js';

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
    <form onSubmit={submit}>
      <label>Username <input name="username" autoComplete="username" required /></label>
      <label>Password <input name="password" type="password" required /></label>
      <button value="login">Log in</button>
      <button value="register">Create account</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
