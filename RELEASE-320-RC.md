# USB-Vault 3.2.0 release candidate

This is source, not a signed installer. Keep 3.1.0 and encrypted backups. Do not distribute a real-credential vault or USB identity key.

## Windows build (developer only)
Extract the source to a fresh directory. Close old instances. Run `npm.cmd ci --ignore-scripts`, `npm.cmd test`, then `BUILD-WINDOWS.cmd`. The build script repairs Electron, runs tests and audits dependencies before building NSIS and portable x64 executables in dist. Build and audit must be verified on Windows. The desktop includes native host source and registration script as packaged resources. After installing, unlock and use Settings > Browser Connect > Set up Firefox connection. This is not automatic installer registration.

## Firefox
The Firefox ZIP is unsigned. Load manifest.json via about:debugging for testing only. For permanent installation submit the extension to Mozilla for signing (listed or unlisted distribution). Do not disable signature enforcement. The configured extension ID remains usb-extension@usb-vault.local. A signed add-on is not included. Chromium ZIP is also a developer package; store distribution and stable store IDs remain pending.

## Changes
- Authenticated metadata-only theme status on opening popup/connection page, with cached theme fallback when unpaired, locked or unavailable. No polling; status does not reset desktop inactivity timer. Account lookup still synchronizes theme. Approval uses current desktop theme.
- Square 16/32/48/128 PNG icons, cropped and brightened from existing artwork; 36px popup and 48px connection header logos. Browser controls toolbar size.
- About version from Electron app.getVersion through restricted IPC.
- Existing smart matching and provider form guards retained.

## Release gates
Verify all five themes in popup, connection and approval, icon legibility, correct version, GitHub/Amazon/Google and Microsoft, deny/timeout/lock/USB removal/disconnect, deceptive origins and navigation during approval. Test packaged installation and graphical host setup on a clean Windows account with no Node tools. Verify backup and recovery using disposable data. Obtain Mozilla signing, Windows signing, and independent security review before distributing for important credentials. No automatic pairing, universal form engine, setup wizard or automatic installer registration is implemented here. Use separate USB identity and vault for each person.
