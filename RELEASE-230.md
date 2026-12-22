# 2.3.0 development preview
Based on the supplied final 2.2.2 source. Package and lockfile versions updated only; dependency pins and overrides retained. App ID, product name and vault format unchanged.

Implemented: categorized settings, main-screen pairing and disconnect, USB-Extension branding, theme synchronization on successful account lookup, automatic lookup with existing pairing, compact launcher popup with persistent connection tab, isolated dedicated approval window (no main-window raise). Browser tab activation retained after filling. No new host permissions.

Not implemented: full popup-only approval workflow, multi-step login forms, separate website/name schema, Firefox, pipe ACL hardening, guaranteed OS foreground restoration, live connection indicator. Pairing status is informational, not proof of connectivity. Windows and Chrome testing required; no installer compiled here. Existing native registration script remains necessary. Audit must be rerun on Windows. Use dummy credentials.

Install: extract desktop source separately, npm.cmd ci --ignore-scripts, .\START-WINDOWS.cmd, npm.cmd test, npm.cmd audit. Extract companion ZIP, load unpacked folder containing manifest.json, register new extension ID with INSTALL-BROWSER-HOST.ps1 from desktop source. Keep 2.2.2 intact. Test approval, denial, timeout, lock, USB removal, theme sync and popup launch. Build only after tests pass.
