# Generating new app hierarchy subfolders 

## Scope 
To match your **App_Packaging** repository and keep Windows-only work simple, separate the repo into **permanent shared/helper folders** (created once) and **per-app folders** (created per app, with a clean `base-html5/` source and generated platform/store subfolders). Use **two GitHub Actions workflows**: one to initialize/verify the permanent static directories, and one (`workflow_dispatch` with an app selector input) to generate the app folder and build target-aligned copies of `base-html5/`.

## 1. General Template: Permanent vs. Per-App Layout

### Permanent Directories (Static / Shared)

Created once and maintained outside the app folders so SDKs, overlays, and scripts stay reusable:

```text
App_Packaging/
├── .github/
│   └── workflows/
│       ├── init-static-dirs.yml          # Workflow 1: ensures permanent folders & starter files
│       ├── generate-app-targets.yml        # Workflow 2: selects app & generates target copies
│       └── ios-release.yml                 # Existing Capacitor iOS release pattern[cite: 5]
├── compliance/                             # Shared privacy policy & app-ads.txt assets[cite: 6, 7]
├── sdk-templates/                          # Shared SDK slices & manifests (web, portal, mobile)[cite: 5, 6, 7]
├── overlays/                               # Target/OS files (manifests, SW, store configs)[cite: 6, 7]
└── tools/                                  # PowerShell / Node / Python assemblers & validators[cite: 6, 7, 8]

```

### App-Specific Directories (Per Selected App)

Matches your root app containers (`EnBlocks`, `EnBlocks_New`, `EnTiles2048`) while keeping `base-html5/` clean and generating platform/store copies underneath:

```text
App_Packaging/<AppName>/
├── base-html5/                             # Source of truth (vanilla HTML/CSS/JS/assets)[cite: 6, 7]
├── assets/
│   └── icon.png                            # 1024x1024 master icon for @capacitor/assets[cite: 5]
├── profiles/                               # Per-target flags, IDs, and SDK selection
├── targets/                                # Generated copies aligned to target/OS/store
│   ├── web/
│   │   ├── own-ads/
│   │   ├── gamedistribution/
│   │   ├── gamemonetize/
│   │   └── playgama/
│   ├── pwa/
│   │   └── msix/                           # HTML5 copy + manifest + SW + approved web ads[cite: 6, 7]
│   ├── android/
│   │   ├── google-play/
│   │   └── amazon/
│   └── ios/
│       └── app-store/                      # Capacitor/ios/App staging (synced in CI)[cite: 5, 6, 9]
└── package.json                            # Pinned Capacitor dependencies (no ^ or ~)[cite: 5]

``` 

## 2. How to Test This Safely on Windows

1. **Run Workflow 1** (`Init Static Repository Directories`) once in GitHub Actions, then pull in **GitHub Desktop**.
2. **Test Workflow 2** on a scratch or existing app folder (for example, `app_name: EnBlocks_New`, `targets: web-own-ads,portal-gd,pwa-msix`).
3. **Verify in PowerShell** before running any Capacitor or store packager:
```powershell
git status
Get-ChildItem .\EnBlocks_New\targets -Recurse -Depth 2

``` 

Confirm `base-html5/` was not altered, each target folder has its own copy of `index.html`/`index.js`, and no portal SDK files bled into `own-ads` or `ios/app-store`.
4. **Keep `ios-release.yml` aligned** so your iOS job reads from the chosen app/target staging path (and still runs `npx cap sync ios` + `@capacitor/assets` in CI, since CocoaPods/Xcode stay on macOS runners).


## 3. Required Minimum Contents Checklist (Reference & App Subfolders)

### Repository-Level Reference Directories (Permanent / Shared)

* **`.github/workflows/`**
* Static directory initializer workflow (`init-static-dirs.yml`)
* App target generator workflow (`generate-app-targets.yml` with `choice` input)
* Target release workflows (Web/Portal, PWA `.msix`, Android, and Capacitor iOS release)


* **`compliance/`**
* Shared privacy policy document (`privacy-policy.md` or hosted reference)
* Verification files (`app-ads.txt` / mobile `app-ads` references)


* **`sdk-templates/`**
* `manifest.json` (versioned SDK metadata, checksums, compatibility notes)
* `web/` subfolders (`adsense/`, `adsterra/`, `gamedistribution/`, `gamemonetize/`, `playgama/`) with partner hooks/wrappers
* `pwa/` (web-compatible ad bridge / packaging helpers)
* `mobile/` (metadata, plugin/hook specs, and build-time references)


* **`overlays/`**
* Target/OS file sets (`web-own-ads/`, `web-portal/`, `pwa-msix/`, `android-google-play/`, `android-amazon/`, `ios-app-store/`) containing only files that legitimately differ per target (e.g., manifest, service worker, store configs)


* **`tools/`**
* PowerShell / Node / Python assembly and validation scripts (placeholder checks, duplicate-SDK checks) 

### Per-App Container Minimum Contents (`<AppName>/`)

* **`base-html5/`** (source of truth; keep runtime relative paths intact)
* `index.html`
* `index.js`
* `index.css` (if used)
* `assets/` (gameplay/runtime assets referenced by `index.html`/`index.js`)
* `jsons/` (if used by the app) 

* **Master Icon Source**
* Single 1024×1024 PNG (e.g., `assets/icon.png` or a dedicated branding path—avoid duplicating runtime `assets/` copies)  

* **Node & Capacitor Configs**
* `package.json` (pinned versions, no `^` or `~`)
* `package-lock.json` (generated via `npm install --package-lock-only` or `npm ci`)
* `capacitor.config.json` (`appId`, `appName`, `webDir`) 

* **Generated / Target Staging Folders**
* `profiles/` (per-target JSON profiles)
* `targets/` (`web/`, `pwa/`, `android/`, `ios/` subfolders; `.gitkeep` only inside otherwise empty subfolders) 
---

## 4. Logic for Populating Required Versions per Platform in each App Container

* **Pin Exact Versions (No `^` / `~`):** Use exact version strings in `package.json` so `npm ci` in GitHub Actions produces deterministic dependency trees across apps. 

* **Align Capacitor Core, CLI, Platform, and Plugins by Major Line:** Match `@capacitor/core`, `@capacitor/cli`, and `@capacitor/ios` to the same major release, and keep native plugins (such as `@capacitor-community/admob`) on a compatible major version to avoid native bridge crashes. 

* **Generate & Commit the Lockfile from the Pinned Manifest:** Whenever dependencies or versions change, regenerate `package-lock.json` via npm rather than editing lock hashes manually. 

* **Separate App Release Version vs. Build Number:**
* Store-facing marketing/release version (e.g., `1.0.0` or `1.1.2`) tracks user-visible releases in `package.json` / store metadata. 

* CI/build numbers increment per upload (e.g., TestFlight/App Store Connect) so each archive is unique. 

* **Target-Specific OS & Tooling Constraints:**
* **iOS (Capacitor + CI):** Target the required deployment floor (e.g., iOS 15.0) and enforce runner Xcode/SDK versions in CI; do not expect Windows to generate `Pods/` or `Podfile.lock` locally. 

* **Android (Google Play vs. Amazon):** Populate per-store IDs/profiles separately so Play Services and Amazon-specific requirements do not overwrite each other.

* **Web / Portal / PWA (`.msix`):** Record the active SDK/overlay version inside `profiles/<target>.json` so every generated copy in `targets/` can be traced back to its exact `sdk-templates/` revision.