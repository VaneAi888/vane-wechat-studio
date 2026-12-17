@echo off
chcp 65001 >nul
echo 正在停止 Vane WeChat Studio 服务...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":3456" ^| findstr "LISTENING"') do (
  taskkill /F /PID %%a >nul 2>nul
)
echo 已处理完成。
timeout /t 2 >nul
