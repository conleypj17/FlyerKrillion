# Rare Flyer
A University of Dayton rare-answer trivia game (MongoDB, Express, React, Node).

## Run
    cp .env.example .env      # then set JWT_SECRET
    docker compose up --build
Open http://localhost:8080

## Layout
    client/src/   App.jsx, api.js, components/
    server/       server.js, app.js, routing/, middleware/, models/, realtime/

## API
- POST /api/auth/register, /api/auth/login  { username, password } -> { token }
- GET  /api/game/today   (Bearer token) -> { prompts, guesses }
- POST /api/game/guess   (Bearer token) { promptId, answer } -> { correct, answer?, altitude }
- Socket.IO event "leaderboard" (token in handshake auth)

## Not built yet
Timer, admin question entry, login rate limiting, visual design.
