param([string]$ExtensionId,[Parameter(Mandatory=$true)][ValidateSet('Chrome','Edge','Brave','Firefox')][string]$Browser)
$ErrorActionPreference='Stop'
if ($Browser -eq 'Firefox') { $ExtensionId='usb-extension@usb-vault.local' } elseif ($ExtensionId -cnotmatch '^[a-p]{32}$') { throw 'Invalid Chromium extension ID.' }
$root=Join-Path $env:LOCALAPPDATA 'USB-Vault-BrowserConnect'
New-Item -ItemType Directory -Force -Path $root | Out-Null
$csc=Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
if (!(Test-Path $csc)) { throw '.NET Framework C# compiler unavailable.' }
$exe=Join-Path $root 'USBVaultHost.exe'
$hostSource=Join-Path $PSScriptRoot 'native\windows\Host.cs'
if (!(Test-Path $hostSource)) { $hostSource=Join-Path $PSScriptRoot 'Host.cs' }
& $csc /nologo /target:exe /optimize+ /reference:System.Web.Extensions.dll "/out:$exe" $hostSource
if ($LASTEXITCODE -ne 0) { throw 'Native host compilation failed.' }
$manifest=Join-Path $root "$Browser.json"
$config = @{name='com.thomas.usbvault';description='USB-Vault local browser bridge';path=$exe;type='stdio'}
if ($Browser -eq 'Firefox') { $config.allowed_extensions=@($ExtensionId) } else { $config.allowed_origins=@("chrome-extension://$ExtensionId/") }
$json=$config | ConvertTo-Json -Depth 4
[IO.File]::WriteAllText($manifest,$json,(New-Object System.Text.UTF8Encoding($false)))
$vendor=@{Chrome='Google\Chrome';Edge='Microsoft\Edge';Brave='BraveSoftware\Brave-Browser';Firefox='Mozilla'}[$Browser]
$key="HKCU:\Software\$vendor\NativeMessagingHosts\com.thomas.usbvault"
New-Item -Path $key -Force | Out-Null
Set-Item -Path $key -Value $manifest
Write-Host "Registered $Browser for extension $ExtensionId. Restart the browser if necessary."
