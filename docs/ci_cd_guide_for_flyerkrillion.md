# CI/CD Guide: FlyerKrillion

CI/CD (Continuous Integration / Continuous Deployment) automates building your Docker image, pushing it to Docker Hub, and restarting your Azure App Service whenever you push code to GitHub.

---

## What the Pipeline Looks Like

1. **You push code** to the `main` branch on GitHub.
2. **GitHub Actions (CI)** automatically checks out your repo, logs in to Docker Hub, builds your Docker image, and pushes `conleypj17/patricks_repo:latest`.
3. **Azure App Service (CD)** pulls the updated image and restarts your app at `https://daytonflyerskrilly-fvcpcddzfkdmdtf9.westcentralus-01.azurewebsites.net`.

---

## 1. Everyday Commands (You Run Locally)

Once CI/CD is set up, your normal workflow is just Git commands—you no longer need to run `docker build` or `docker push` manually:

```bash
# Check what files you changed
git status

# Stage your changes
git add .

# Commit with a short message
git commit -m "Describe your change"

# Push to GitHub (triggers the CI/CD pipeline automatically)
git push origin main
```

If you want to **test changes locally** with Docker before pushing:

```bash
# Build and run your local docker-compose stack
docker compose up --build

# Stop local containers when done
docker compose down
```

If you ever need to **manually build and push** to Docker Hub:

```bash
docker login
docker build -t conleypj17/patricks_repo:latest .
docker push conleypj17/patricks_repo:latest
```

---

## 2. One-Time GitHub Setup

### A. Add Docker Hub Secrets in GitHub
1. Go to your GitHub repository → **Settings → Secrets and variables → Actions**.
2. Click **New repository secret** and add:
   - `DOCKERHUB_USERNAME`: `conleypj17`
   - `DOCKERHUB_TOKEN`: A **Docker Hub Access Token** (created in Docker Hub → **Account Settings → Security → New Access Token**, with *Read & Write* permissions).

### B. Add the GitHub Actions Workflow File
Create `.github/workflows/deploy.yml` in your repo:

```yaml
name: Build and Push Docker Image

on:
  push:
    branches:
      - main

jobs:
  build-and-push:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Log in to Docker Hub
        uses: docker/login-action@v3
        with:
          username: ${{ secrets.DOCKERHUB_USERNAME }}
          password: ${{ secrets.DOCKERHUB_TOKEN }}

      - name: Build and push Docker image
        uses: docker/build-push-action@v5
        with:
          context: .
          push: true
          tags: conleypj17/patricks_repo:latest
```

Commit and push that file to GitHub:

```bash
git add .github/workflows/deploy.yml
git commit -m "Add CI/CD workflow for Docker Hub"
git push origin main
```

---

## 3. One-Time Azure Setup (Auto-Restart on Push)

1. In the **Azure Portal**, open your **daytonflyerskrilly** App Service.
2. Go to **Deployment → Deployment Center**.
3. Turn **Continuous deployment** to **On**.
4. Click **Save**.

Azure will give you a **Webhook URL** and automatically watch `conleypj17/patricks_repo:latest`—whenever GitHub Actions pushes a new image, Azure pulls it and restarts your container.

---

## 4. Monitoring a Deployment

- **GitHub:** Go to the **Actions** tab in your repo to watch the Docker build & push succeed or fail.
- **Azure:** Go to **Monitoring → Log stream** (newest logs at the bottom) to confirm the restarted container connects to MongoDB Atlas and starts cleanly.