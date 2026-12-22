@echo off
cd /d "%~dp0"
echo Review updates on a disposable source copy. This changes package.json and package-lock.json.
choice /M "Continue with stable registry releases and audit fixes"
if errorlevel 2 exit /b 1
call npm.cmd install --save-dev --save-exact electron@latest electron-builder@latest --ignore-scripts || exit /b 1
call npm.cmd audit fix --ignore-scripts || exit /b 1
call npm.cmd audit --audit-level=moderate || exit /b 1
echo Audit passed. Review lockfile changes and run ENSURE-WINDOWS.cmd, then npm.cmd test.
pause
