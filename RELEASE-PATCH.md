# 2.2.1 development patch

- Windows launch checks runtime and path metadata and attempts checksum-verified repair using the official release manifest and cached archive when valid. RemoteSigned is process-local; if blocked, review the script and local policy.
- Windows packaging now requires a full npm audit with no moderate-or-higher findings.
- Dependency update helper is opt-in; registry access was unavailable during development, so the original dependency versions and known vulnerabilities remain. Do not use real credentials or distribute this build until audit and Windows acceptance checks pass. Review dependency changes and approve expected install scripts before running.
- Foreground native approval uses temporary always-on-top main window, default deny, 30-second cancellation, and lock/disconnect cancellation. Windows focus is not guaranteed. Multi-step forms and pipe ACL changes are deferred.
