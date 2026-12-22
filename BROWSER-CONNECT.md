# Browser Connect 2.2.0 — Windows development preview

Not store-published, signed, or Windows-runtime verified. Use a disposable test vault and test HTTPS site before real credentials. Requires Windows x64, Windows PowerShell and .NET Framework C# compiler; recent Chromium with Manifest V3, documentId and storage.session support. Chrome, Edge and Brave are intended targets; Brave registry discovery remains unverified. No Firefox or Safari in this build.

## Installation (source checkout)
1. Extract the complete source into a stable folder. Run `npm.cmd test` and `npm.cmd start` from that folder.
2. Open `chrome://extensions`, `edge://extensions`, or `brave://extensions`. Turn on Developer mode, choose Load unpacked, and select `extensions/chromium`. Copy the 32-character extension ID shown by that browser. IDs may differ by browser and installation path.
3. In PowerShell in the project folder, run the command for the browser you loaded, substituting its actual ID. Use the regular user account; no administrator required. If script execution is restricted, review your organization's policy rather than bypassing it.

```powershell
.\INSTALL-BROWSER-HOST.ps1 -Browser Chrome -ExtensionId YOUR_EXTENSION_ID
.\INSTALL-BROWSER-HOST.ps1 -Browser Edge -ExtensionId YOUR_EXTENSION_ID
.\INSTALL-BROWSER-HOST.ps1 -Browser Brave -ExtensionId YOUR_EXTENSION_ID
```

The script compiles a small executable under `%LOCALAPPDATA%\USB-Vault-BrowserConnect`, writes an allowlisted manifest, and registers it in HKCU. Restart the browser if needed. The desktop NSIS installer does not automatically install this preview host. Re-run registration if your extension ID changes. The compiler and registry changes have not been tested here.

## Pair and fill
1. Unlock USB-Vault with the correct USB. Edit a dummy account so its Site is the exact canonical HTTPS origin (e.g. `https://example.com`, not `Example`, a path, or just `example.com`). Nondefault ports must match exactly. This is an explicit per-account choice, not an automatic migration.
2. Navigate to a compatible login page on that origin. Click the extension toolbar icon; it opens a separate Connect tab linked to the original tab. Only the top-level document is used.
3. In desktop Settings click Copy temporary pairing code. Paste into the Connect tab within 15 seconds. Click Find matching accounts.
4. Select an account and click Request autofill. Approve the desktop prompt only if the origin and account are expected. The browser rechecks the original document and form before filling. Submit yourself after checking the page.
5. Lock USB-Vault or click Disconnect browsers to revoke the pairing. Forget pairing in the extension tab clears its session token. Pairing is in extension session storage only; no passwords are stored by the extension. Desktop pairing ends on lock, removal, disconnect or restart. The pairing code is sensitive; do not share it. It uses the protected clipboard, but passwords are not copied during autofill.

Only simple visible login forms containing one empty password and one identifiable username input, with a same-origin HTTPS POST action, are supported. Multi-step logins, cross-origin iframes, custom web components, multiple password fields and many dynamic forms are intentionally rejected. No automatic submission, capture, password generation or update from the extension yet. Websites can read filled fields; a malicious same-origin page, compromised browser, local malware or other extensions may obtain them. The connection uses a random named pipe and 256-bit session token, plus per-fill desktop approval; native Windows pipe ACL hardening and independent threat-model testing are still pending. The pipe is not a substitute for OS-level isolation. A password already delivered to the browser cannot be revoked retroactively on lock.

## Uninstall
Run `.\UNINSTALL-BROWSER-HOST.ps1`, remove unpacked extensions in all browsers, and lock the vault to revoke pairing. No vault data is removed. The scripts are unsigned.

## Acceptance tests (not run)
- Chrome, Edge, Brave: register correct IDs, reject unregistered IDs, launch host and pair.
- Match exact origin; reject HTTP, subdomains, lookalikes, changed tabs/documents and cross-origin frames.
- Reject denied approval, disconnected or locked vault, missing USB, stale token and malformed messages.
- Remove USB during desktop approval, navigate during approval, edit account during approval, revoke pairing.
- Verify autofill leaves clipboard unchanged except for the pairing code, and does not submit a form.
- Verify restart revokes pairing; no credentials in extension storage, console logs, command-line arguments or temp files.
- Verify native host under normal user account; test remote pipe access and tighten Windows DACL before production distribution.
