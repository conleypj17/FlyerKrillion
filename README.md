# FlyerKrillion
A University of Dayton rare-answer trivia game (MongoDB, Express, React, Node).

## Run
    cp .env.example .env      # then set JWT_SECRET
    docker compose up --build
Open http://localhost:8080

## Deploy
Live: https://daytonflyerskrilly-fvcpcddzfkdmdtf9.westcentralus-01.azurewebsites.net

- **Image:** `conleypj17/patricks_repo:latest` (public Docker Hub repo)
  ```bash
  docker build -t conleypj17/patricks_repo:latest .
  docker push conleypj17/patricks_repo:latest

## CI/CD
Pushing to `main` automatically updates the live site:

```text
git push main  →  GitHub Actions  →  Docker Hub (:latest)  →  Webhook  →  Azure App Service restart
```

- **Workflow:** `.github/workflows/deploy.yml`
- **GitHub settings:**
  - Secret: `DOCKERHUB_TOKEN` (Docker Hub Read & Write access token)
  - Variable: `DOCKERHUB_USERNAME` (`conleypj17`)
- **Azure setup:** **Continuous deployment for the main container** enabled in **Deployment Center**, **SCM Basic Auth Publishing Credentials** set to **On** under **Configuration → General settings**, and the Azure **Webhook URL** added under Docker Hub → **Webhooks**.
- **Deploy changes:**
  ```bash
  git add .
  git commit -m "Describe your change"
  git push origin main
  ```

## Layout
    client/src/   App.jsx, api.js, components/
    server/       server.js, app.js, routing/, middleware/, models/, realtime/

## API
- POST /api/auth/register, /api/auth/login  { username, password } -> { token }
- GET  /api/game/today   (Bearer token) -> { prompts, guesses }
- POST /api/game/guess   (Bearer token) { promptId, answer } -> { correct, answer?, altitude }
- Socket.IO event "leaderboard" (token in handshake auth)

## Not built yet
Admin question entry, login rate limiting, visual design.

## TEST DEPLOYMENT
this is testing the CI/CD pipeline
