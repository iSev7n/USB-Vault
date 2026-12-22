# 2.2.1 development patch

- Windows launch checks runtime and path metadata and attempts checksum-verified repair using the official release manifest and cached archive when valid. RemoteSigned is process-local; if blocked, review the script and local policy.
- Windows packaging now requires a full npm audit with no moderate-or-higher findings.
- Dependency update helper is opt-in; registry access was unavailable during development, so the original dependency versions and known vulnerabilities remain. Do not use real credentials or distribute this build until audit and Windows acceptance checks pass. Review dependency changes and approve expected install scripts before running.
- Foreground native approval uses temporary always-on-top main window, default deny, 30-second cancellation, and lock/disconnect cancellation. Windows focus is not guaranteed. Multi-step forms and pipe ACL changes are deferred.

# v2.1.0 — Windows Security Center (development)

- Main-process vault data and per-entry CRUD/reveal/copy IPC; list metadata excludes notes and passwords. Removed bulk plaintext Show All.
- Encrypted backup and authenticated restore from unlocked Settings, with automatic pre-restore backup.
- Master-password change with fresh salt and automatic old encrypted backup.
- Asynchronous scrypt for unlock, restore and password change.
- Windows device-removal message lock trigger plus existing polling.
- Cross-platform release checksums; secure clipboard retained.
- USB-key rotation and locked-state disaster recovery deferred. Windows runtime testing pending.

## 2.0.3 — Windows secure clipboard (development release)
- Added native Windows clipboard history/cloud exclusion using Win32 formats and a per-copy ownership marker.
- Retained the 15-second best-effort timer and lock/exit cleanup; retry cleanup errors, block unsafe fallback.
- Require an unlocked verified session for sensitive copies; separate fixed public About links.
- Added copy-failure notifications and eight automated regression tests; unchanged vault format and dependencies.
- Updated Windows packaging to unpack native C# source and expanded Windows acceptance checklist.
- Windows runtime, installer and Win+V validation pending; browser integration is not included.

## 2.0.2 — clipboard and authentication refinement

- Block native copy/cut, drag initiation and context menus throughout the UI; retain paste and dedicated timed copy buttons.
- Explicit Enter submission for vault creation, unlock and reauthentication.
- Fix legacy hint offset, separate quality bar and confirmation messages, and render authentication notifications in normal flow.
- Offline password-quality heuristic rejects numeric-only, common and repeated patterns for new vaults in renderer and backend; legacy unlock unchanged.
- Reset password visibility on locking; verify clipboard copy session epoch after asynchronous checks.
- No dependency changes or encrypted vault format migration.

## 2.0.1 — guided setup development release

- State-driven authentication with explicit USB selection, password confirmation, show/hide, length guidance and Enter to unlock.
- Main-process and core validation require matching passwords of at least 12 characters for new vaults. Existing vault passwords are unchanged.
- Preserve working Electron dependencies when launching or building; documented manual extraction recovery.
- Added regression tests. Windows UI and packaging still need hardware testing.

# Changelog

All notable changes to USB Vault will be documented in this file.

The format follows semantic versioning.

---

## [1.2.0] - 2026-02-27

### Added
- Linux .deb installer
- Portable AppImage build
- Electron runtime wrapper for sandbox compatibility
- Improved packaging reliability
- Reproducible build process with .nvmrc

### Improved
- Renderer stability
- Linux launcher configuration
- Installer auto-configuration

### Security
- Hardened Linux runtime flags
- Ensured consistent AES-256-GCM usage
- Verified scrypt key derivation flow

---

## [1.1.0]

### Added
- Idle auto-lock
- Clipboard auto-clear
- Multiple UI themes
- Password generator

### Improved
- USB detection logic
- Vault encryption performance

---

## [1.0.0]

### Initial Release

- PIN + USB keyfile authentication
- AES-256-GCM encrypted vault
- scrypt key derivation
- Local vault storage
- Basic UI

## 2.0.0 — development port
- Modular Windows/Linux USB detection and core crypto, original v1 vault compatibility.
- Main-process session locking, identity verification, clipboard timeout, IPC restrictions and sandbox restoration.
- Windows NSIS and portable build configuration, automated core tests, updated documentation.
- Windows runtime and installer validation pending.

## 2.1.1 — Windows security refinement
- Rotate USB identity to a different empty removable drive, preserving the previous key and encrypted recovery vault.
- Recheck session generation after asynchronous authorization.
- 25 automated tests; Windows GUI and removable-media crash recovery remain unverified.

## 2.2.0 — Browser Connect development preview
- Windows Native Messaging host source and manual per-user registration/unregistration scripts.
- Unpacked Chromium MV3 extension for Chrome, Edge and Brave; exact origin matching and user-approved autofill.
- Ephemeral pairing, session invalidation, document-bound filling, no automatic submission.
- 28 automated regression tests. Native host compilation and browser runtime tests pending.
