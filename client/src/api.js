export const getToken = () => localStorage.getItem('token');
export function logout() {
  localStorage.removeItem('token');
  location.reload();
}

async function request(path, body) {
  const res = await fetch(`/api${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
    body: body && JSON.stringify(body)
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && !path.startsWith('/auth')) logout();
  if (!res.ok) throw new Error(data.error || 'Request failed. Try again.');
  return data;
}

export const authenticate = (mode, username, password) => request(`/auth/${mode}`, { username, password });
export const getToday = () => request('/game/today');
export const nextQuestion = () => request('/game/next', {});
export const sendGuess = (promptId, answer, usedSuggestion) =>
  request('/game/guess', { promptId, answer, usedSuggestion });
export const getLeaderboards = () => request('/game/leaderboards');
export const getRecap = () => request('/game/recap');
export const getSuggestions = (promptId, text) => request('/game/suggest', { promptId, text });
