const {execFile}=require('node:child_process');
const {promisify}=require('node:util');
const path=require('node:path');
const run=promisify(execFile);
// Use Windows Storage cmdlets: USB bus includes external drives reporting fixed media.
const script="$ErrorActionPreference='Stop'; @(Get-Disk | Where-Object {$_.BusType -eq 'USB'} | Get-Partition | Where-Object {$_.DriveLetter -match '^[A-Z]$'} | ForEach-Object {[string]$_.DriveLetter}) | ConvertTo-Json -Compress";
function parseDrives(raw) {if(!raw.trim())return [];const v=JSON.parse(raw);return [...new Set((Array.isArray(v)?v:[v]).filter(x=>typeof x==='string'&&/^[A-Z]$/i.test(x)).map(x=>x.toUpperCase()+':\\'))];}
async function listUsbMounts(){const exe=path.join(process.env.SystemRoot||'C:\\Windows','System32','WindowsPowerShell','v1.0','powershell.exe');const {stdout}=await run(exe,['-NoLogo','-NoProfile','-NonInteractive','-Command',script],{windowsHide:true,timeout:6000,maxBuffer:65536});return parseDrives(stdout);}
module.exports={listUsbMounts,parseDrives};
