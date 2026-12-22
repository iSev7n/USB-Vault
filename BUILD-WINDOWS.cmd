@echo off
cd /d "%~dp0"
call ENSURE-WINDOWS.cmd || (pause & exit /b 1)
call npm.cmd test || (pause & exit /b 1)
call npm.cmd run dist:win || (pause & exit /b 1)
echo Build output: %CD%\dist
pause
