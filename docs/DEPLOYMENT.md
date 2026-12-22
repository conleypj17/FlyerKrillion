# Deployment Summary: Node.js/Express Monorepo to Azure App Service

**Live URL:** `https://daytonflyerskrilly-fvcpcddzfkdmdtf9.westcentralus-01.azurewebsites.net`  
**Stack:** Node.js (v24.11.0), Express 5, Mongoose, Docker, Azure App Service, MongoDB Atlas

---

## 1. Docker Hub Image Setup
* Built and pushed the container image to Docker Hub: `conleypj17/patricks_repo:latest`.
* **Fix applied:** Changed the Docker Hub repository visibility from **Private** to **Public** so Azure App Service could pull the image without authentication failures.

## 2. Azure App Service Configuration
* Configured **Deployment Center → Settings** to pull from Docker Hub:
  * **Image:** `conleypj17/patricks_repo`
  * **Tag:** `latest`
  * **Registry URL:** `https://index.docker.io` (auto-handled when Docker Hub is selected as the source)
* Added required variables under **Settings → Environment variables → App settings** (leaving **Deployment slot setting** unchecked):
  * `MONGO_URI`: MongoDB Atlas `mongodb+srv://...` connection string (fixed initial `MongooseError: The uri parameter to openUri() must be a string, got "undefined"`).
  * `WEBSITES_PORT`: `3000` (tells Azure which port the Express container listens on).
  * `WEBSITES_ENABLE_APP_SERVICE_STORAGE`: `false` (Azure default for custom containers).
* Performed **Apply → Confirm** and restarted the App Service to load the fresh configuration.

## 3. MongoDB Atlas Setup
* Created a free **M0** cluster hosted on **Azure** in a nearby region for lowest latency.
* Selected **Connect → Drivers → Node.js** to obtain the `mongodb+srv://` connection string.
* **Fix applied:** Added `0.0.0.0/0` (Allow Access from Anywhere) under **Security → Network Access** to resolve the `ERR_SSL_TLSV1_ALERT_INTERNAL_ERROR` / TLS handshake drop caused by Atlas blocking Azure's outbound IP.

---

## 4. Next Steps (Security Hardening)

### Set a Strong Database User Password
1. In **MongoDB Atlas → Security → Database Access**, edit your database user (or create a new one with **Read and write to any database**).
2. Set a strong password using **letters and numbers only** (avoid unencoded special characters like `@`, `:`, `/`, `?`, `#`, or `%` that can break the URI).
3. Update `MONGO_URI` in **Azure → Settings → Environment variables** with the new password, then click **Apply → Confirm**.
4. *(Note: This does not affect visitors—only your backend server uses this password to connect to Atlas.)*

### Replace `0.0.0.0/0` with Azure Outbound IPs
1. In **Azure Portal**, open your **daytonflyerskrilly** App Service.
2. Go to **Settings → Networking → Outbound addresses** (or **Settings → Properties → Outbound IP Addresses**) and copy the listed IPs.
3. In **MongoDB Atlas → Security → Network Access**, add each of those Azure IP addresses.
4. Once they show as **Active**, delete the `0.0.0.0/0` entry and confirm your live site still loads.
