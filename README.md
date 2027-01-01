# FlyerKrillion
A University of Dayton rare-answer trivia game (MongoDB, Express, React, Node).

## Run
    cp .env.example .env      # then set JWT_SECRET
    docker compose up --build
Open http://localhost:3000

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

## Editing questions
Questions live in `server/data/questions.json`. Each one looks like this:

```json
{
  "id": "geo-example",
  "category": "geography",
  "ignore": ["state"],
  "question": "Name a ...",
  "source": "Official page used to check the list",
  "answers": {
    "common": ["Name|alias|another alias"],
    "medium": [],
    "rare": [],
    "one_in_a_krillion": [],
    "fun_fact": "One short fact."
  }
}
```

- `id`: unique, and never change it once released.
- `category`: `ud`, `college`, `screen`, `geography`, `music` or `sports`. Each day uses 2 `ud` and 1 of each other.
- `ignore` (optional): filler words dropped before matching, so "premed major" matches "Pre-Med".
- Capitals, spaces and punctuation are ignored, so no aliases are needed for those.
- Use closed lists with an official source.

## Validating questions
Run this from the repo root before every push (needs Node, no install or database):

    node server/validate.js

It checks for:
- missing or repeated ids and question text
- unknown categories or tiers
- a missing fun fact or common answer
- anything other than exactly one moonshot (`one_in_a_krillion`) answer
- blank answers, or two answers or aliases that match each other

`OK: N questions` means it passed. Otherwise every problem is listed with its question id. For example, `"Dayton|UD" repeats "UD"` means two entries in that question match, so remove or merge one.

"under two weeks" is only a note that a category will repeat soon. It does not fail the check.

The validator does not check that answers are factually correct or that a list is complete.

GitHub Actions runs it on pull requests and pushes to `main`. If it fails, no image is built.

## Finding missing answers
Rejected guesses are counted in the database. To list the top 100 locally while the app is running:

    docker compose exec server npm run misses

Add the real answers as aliases or new entries, then validate again.

## Daily rules and leaderboards
Each account gets one round per day. Days roll over at midnight Eastern and weeks start Monday. Leaderboards count finished rounds only and rank by total feet, then fewer flights, then username. "Big Dawg" is whoever is first this week.

## Tests
    cd server
    npm install
    npm test

The unit tests need nothing else. The API test also needs a throwaway MongoDB, or it is skipped:

    docker run --rm -d -p 27017:27017 mongo:7
    TEST_MONGO_URI=mongodb://localhost:27017 npm test

In PowerShell, run `$env:TEST_MONGO_URI="mongodb://localhost:27017"` and then `npm test`.

## Usage tracking
Events are saved in the `events` collection of the `rareflyer_analytics` database (override with `ANALYTICS_DB`).

| Event | When |
|---|---|
| `signup`, `login` | Account created, password login |
| `round_start`, `round_finish` | First and last question of a day (`finish` has `total` and `seconds`) |
| `question_shown` | A question's clock starts |
| `guess` | An answer, with `text`, `correct`, `seconds`, `usedSuggestion` |
| `timeout` | A question ended with no answer |

Set `DEPLOYMENT_NAME` (for example `prod` or `staging`) on each server and filter charts by it. The database user needs write access to the analytics database.

In Atlas Charts, add `events` as a data source. For daily players, filter `type` to `round_start`, put `day` on the X axis and count unique `user` values on the Y axis.

## Layout
    client/src/   App.jsx, api.js, components/
    server/       server.js, app.js, routing/, middleware/, models/, realtime/, data/
