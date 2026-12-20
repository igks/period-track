# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Deployment

Self-contained deploy of the SPA (Vite build) and API (NestJS) under
`/var/www/period-track`, served by nginx at `period.igks-lab.my.id`, with the API
on port **3003** managed by PM2.

| Item | Value |
|------|-------|
| Domain | `period.igks-lab.my.id` |
| API port | `3003` (after cms 3000, tas 3001, clipper 3002) |
| Target | `/var/www/period-track/{web,api,logs}` |
| PM2 app | `period-track-api` |
| SPA → API | same origin `/api` → nginx proxy `127.0.0.1:3003` |

Deploy files:

- `deploy/deploy.sh` — build, sync, install, migrate, PM2, nginx, health check.
- `deploy/ecosystem.config.cjs` — PM2 definition (`cwd /var/www/period-track/api`).
- `deploy/nginx/period.igks-lab.my.id.conf` — static SPA + `/api/` proxy.
- `deploy/env.production.example` — prod API env template.

### Prerequisites

- DNS: `period.igks-lab.my.id` points to this host; TLS terminated at the edge
  (as with the other `*.igks-lab.my.id` sites) or added via certbot.
- PM2 running as `igks` (`/home/igks/.npm-global/bin/pm2`), nginx installed.
- Port `3003` free.
- Prod database restored (backup/restore) or reachable for migrations.

### One-time setup

1. Check the production SPA API base (safe to commit, no secrets) — repo root
   `.env.production`:
   ```
   VITE_API_BASE_URL=/api
   ```
   (`api.js` also falls back to `/api` for any `localhost` URL, and the deploy
   script builds with `VITE_API_BASE_URL=/api`, so this is belt-and-suspenders.)
2. Make the deploy script executable (or run it with `bash`):
   ```bash
   chmod +x deploy/deploy.sh
   ```
3. Run the deploy once. It creates `/var/www/period-track/api/.env` from
   `deploy/env.production.example` and exits:
   ```bash
   bash deploy/deploy.sh
   ```
4. Fill `/var/www/period-track/api/.env` (never commit it):
   ```
   NODE_ENV=production
   PORT=3003

   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_USERNAME=<prod-db-user>
   DB_PASSWORD=<prod-db-password>
   DB_COLLECTION=<prod-db-name>

   JWT_ACCESS_SECRET=<openssl rand -base64 48>
   JWT_REFRESH_SECRET=<openssl rand -base64 48>
   JWT_ACCESS_TTL=15m
   JWT_ISSUER=period-track
   JWT_AUDIENCE=period-track-web

   CORS_ORIGINS=https://period.igks-lab.my.id
   TRUST_PROXY=loopback

   LOG_LEVEL=info
   LOG_PROVIDER=console
   ```

   Production env validation requires explicit `CORS_ORIGINS` (no `*`),
   `JWT_ISSUER`, and `JWT_AUDIENCE`; both JWT secrets must be ≥ 32 bytes and
   differ. Other validated variables (DB pool/retry, cache, uploads, password
   hashing, registration) have safe defaults — see
   `deploy/env.production.example` for the full list. The deploy script stops
   early if any required key is missing or still `change-me`.

### Deploy

```bash
bash deploy/deploy.sh
```

The script:

1. Builds the SPA with `VITE_API_BASE_URL=/api` and the API (`nest build`).
2. Syncs `dist/` → `/var/www/period-track/web` and `apps/api/dist/` → `.../api/dist`.
3. Prunes `devDependencies` from the target `package.json` (npm 10 can crash
   resolving devDependency peer sets even with `--omit=dev`) and installs runtime
   deps.
4. Runs migrations (no-op if the DB restore already has them).
5. `pm2 startOrReload` + `pm2 save`.
6. Installs/reloads the nginx site, then health-checks `127.0.0.1:3003/health`.

Re-running is idempotent; the target `.env` is never overwritten.

### Verify

```bash
ss -tlnp | grep :3003
curl -fsS http://127.0.0.1:3003/health
curl -fsS https://period.igks-lab.my.id/api/health
bash -lc 'pm2 list'
```

- `https://period.igks-lab.my.id/` serves the SPA (assets 200).
- Login works and **reloading keeps the session** (refresh cookie over HTTPS).
- The owner account sees its period data; summary/detail render.
- `GET /api/periods` does not leak `user`/`password_hash`.
- Logs: `/var/www/period-track/logs/{out,err}.log`.

### Notes

- Keep the trailing slash in nginx `proxy_pass http://127.0.0.1:3003/;` so `/api`
  is stripped (`/api/auth` → `/auth`).
- `NODE_ENV=production` sets a `Secure` refresh cookie; the site must be reached
  over HTTPS at the edge or sessions will not persist.
- If the DB was restored from a dump, `migration:run` is a no-op; on an empty DB
  it creates the schema (init migration).
- Rollback: restore the DB backup, redeploy the previous git revision, then
  `pm2 reload period-track-api`; the nginx change is a single symlink to revert.

