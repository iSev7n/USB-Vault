@echo off
cd /d "%~dp0"
call ENSURE-WINDOWS.cmd || (pause & exit /b 1)
call npm.cmd start
if errorlevel 1 pause
