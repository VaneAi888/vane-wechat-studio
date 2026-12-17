#!/bin/bash
cd "$(dirname "$0")"
if [ -f .cache/server.pid ]; then
  PID="$(cat .cache/server.pid)"
  if kill -0 "$PID" 2>/dev/null; then
    kill "$PID"
    echo "已停止 Apple WeChat Studio 后台服务 (PID: $PID)"
  else
    echo "后台服务未在运行"
  fi
  rm -f .cache/server.pid
else
  pkill -f "公众号排版/server.mjs" 2>/dev/null && echo "已停止后台服务" || echo "未检测到运行中的排版工具服务"
fi
