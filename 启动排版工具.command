#!/bin/bash
export PATH="/opt/homebrew/bin:/usr/local/bin:$HOME/.local/bin:/usr/bin:/bin:/usr/sbin:/sbin:$PATH"
cd "$(dirname "$0")"
PORT="${PORT:-3456}"
URL="http://localhost:${PORT}"
HEALTH_URL="http://127.0.0.1:${PORT}/api/health"

if curl -sf "${HEALTH_URL}" >/dev/null 2>&1; then
  echo "Apple WeChat Studio 已在后台运行，正在打开浏览器..."
  open "${URL}"
  exit 0
fi

echo "正在启动 Apple WeChat Studio..."
mkdir -p .cache
nohup node server.mjs > .cache/server.log 2>&1 </dev/null &
echo $! > .cache/server.pid

for _ in $(seq 1 20); do
  if curl -sf "${HEALTH_URL}" >/dev/null 2>&1; then
    open "${URL}"
    echo "启动成功！浏览器已打开 ${URL}"
    exit 0
  fi
  sleep 0.2
done
open "${URL}"
