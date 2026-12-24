# ALL MATKA — Android APK & Signed AAB Release Guide

This guide sets up **100% free** Android APK and Google Play-ready signed Android App Bundle (`.aab`) builds using **Capacitor** and **GitHub Actions** — no paid CI tools or heavy local Android Studio/Gradle installs required.

## App Identifiers

- **App Name:** `ALL MATKA`
- **Package ID (`applicationId`):** `com.allmatka.app`
- **Web Output Directory:** `dist/`
- **Bundled Static Assets:** `/logo.png`, `src/data/recipes/*.json` (compiled into `dist/assets/`), flagship local editorial food photos (`dist/src/assets/images/`).

---

## 1. Local Commands

```bash
npm install
npm run build        # Build static Vite app into dist/
npm run cap:sync     # Run npm run build && npx cap sync android
```

---

## 2. Generate a Release Keystore Locally (One-Time Setup)

Run this **once** on your computer and store the `.jks` file and passwords safely outside Git (e.g. a password manager + encrypted backup):

```bash
keytool -genkeypair -v \
  -storetype PKCS12 \
  -keystore release-keystore.jks \
  -alias allmatka \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000
```

> **Never commit `release-keystore.jks` or real passwords to Git.** `.gitignore` already blocks `*.jks`, `*.keystore`, `*.apk`, `*.aab`, and `key.properties`.

---

## 3. Encode the Keystore as Base64

### macOS / Linux
```bash
base64 -w 0 release-keystore.jks > keystore.b64.txt
```
*(On macOS, `base64 -i release-keystore.jks | tr -d '\n' > keystore.b64.txt`)*

### Windows PowerShell
```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("release-keystore.jks")) | Set-Content keystore.b64.txt
```

Delete `keystore.b64.txt` after pasting it into GitHub Secrets.

---

## 4. Add GitHub Repository Secrets

Go to **GitHub Repository → Settings → Secrets and variables → Actions → New repository secret**, and add these 4 secrets:

| Secret Name | Value |
|---|---|
| `KEYSTORE_BASE64` | Single-line base64 string of `release-keystore.jks` |
| `KEYSTORE_PASSWORD` | Password used when creating the keystore |
| `KEY_ALIAS` | Alias used when creating the keystore (e.g. `allmatka`) |
| `KEY_PASSWORD` | Password for the key alias (same as keystore password for PKCS12) |

---

## 5. Run the Free Cloud Build

1. Push your code to `main` (or tag a release like `v1.0.0`, or trigger **Actions → Android APK & AAB Release Build → Run workflow** manually).
2. Download the build artifacts from the finished workflow run:
   - **`all-matka-debug-apk`** → `app-debug.apk` (install directly on any Android phone for testing).
   - **`all-matka-release-aab`** → `app-release.aab` (upload to Google Play Console; generated whenever all 4 signing secrets are set).

---

## 6. Local Signed Release Build (Optional)

If you ever build locally with Android Studio / Gradle:

```bash
export KEYSTORE_PATH="/path/to/release-keystore.jks"
export KEYSTORE_PASSWORD="your-keystore-password"
export KEY_ALIAS="allmatka"
export KEY_PASSWORD="your-key-password"
npm run cap:sync
cd android && ./gradlew bundleRelease
```

---

## 7. Google Play Console Pre-Upload Checklist

Before uploading `app-release.aab` to Play Console, confirm:

1. **Package ID matches:** `applicationId` in `android/app/build.gradle` and `appId` in `capacitor.config.json` are both `com.allmatka.app`.
2. **Increment `versionCode`:** Bump `versionCode` (integer, e.g. `1` → `2` → `3`) in `android/app/build.gradle` before every Play Console upload.
3. **Update `versionName`:** Keep `versionName` human-readable and matching your release tag (e.g. `"1.0.0"` → `"1.0.1"`).
4. **Offline asset verification:** Confirm `dist/logo.png`, `dist/index.html`, `dist/src/assets/images/*`, and compiled JSON recipe chunks are copied into `android/app/src/main/assets/public/` after `npm run cap:sync`.
5. **WebView & Navigation smoke test on device:**
   - Splash screen centers `/logo.png` with `Powered by ALL MATKA` and transitions smoothly to Home (no Skip button).
   - Fixed Bottom Navigation Bar (`Home`, `Explore`, `Saved`, `Profile`) remains anchored at the bottom while only the main content pane scrolls.
   - Safe-area bottom padding keeps tabs above Android gesture bar (`env(safe-area-inset-bottom)`).
   - `Categories` dropdown stays compact and opens dedicated `/categories/:slug` screens cleanly.
   - Zero horizontal scroll on 360px–430px phones.
6. **App icon & Play listing:** Upload your exact `public/logo.png` (and 512×512 PNG icon + feature graphic) in Play Console, plus provide a hosted Privacy Policy URL pointing to `/privacy-policy`.
7. **Target SDK:** Ensure Android Studio / Gradle `targetSdkVersion` satisfies the current Google Play requirement before production rollout.
