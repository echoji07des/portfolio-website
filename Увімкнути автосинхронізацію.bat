@echo off
chcp 65001 >nul
cd /d "%~dp0"
powershell -NoProfile -Command "$q=[string][char]34; $p=Join-Path (Get-Location).Path 'sync\auto-sync.vbs'; $a=New-ScheduledTaskAction -Execute 'wscript.exe' -Argument ($q+$p+$q); $t=New-ScheduledTaskTrigger -Once -At (Get-Date) -RepetitionInterval (New-TimeSpan -Minutes 5); $s=New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable -MultipleInstances IgnoreNew -ExecutionTimeLimit (New-TimeSpan -Minutes 15); Register-ScheduledTask -TaskName 'echoji07 site sync' -Action $a -Trigger $t -Settings $s -Force -ErrorAction Stop | Out-Null; Start-ScheduledTask -TaskName 'echoji07 site sync'"
if errorlevel 1 (type sync\msg-error.txt) else (type sync\msg-on.txt)
echo.
pause
