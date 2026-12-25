@echo off
chcp 65001 >nul
cd /d "%~dp0"
git -c alias.publish="!sh publish.sh" publish
echo.
pause
