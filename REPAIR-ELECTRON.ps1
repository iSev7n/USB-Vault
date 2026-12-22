# Optional recovery for the pinned Windows x64 Electron binary. Normal launch does not run this script.
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$version = (Get-Content .\node_modules\electron\package.json -Raw | ConvertFrom-Json).version
$locked = node -p "require('./package-lock.json').packages['node_modules/electron'].version"
if ($version -ne $locked -or $version -notmatch '^\d+\.\d+\.\d+$') { throw 'Electron version does not match lockfile.' }
if ($env:PROCESSOR_ARCHITECTURE -ne 'AMD64' -and $env:PROCESSOR_ARCHITEW6432 -ne 'AMD64') { throw 'This repair is only for Windows x64.' }
$name = "electron-v$version-win32-x64.zip"
$url = "https://github.com/electron/electron/releases/download/v$version"
$tmp = Join-Path ([System.IO.Path]::GetTempPath()) ('usbvault-electron-' + [guid]::NewGuid())
New-Item -ItemType Directory -Path $tmp | Out-Null
try {
    Invoke-WebRequest -UseBasicParsing -Uri "$url/SHASUMS256.txt" -OutFile (Join-Path $tmp 'SHASUMS256.txt')
    $line = Get-Content (Join-Path $tmp 'SHASUMS256.txt') | Where-Object { $_ -match ('^[a-fA-F0-9]{64}\s+\*?' + [regex]::Escape($name) + '$') } | Select-Object -First 1
    if (-not $line) { throw 'Official checksum missing.' }
    $expected = ($line -split '\s+')[0]
    $zip = Join-Path $tmp $name
    $cached = Get-ChildItem (Join-Path $env:LOCALAPPDATA 'electron\Cache') -Recurse -Filter $name -ErrorAction SilentlyContinue | Where-Object { (Get-FileHash -LiteralPath $_.FullName -Algorithm SHA256).Hash -eq $expected } | Select-Object -First 1
    if ($cached) { Copy-Item -LiteralPath $cached.FullName -Destination $zip } else { Invoke-WebRequest -UseBasicParsing -Uri "$url/$name" -OutFile $zip }
    if ((Get-FileHash -Algorithm SHA256 $zip).Hash -ne $expected) { throw 'Checksum mismatch. Refusing to extract.' }
    $stage = Join-Path $tmp 'dist'
    Expand-Archive -LiteralPath $zip -DestinationPath $stage
    if (-not (Test-Path (Join-Path $stage 'electron.exe'))) { throw 'Electron executable missing in archive.' }
    $dest = Join-Path $PSScriptRoot 'node_modules\electron\dist'
    if (Test-Path $dest) { Remove-Item -LiteralPath $dest -Recurse -Force }
    Move-Item -LiteralPath $stage -Destination $dest
    Set-Content -LiteralPath .\node_modules\electron\path.txt -Value 'electron.exe' -NoNewline -Encoding ascii
    & (Join-Path $dest 'electron.exe') --version
    if ($LASTEXITCODE -ne 0) { throw 'Electron runtime verification failed.' }
} finally { Remove-Item -LiteralPath $tmp -Recurse -Force -ErrorAction SilentlyContinue }
