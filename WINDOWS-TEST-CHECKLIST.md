# Windows acceptance checks (not yet executed)

Use dummy data only. Run as standard user on Windows 11 and a supported Windows 10 installation.
- npm ci, npm test, npm start: no startup or renderer errors.
- Insert one USB, create key and vault; confirm no overwrites and no internal disk appears as eligible.
- Wrong PIN, wrong USB, multiple identity keys, unplug/reinsert, drive letter change.
- Add, edit (hide/show while editing), delete, filter/search, full-list reauthentication, generator, theme changes.
- Lock button, idle timeout, Win+L, suspend/resume, unplug while unlocked and while saving; verify reauthentication required.
- Clipboard clears after 15 seconds and does not erase changed clipboard; test history/cloud/remote clipboard separately (not guaranteed cleared).
- Close/reopen; check encrypted file, backup restore and legacy migration on copies only.
- Build NSIS and portable, install as standard user, uninstall, verify vault retention and location; inspect unsigned warnings.
- Try a USB device that reports fixed media, ordinary flash drive and multiple partitions. Verify failure is safe.

## 2.0.1 guided setup
- No USB: password fields hidden; USB without identity: drive selector and create-key button only.
- Multiple blank drives: choose a drive explicitly; verify only that drive receives identity.key.
- New identity: enter mismatched or short password; create button stays disabled. Match passwords; creation succeeds.
- Existing vault: confirmation hidden; old 10-character password still works. Enter submits unlock.
- Unplug during password entry; both fields clear and hide. Reconnect and verify normal behavior.
- Show/hide both password fields; verify fields reset after creation, failed authentication and locking.

## 2.0.2 regression checks
- Enter on master password unlocks; Enter on matching confirmation creates only once; invalid input never submits.
- Ctrl+C/Ctrl+X, Ctrl+Insert, Shift+Delete, right-click and drag from master, confirmation, reauth, stored/edit/new credential and generated password fields are blocked, including when visible. Paste still works.
- Dedicated copy works and clears after 15 seconds; lock clears owned clipboard but preserves unrelated clipboard data. Verify Windows history and RustDesk separately; disable history/sync/redirection for secrets.
- Check no overlap between quality label, bar, match status and warning at default size and all themes; auth notifications do not overlay buttons.
- Repeated numeric passwords and common patterns are rejected for creation; previously created vaults still unlock.
- Verify 10-minute inactivity lock and wrong USB identity.

## 2.0.3 protected clipboard — pending
- With dummy credentials only, enable Windows history and copy a dummy password through USB Vault. Verify paste works immediately and Win+V never lists that password. Repeat with cloud sync using test devices if available.
- Verify the current clipboard expires at approximately 15 seconds; measure any PowerShell startup/cleanup delay. Test minimized, idle, and busy clipboard.
- Copy unrelated text, then identical dummy text externally: neither should be cleared by USB Vault. Copy a second dummy credential; ensure only the second timer applies.
- Test username, password, notes and generator buttons; public About links remain available while locked. Sensitive IPC must reject a locked session.
- Test USB removal, manual lock, Win+L, suspend/resume and normal exit immediately after a dummy copy.
- Verify warnings and no unprotected copy when the native helper cannot run; on a disposable test installation rename the C# source temporarily, then restore it. Do not change security policy.
- Build NSIS and portable packages; verify the unpacked native C# file exists and repeat copy/history tests in both.
- Disable clipboard history/cloud sync after testing, clear old entries including pinned entries, and test remote clipboard separately.

## 2.1.0 additional acceptance checks (not run on Windows)
- [ ] Unlock a copy of a v2.0.3 vault; add, edit, reveal, copy and delete dummy entries.
- [ ] Verify closing the entry and Settings modals clears sensitive fields.
- [ ] Create an encrypted backup, edit a dummy entry, restore backup and unlock again.
- [ ] Reject an incorrect backup password; verify current vault unchanged.
- [ ] Change master password; verify old password fails and new password opens all entries.
- [ ] Check pre-restore and pre-password-change backups exist and use their original credentials.
- [ ] Remove USB while unlocking or changing password; verify no stale unlock or commit.
- [ ] Verify device removal triggers lock and existing clipboard tests still pass.
- [ ] Build installer and portable app, verify Settings and all workflows on Windows.

### 2.1.1 rotation (pending)
- [ ] Rotate a disposable vault to an empty second USB root; verify new key works and old key does not open the current vault.
- [ ] Verify old key opens pre-rotation recovery vault.
- [ ] Reject existing destination key, wrong password, removal during derivation and cancelled selection.
- [ ] Test power interruption at each commit boundary with dummy data; preserve both drives.

### 2.2.0 Browser Connect (pending)
See BROWSER-CONNECT.md for installation, pairing, native-host and browser acceptance tests. Test all three Chromium browsers independently before production use.
