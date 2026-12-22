# USB-Vault

<img src="extensions/firefox/icons/128.png" alt="USB-Vault logo" width="96" align="right">

**Your passwords. Your USB key. Your control.**

USB-Vault is a local-first, encrypted desktop password manager with a companion browser extension for user-approved autofill. It combines a master passphrase with a USB identity file, without requiring a cloud account or hosted vault.

[![Release](https://img.shields.io/badge/release-3.2.0%20RC-blue)](https://github.com/iSev7n/USB-Vault/releases) ![License](https://img.shields.io/badge/license-MIT-green) ![Platform](https://img.shields.io/badge/platform-Windows%20x64-blue) ![Tests](https://img.shields.io/badge/tests-44%20passed-green)

> **Release candidate:** v3.2.0 has passed maintainer-reported Windows source testing, 44 automated tests and an npm audit with zero reported vulnerabilities. Packaged installation, permanent Firefox signing and independent security review remain outstanding. Use disposable credentials for evaluation; this is not yet a production security assurance.

## Features

- Local encrypted vault using AES-256-GCM and scrypt key derivation.
- USB identity file plus master passphrase; locking on detected USB removal and inactivity.
- Credential categories, search, password generation, individual reveal and copy controls.
- Encrypted backup and restore, master password change and USB identity rotation.
- Offline TOTP codes and basic password health checks (length and reuse).
- Windows clipboard history/cloud exclusion and best-effort timed cleanup.
- Five themes: Dark, Light, Green, Blue and Purple.
- USB-Extension with synchronized themes, optimized icons and a separate desktop approval window.
- Smart website matching for common login providers, without unrestricted subdomain trust.

## Downloads

Visit [GitHub Releases](https://github.com/iSev7n/USB-Vault/releases) for available assets. The Windows x64 installer and portable executable are intended release assets once built and verified. The portable executable is portable as an application, not as a vault: vault data remains in the Electron user-data directory.

Firefox is the primary browser. The Firefox and Chromium extension ZIPs are unsigned developer packages, not permanent store installations. Do not disable browser signature enforcement or Windows security controls.

## First use on Windows

1. Install a verified Windows build, or use the developer instructions below.
2. Insert a USB flash drive and create a USB identity key in the application. The drive is not formatted.
3. Create a vault with a strong, unique master passphrase (20+ characters recommended).
4. Add a disposable test entry. Verify lock, unlock and USB removal before relying on the vault.
5. Keep protected backups of the encrypted vault and identity file separately. Each user should create their own vault and identity key.

For upgrades, close the previous version and back up the vault and identity separately before installing. Do not overwrite an existing vault blindly. Development data is normally under `%APPDATA%\usb-vault`; packaged data may be under `%APPDATA%\USB Vault`. Check both locations if needed.

## Browser integration

| Browser | Status |
| --- | --- |
| Firefox | Primary; GitHub, Amazon and Google tested by maintainer |
| Chrome | Chromium edition; previous versions tested, current regression pending |
| Edge / Brave | Chromium edition; current compatibility testing pending |
| Microsoft login | Provider association available; live login testing pending |

### Firefox developer setup

1. Unlock USB-Vault and select **Settings → Browser Connect → Set up Firefox connection**. Repeat after moving to a different source or installed application path.
2. Extract the Firefox extension ZIP, open `about:debugging#/runtime/this-firefox`, choose **Load Temporary Add-on**, and select `manifest.json`.
3. Pin USB-Extension to the toolbar. Open a supported HTTPS login page and choose **Connect / fill login**.
4. Copy a temporary pairing code from USB-Vault, find matching accounts, and approve the specific autofill request on the desktop.

Temporary add-ons disappear when Firefox restarts. A Mozilla-signed add-on is required for ordinary permanent installation. Chromium setup currently requires developer-mode loading and host registration; see the registration script and [browser notes](BROWSER-CONNECT.md), which include historical instructions.

### Smart matching and autofill

| Saved website | Recognized login origin |
| --- | --- |
| `gmail.com`, `google.com`, `youtube.com` | `https://accounts.google.com` |
| `amazon.com` | `https://www.amazon.com` |
| `outlook.com`, `hotmail.com` | `https://login.live.com` |

Known associations are explicitly scoped. Other websites may require an exact HTTPS origin. Autofill requires desktop approval, does not automatically submit forms, and separates supported username and password stages. Unsupported layouts fail closed. Pairing is revoked when the vault locks or browsers are disconnected. Not every website is supported.

## Build from source (developers)

Use Windows x64, a compatible Node.js/npm installation (Node 26 used in maintainer testing), and a normal user account. From the repository root in PowerShell:

```powershell
npm.cmd ci --ignore-scripts
npm.cmd test
.\START-WINDOWS.cmd
```

Close the app before packaging:

```powershell
npm.cmd audit
npm.cmd run dist:win
npm.cmd run checksums
```

The Windows startup helper repairs missing Electron runtime files when necessary. Alternatively, `BUILD-WINDOWS.cmd` runs the runtime preparation, tests and Windows build. Output is under `dist/`. The build uses Electron 45.8.2 and electron-builder 26.18.1. Linux source and packaging support exist but current Linux runtime and packaging are not verified; browser integration is Windows-focused.

## Security and limitations

A USB identity file is copyable and is not a hardware security token. The application cannot protect against a compromised OS, browser, malicious local software or all clipboard/memory exposure. Browser-delivered credentials cannot be recalled. Locking and clipboard cleanup are best effort. Backups retain their original key and password requirements. Storing TOTP secrets alongside passwords reduces factor independence.

Do not publish vault files, identity keys, recovery codes, TOTP seeds, pairing tokens or screenshots containing secrets. Report vulnerabilities privately to the maintainer using [SECURITY.md](SECURITY.md). See [THREAT-MODEL.md](THREAT-MODEL.md), [ARCHITECTURE.md](ARCHITECTURE.md) and [release candidate notes](RELEASE-320-RC.md); older documents contain historical implementation and testing status.

## Roadmap

- Signed Firefox add-on and Windows installer; clean-computer installation testing.
- Universal form detection and secure manual field selection.
- Simpler authenticated pairing, live connection management and first-use setup.
- Browser credential saving, secure updates and independent security review.

## License

[MIT](LICENSE). Developed by Thomas Davis / [iSev7n](https://github.com/iSev7n).
