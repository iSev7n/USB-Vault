# USB Vault 2.0 architecture

Electron renderer -> contextBridge preload -> origin-checked IPC -> main process -> core / platform / security modules. The renderer never receives the derived key, but does receive decrypted entries while unlocked. The main process holds the key buffer and USB content fingerprint; its idle timer and platform power events clear the session. The USB monitor and each save recheck the identity. The renderer receives lock notifications and clears sensitive UI state. USB detection uses Windows PowerShell Storage cmdlets or Linux lsblk, with ambiguous keys rejected. The original version-1 AES-GCM JSON envelope remains compatible; writes use a same-directory encrypted temporary file followed by atomic rename (exclusive hard link for initial creation). Filesystem durability varies by platform.

See SECURITY.md and THREAT-MODEL.md for limitations.

Windows sensitive clipboard: authenticated IPC -> main-process clipboard controller -> fixed PowerShell command -> bundled C# Win32 adapter. Native text and privacy markers are set in one transaction; cleanup compares a random marker under the clipboard lock. The helper runs synchronously and is unpacked from ASAR by electron-builder. Public About copies use a fixed allowlist. No browser bridge is introduced in this release.

## 2.1.0 update
Session owns decrypted data in the main process. Unlock returns a metadata projection; entry:detail, entry:reveal, entry:copy and entry:change verify the session and USB. Backup, restore and password rotation operate in main with native file dialogs and authenticated encryption. Async unlock and rotation check session epoch before commit. The Windows window-message removal hook complements polling. See SECURITY.md for limitations.

2.2.0: Browser Connect is opt-in. The extension sends framed native messages to a C# relay, which connects to a randomized Windows named pipe. Main-process request validation authenticates the session token and exact HTTPS origin; a desktop confirmation and repeated USB/session checks precede single-account credential delivery. The extension targets the original browser document, rechecks the form, and fills without submitting. No vault-format changes. Explicit native pipe ACL hardening remains pending.
