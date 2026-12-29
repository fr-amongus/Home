---
name: Windows release publishing
description: The Windows updater's version contract and how GitHub Actions publishes release artifacts.
---

Keep electron-builder's `generic` provider as the read-only source for updater metadata and downloads. Build with publishing disabled, then upload the generated installer and `latest.yml` through GitHub Actions. A four-part release tag maps to a three-part app version plus a fourth Windows build number; changing only the fourth segment does not trigger electron-updater.

**Why:** electron-builder skips uploads for the `generic` provider, while electron-updater compares the app's semantic version rather than the Windows file build number.

**How to apply:** For future Windows Releases, ensure the GitHub workflow uploads the installer and `latest.yml` to GitHub Releases, and increment one of the first three tag segments for every user-facing update. Do not build or store the installer in Replit.
