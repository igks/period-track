#!/usr/bin/env bash
# Deploy the period-track SPA + API to /var/www/period-track.
# Served by nginx at period.igks-lab.my.id; API on port 3003 under PM2.
# Run as the app user (igks). Uses sudo only for /var/www/<app> dirs and nginx.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
APP="period-track"
PORT=3003
DOMAIN="period.igks-lab.my.id"
TARGET="/var/www/$APP"
PM2="${PM2_BIN:-/home/igks/.npm-global/bin/pm2}"
export PATH="$(dirname "$PM2"):$PATH"

log() { printf '==> %s\n' "$*"; }

cd "$ROOT"

log "build SPA (API base /api)"
VITE_API_BASE_URL=/api npm run build

log "build API"
(cd apps/api && npm run build)

log "prepare target $TARGET"
sudo mkdir -p "$TARGET/web" "$TARGET/api" "$TARGET/logs"
sudo chown -R igks:igks "$TARGET"

log "sync SPA -> $TARGET/web"
rsync -a --delete "$ROOT/dist/" "$TARGET/web/"

log "sync API -> $TARGET/api"
rsync -a --delete --exclude node_modules --exclude .env "$ROOT/apps/api/dist/" "$TARGET/api/dist/"
install -m 644 "$ROOT/apps/api/package.json" "$TARGET/api/package.json"

log "prune package.json to runtime deps"
(cd "$TARGET/api" && node -e "const fs=require('fs');const f='package.json';const p=JSON.parse(fs.readFileSync(f,'utf8'));delete p.devDependencies;p.scripts={start:'node dist/main.js'};fs.writeFileSync(f,JSON.stringify(p,null,2))")

ENV_CREATED=0
if [ ! -f "$TARGET/api/.env" ]; then
  install -m 600 "$ROOT/deploy/env.production.example" "$TARGET/api/.env"
  ENV_CREATED=1
fi

env_problem=0
for key in NODE_ENV PORT DB_HOST DB_PORT DB_USERNAME DB_PASSWORD DB_COLLECTION \
  JWT_ACCESS_SECRET JWT_REFRESH_SECRET JWT_ISSUER JWT_AUDIENCE CORS_ORIGINS; do
  if ! grep -qE "^${key}=.+" "$TARGET/api/.env"; then
    log "env missing: $key"
    env_problem=1
  fi
done
if grep -q 'change-me' "$TARGET/api/.env"; then
  log "env has placeholders (change-me)"
  env_problem=1
fi
if [ "$ENV_CREATED" = "1" ] || [ "$env_problem" = "1" ]; then
  log "complete $TARGET/api/.env (template: $ROOT/deploy/env.production.example), then re-run"
  exit 0
fi

log "install runtime deps"
(cd "$TARGET/api" && npm install --omit=dev --no-audit --no-fund)

log "run migrations"
(cd "$TARGET/api" && node --env-file=.env ./node_modules/typeorm/cli.js migration:run -d dist/database/data-source.js)

log "start/reload PM2 app $APP-api"
"$PM2" startOrReload "$ROOT/deploy/ecosystem.config.cjs" --only "$APP-api"
"$PM2" save

log "install nginx site $DOMAIN"
sudo install -m 644 "$ROOT/deploy/nginx/$DOMAIN.conf" "/etc/nginx/sites-available/$DOMAIN.conf"
sudo ln -sf "/etc/nginx/sites-available/$DOMAIN.conf" "/etc/nginx/sites-enabled/$DOMAIN.conf"
sudo nginx -t
sudo nginx -s reload

log "health check"
ok=0
for _ in 1 2 3 4 5; do
  if curl -fsS "http://127.0.0.1:$PORT/health" >/dev/null 2>&1; then ok=1; break; fi
  sleep 2
done
if [ "$ok" = "1" ]; then
  log "API healthy on :$PORT"
else
  log "WARNING: API health check failed; see $TARGET/logs/err.log"
fi

log "deployed: https://$DOMAIN"
