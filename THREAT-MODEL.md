# Threat model

Assets: encrypted vault, USB identity secret, passphrase, derived session key, decrypted entries, backups and clipboard. Trust boundary: local operating system, Electron main process and bundled renderer, USB storage, dependencies. The app is intended to protect encrypted data at rest when a thief has only the disk or only the USB. An attacker with both can attempt offline guesses. A strong passphrase and separately protected backups are necessary.

| Scenario | Control | Residual risk |
|---|---|---|
| Disk theft | AES-GCM, USB secret, scrypt | Weak passphrase if key also stolen |
| Vault ciphertext modification | GCM tag | Deletion, replay of an older valid vault |
| USB removal / substitution | USB-bus enumeration, content hash and session lock | Polling delay, cloned key indistinguishable |
| Accidental overwrite | Exclusive creation, atomic rename | Disk failure, filesystem-specific behavior |
| Unattended desktop | Main idle timer and power events | OS event support, active attacker |
| Clipboard | Windows native history/cloud exclusion and timed best-effort clear; Linux timed clear | Prior history, third-party listeners, remote sync, delays and crashes; Windows validation pending |
| Renderer compromise | Context isolation, sandbox, limited IPC | Renderer receives metadata and individually requested secrets; a compromised authorized renderer can still request individual secrets |
| Malware / admin / physical coercion | Outside scope | Full compromise possible |

No network service is required. Build-time dependency retrieval is separate from runtime. A compromised dependency or installer remains a supply-chain risk. This is not a formal security audit. Windows USB and session-lock behavior require physical validation. Do not store real credentials until testing and review are satisfactory.
