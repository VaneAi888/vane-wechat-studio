@echo off
chcp 65001 >nul
cd /d "%~dp0"
set PORT=3456
set URL=http://localhost:%PORT%

where node >nul 2>nul
if errorlevel 1 (
  echo [错误] 未检测到 Node.js，请先前往 https://nodejs.org 安装 Node.js 20+。
  pause
  exit /b 1
)

echo 正在启动 Vane WeChat Studio...
start "" "%URL%"
node server.mjs
pause
