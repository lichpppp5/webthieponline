#!/usr/bin/env bash
# Cài ThiepMungOnline lên VPS Ubuntu (chạy song song web khác đang có, KHÔNG đụng tới cấu hình cũ).
# Chạy bằng root:   bash /var/www/thiepmungonline/deploy/setup-vps.sh
# Chạy lại bao nhiêu lần cũng được (lần sau chỉ cập nhật).
set -euo pipefail

DOMAIN="thiepmungonline.net"
APP_DIR="/var/www/thiepmungonline"
PORT=3020                       # web cũ đang dùng 3010, web này dùng 3020
REPO="https://github.com/lichpppp5/webthieponline.git"
NAME="thiepmungonline"
CERT_EMAIL="${CERT_EMAIL:-}"    # email nhận cảnh báo SSL, ví dụ: CERT_EMAIL=ban@gmail.com bash setup-vps.sh

say() { printf "\n\033[1;35m== %s\033[0m\n" "$*"; }

say "1/7 Bộ nhớ ảo (swap 2 GB) để build được trên VPS 1 GB RAM"
if ! swapon --show | grep -q .; then
  fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile >/dev/null && swapon /swapfile
  grep -q '^/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
  sysctl -w vm.swappiness=10 >/dev/null
  echo "Đã thêm swap 2 GB."
else
  echo "Đã có swap, bỏ qua."
fi

say "2/7 PM2 (giữ web chạy và tự bật lại khi khởi động máy)"
command -v pm2 >/dev/null || npm install -g pm2

say "3/7 Lấy mã nguồn từ GitHub"
if [ -d "$APP_DIR/.git" ]; then git -C "$APP_DIR" pull --ff-only; else git clone "$REPO" "$APP_DIR"; fi
cd "$APP_DIR"

if [ ! -f .env.production ]; then
  cp .env.example .env.production
  sed -i "s#^NEXT_PUBLIC_SITE_URL=.*#NEXT_PUBLIC_SITE_URL=https://$DOMAIN#" .env.production
  chmod 600 .env.production
  echo
  echo ">>> Đã tạo $APP_DIR/.env.production. Hãy điền khoá Supabase, CRON_SECRET... (nano $APP_DIR/.env.production)"
  echo ">>> rồi chạy lại: bash $APP_DIR/deploy/setup-vps.sh"
  exit 0
fi

say "4/7 Cài thư viện và build (1 CPU nên mất khoảng 5–10 phút)"
npm ci --no-audit --no-fund
NODE_OPTIONS="--max-old-space-size=1536" npm run build

say "5/7 Chạy web bằng PM2 ở cổng $PORT"
if pm2 describe "$NAME" >/dev/null 2>&1; then
  pm2 reload "$NAME" --update-env
else
  PORT=$PORT pm2 start npm --name "$NAME" --max-memory-restart 450M -- start -- -p "$PORT" -H 127.0.0.1
fi
pm2 save
systemctl is-enabled pm2-root >/dev/null 2>&1 || pm2 startup systemd -u root --hp /root >/dev/null

say "6/7 Nginx: thêm cấu hình riêng cho $DOMAIN (cấu hình web cũ giữ nguyên)"
CONF="/etc/nginx/sites-available/$NAME"
if [ ! -f "$CONF" ]; then
  sed "s/__DOMAIN__/$DOMAIN/g; s/__PORT__/$PORT/g" "$APP_DIR/deploy/nginx.conf" > "$CONF"
  ln -sf "$CONF" "/etc/nginx/sites-enabled/$NAME"
fi
nginx -t && systemctl reload nginx

say "7/7 HTTPS miễn phí (Let's Encrypt) và việc chạy hằng ngày"
IP=$(curl -s4 https://api.ipify.org || true)
DNS=$(getent ahostsv4 "$DOMAIN" | awk 'NR==1{print $1}' || true)
if [ -n "$IP" ] && [ "$IP" = "$DNS" ]; then
  command -v certbot >/dev/null || { apt-get update -qq && apt-get install -y -qq certbot python3-certbot-nginx; }
  if [ -n "$CERT_EMAIL" ]; then EM=(-m "$CERT_EMAIL"); else EM=(--register-unsafely-without-email); fi
  DOMS=(-d "$DOMAIN")
  [ "$(getent ahostsv4 "www.$DOMAIN" | awk 'NR==1{print $1}')" = "$IP" ] && DOMS+=(-d "www.$DOMAIN")
  certbot --nginx "${DOMS[@]}" "${EM[@]}" --agree-tos --redirect -n
else
  echo "Tên miền $DOMAIN chưa trỏ về VPS này ($IP, đang là: ${DNS:-chưa có}). Trỏ bản ghi A về $IP rồi chạy lại script để bật HTTPS."
fi

# Hết hạn gói mỗi ngày lúc 08:00 (thay cho Vercel Cron)
SECRET=$(grep -E '^CRON_SECRET=' .env.production | cut -d= -f2- || true)
if [ -n "$SECRET" ]; then
  LINE="0 8 * * * curl -fsS -H 'Authorization: Bearer $SECRET' http://127.0.0.1:$PORT/api/cron/het-han >/dev/null 2>&1"
  ( (crontab -l 2>/dev/null || true) | (grep -v '/api/cron/het-han' || true); echo "$LINE" ) | crontab -
  echo "Đã đặt lịch chạy hằng ngày."
else
  echo "Chưa có CRON_SECRET trong .env.production nên chưa đặt lịch hết hạn gói."
fi

say "Xong. Kiểm tra: curl -I http://127.0.0.1:$PORT  ·  pm2 logs $NAME"
