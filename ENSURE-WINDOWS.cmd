@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Install Node.js 22 LTS first. & exit /b 1)
node -e "const p=require('./package-lock.json').packages;for(const n of ['electron','electron-builder'])if(require(n+'/package.json').version!==p['node_modules/'+n].version)process.exit(1)" >nul 2>nul
if errorlevel 1 call npm.cmd ci --foreground-scripts || exit /b 1
call :verify
if not errorlevel 1 exit /b 0
echo Electron incomplete. Running verified Windows extraction repair.
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File "%~dp0REPAIR-ELECTRON.ps1" || exit /b 1
call :verify
exit /b %errorlevel%
:verify
if not exist node_modules\electron\dist\electron.exe exit /b 1
if not exist node_modules\electron\path.txt exit /b 1
call node_modules\.bin\electron.cmd --version
exit /b %errorlevel%
