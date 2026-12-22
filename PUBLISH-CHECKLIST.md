# GitHub publication checklist

- Repository: https://github.com/iSev7n/USB-Vault
- Suggested branch: existing default branch, via a reviewed update or pull request.
- Commit: `release: prepare USB-Vault 3.2.0 release candidate`
- Tag: `v3.2.0-rc.1` (check it does not already exist)
- Release title: `USB-Vault v3.2.0 RC — Firefox, Smart Autofill & Theme Sync`
- Mark as pre-release; do not mark as latest stable release.

## Source update
- Back up or clone the current repository. Copy the contents of the 3.2.0 RC source archive into the repository root, not an extra nested directory. Preserve .git and existing repository-only files; review stale files and changes before committing.
- Replace README.md with the supplied README.md. Prepend RELEASE-NOTES.md to CHANGELOG.md (retain history). Update historical security/browser documentation separately where needed.
- Append the supplied gitignore additions to .gitignore. Review the staged file list and diff; ignore rules do not remove already tracked secrets. Never upload personal vaults, USB keys, screenshots with secrets, node_modules or dist as source.
- Commit and push through GitHub Desktop or your normal Git workflow. Verify the repository main page renders correctly.

## Release assets
- Verified Windows NSIS setup executable and portable executable from dist (actual filenames may vary).
- USB-Extension-Firefox-3.2.0-rc.zip and USB-Extension-Chromium-3.2.0-rc.zip.
- Optional updated source ZIP, containing the same reviewed source as the tag. GitHub also creates automatic source archives.
- SHA256SUMS.txt covering the exact uploaded files. After placing only the intended assets in a clean staging directory, run the PowerShell command below there.

```powershell
Get-ChildItem -File | Where-Object Name -ne 'SHA256SUMS.txt' | Sort-Object Name | ForEach-Object { '{0}  {1}' -f (Get-FileHash -LiteralPath $_.FullName -Algorithm SHA256).Hash.ToLowerInvariant(), $_.Name } | Set-Content -Encoding ascii SHA256SUMS.txt
```

## Publish
Open https://github.com/iSev7n/USB-Vault/releases/new, select/create the RC tag at the reviewed commit, enter the title, paste RELEASE-NOTES.md, attach verified assets and mark pre-release. Save as draft until installer smoke tests pass. Do not claim signatures or clean-computer testing until completed. Never attach private signing credentials.
