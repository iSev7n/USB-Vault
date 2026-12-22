# USB-Vault v3.2.0 RC — Firefox, Smart Autofill & Theme Sync

This release candidate consolidates the 2.3–3.2 development cycle into one Windows desktop application and separate Firefox and Chromium companions.

## Highlights
- Redesigned settings and independent themed desktop autofill approval with countdown.
- Native Firefox integration with graphical host registration and fixed extension identity.
- GitHub autofill and staged Amazon/Google logins; smart matching for familiar website names such as gmail.com and amazon.com.
- Dark, Light, Green, Blue and Purple theme synchronization, optimized toolbar icons and larger extension header logos.
- Separate account name and website fields, hidden notes by default, offline TOTP and password health summary.
- Automatic About version display; retained encrypted vault format and dependency overrides.

## Validation
Maintainer-reported Windows source testing: 44/44 automated tests, npm audit reporting zero vulnerabilities, existing vault unlock, theme checks, GitHub/Amazon/Google autofill, lock during approval, navigation during approval, denial, expiration, USB removal, pairing revocation and basic origin isolation.

## Installation and limitations
Windows x64 build assets should be attached only after successful compilation and verification. Back up existing vault and identity separately before upgrading. Firefox ZIP is a temporary developer add-on, not a signed permanent extension. Chromium ZIP is also a developer package. Use dummy credentials for evaluation. No independent security audit has been completed.

Outstanding: packaged installation and clean-computer testing, Microsoft and Chromium regression tests, Mozilla signing, Windows signing, universal autofill/manual selection, automatic installer host registration and simplified pairing. See README and RELEASE-320-RC.md.
