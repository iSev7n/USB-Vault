$ErrorActionPreference='Stop'
foreach ($vendor in @('Google\Chrome','Microsoft\Edge','BraveSoftware\Brave-Browser','Mozilla')) { $key="HKCU:\Software\$vendor\NativeMessagingHosts\com.thomas.usbvault"; if(Test-Path $key){Remove-Item -LiteralPath $key -Force} }
$root=Join-Path $env:LOCALAPPDATA 'USB-Vault-BrowserConnect'
foreach($name in @('USBVaultHost.exe','Chrome.json','Edge.json','Brave.json','Firefox.json')){$p=Join-Path $root $name;if(Test-Path $p){Remove-Item -LiteralPath $p -Force}}
Write-Host 'Browser host registration removed. Remove unpacked extensions in each browser separately.'
