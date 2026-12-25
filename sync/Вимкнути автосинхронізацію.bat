@echo off
chcp 65001 >nul
cd /d "%~dp0"
powershell -NoProfile -Command "Unregister-ScheduledTask -TaskName 'echoji07 site sync' -Confirm:$false -ErrorAction Stop"
if errorlevel 1 (type msg-error.txt) else (type msg-off.txt)
echo.
pause
