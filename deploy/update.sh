#!/usr/bin/env bash
# Cập nhật web lên bản mới nhất trên GitHub: bash /var/www/thiepmungonline/deploy/update.sh
set -euo pipefail
cd /var/www/thiepmungonline
git pull --ff-only
npm ci --no-audit --no-fund
NODE_OPTIONS="--max-old-space-size=1536" npm run build
pm2 reload thiepmungonline --update-env
echo "Đã cập nhật lên $(git log -1 --format='%h %s')"
