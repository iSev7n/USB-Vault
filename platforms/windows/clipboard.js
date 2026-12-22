const path = require('node:path');
const {spawnSync} = require('node:child_process');
const {randomBytes} = require('node:crypto');

// Fixed command (no user input interpolated). No execution-policy override.
// PowerShell execution restrictions such as Constrained Language still apply.
const COMMAND = `
$ErrorActionPreference = 'Stop'
try {
    Add-Type -Path $env:USBVAULT_CLIPBOARD_SOURCE
    $token = [Console]::In.ReadLine()
    if ($token -notmatch '^[a-f0-9]{32}$') { throw 'Invalid token' }
    if ($env:USBVAULT_CLIPBOARD_OPERATION -eq 'copy') {
        $bytes = [Convert]::FromBase64String([Console]::In.ReadLine())
        try { [UsbVaultClipboard]::Copy($token, $bytes) }
        finally { [Array]::Clear($bytes, 0, $bytes.Length) }
    } elseif ($env:USBVAULT_CLIPBOARD_OPERATION -eq 'clear') {
        [UsbVaultClipboard]::Clear($token)
    } else { throw 'Invalid operation' }
} catch { exit 1 }
`;

function createWindowsClipboard({run = spawnSync, root = __dirname, systemRoot = process.env.SystemRoot} = {}) {
  // PowerShell ships with Windows; never resolve a helper through PATH or a shell.
  const exe = path.win32.join(systemRoot || 'C:\\Windows', 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
  const source = path.join(root.replace(/([\\/])app\.asar(?=[\\/])/, '$1app.asar.unpacked'), 'ClipboardNative.cs');
  function invoke(operation, input) {
    const result = run(exe, ['-NoLogo','-NoProfile','-NonInteractive','-Command',COMMAND], {
      input, env:{...process.env,USBVAULT_CLIPBOARD_SOURCE:source,USBVAULT_CLIPBOARD_OPERATION:operation}, windowsHide:true, shell:false, timeout:10000, stdio:['pipe','ignore','ignore']
    });
    if(result.error || result.status !== 0) throw new Error('Windows protected clipboard unavailable. Copy blocked or cleanup incomplete.');
  }
  return {
    newToken: () => randomBytes(16).toString('hex'),
    write(text, token) {
      if(text.includes('\0')) throw new Error('Clipboard text cannot contain NUL characters.');
      const bytes = Buffer.from(text+'\0','utf16le');
      try { invoke('copy', token+'\n'+bytes.toString('base64')+'\n'); }
      finally { bytes.fill(0); }
    },
    clear(token) { invoke('clear',token+'\n'); }
  };
}
module.exports = {createWindowsClipboard};
