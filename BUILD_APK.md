# 🔨 Building Kaaze Pulse Android APK

This guide covers every method to generate a downloadable `.apk` file for your Android device.

---

## Prerequisites

1. **Node.js 18+** installed
2. **Expo account** — free at https://expo.dev/signup
3. **EAS CLI** installed globally:
   ```bash
   npm install -g eas-cli
   ```
4. Log in to your Expo account:
   ```bash
   eas login
   ```

---

## ⚡ Quick Start (Recommended — Cloud APK Build)

This builds a release APK on Expo's cloud servers. No Android SDK needed locally.

```bash
cd kaaze-pulse

# Install dependencies
npm install

# Log in to Expo
eas login

# Initialize the EAS project (links to your Expo account)
eas init

# Build a release APK
eas build --platform android --profile apk
```

After 5–15 minutes, EAS will provide a **download URL** for your `.apk` file.  
Install it directly on any Android phone.

---

## 📦 All Build Commands

| Command | Profile | Output | Use Case |
|---------|---------|--------|----------|
| `npm run build:apk` | `apk` | `.apk` (release) | Install directly on phone |
| `npm run build:apk:preview` | `preview` | `.apk` (release, internal) | Share with testers |
| `npm run build:aab` | `production` | `.aab` (app bundle) | Upload to Google Play Store |
| `npm run build:apk:local` | `apk` | `.apk` (local build) | Build on your machine (needs Android SDK) |

---

## Method 1: Cloud Build (No Android SDK Required)

### Step-by-step:

```bash
# 1. Navigate to project
cd kaaze-pulse

# 2. Install dependencies
npm install

# 3. Log in to Expo
eas login

# 4. Initialize project on EAS (first time only)
eas init

# 5. Build APK (cloud build — free tier: 1 build at a time)
eas build --platform android --profile apk
```

### What happens:
- Your code is uploaded to Expo's build servers
- An Android APK is compiled in the cloud
- You get a **download link** when complete (5–15 min)
- Download the APK and install on any Android device

### After build completes:
```bash
# List your builds and download URLs
eas build:list --platform android

# Or open directly in browser
eas build:view --platform android
```

---

## Method 2: Local Build (Requires Android SDK)

Build the APK on your own machine without sending code to the cloud.

### Prerequisites:
- **Java 17** (JDK)
- **Android SDK** (via Android Studio or standalone)
- `ANDROID_HOME` environment variable set

### Commands:

```bash
# Build APK locally
eas build --platform android --profile apk --local

# The .apk file will be saved in your project directory
# Typically output as: build-xxxxxxxx.apk
```

---

## Method 3: Expo Prebuild + Gradle (Full Control)

For advanced users who want to build manually with Gradle:

```bash
# 1. Generate the native Android project
npx expo prebuild --platform android

# 2. Navigate to the android directory
cd android

# 3. Build release APK with Gradle
./gradlew assembleRelease

# 4. APK will be at:
#    android/app/build/outputs/apk/release/app-release.apk
```

> **Note:** This requires Android SDK, Java 17, and proper signing configuration.

---

## 🔑 APK Signing

### For cloud builds (EAS):
- EAS **automatically generates** a keystore for you on first build
- It's stored securely on Expo's servers
- No manual signing needed for testing APKs

### For production / Play Store:
```bash
# Generate your own keystore (optional, for custom signing)
eas credentials --platform android

# Or let EAS manage it (recommended)
```

### For local/manual builds:
If you use Method 3 (Gradle), create a signing config in `android/app/build.gradle`:
```groovy
android {
    signingConfigs {
        release {
            storeFile file('my-release-key.keystore')
            storePassword 'your-store-password'
            keyAlias 'your-key-alias'
            keyPassword 'your-key-password'
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.release
        }
    }
}
```

---

## 🔧 Before Building: Configuration Checklist

1. **Update `app.json`** — replace placeholders:
   ```json
   "extra": {
     "eas": {
       "projectId": "your-actual-project-id"  // from `eas init`
     }
   },
   "owner": "your-expo-username"
   ```
   > `eas init` fills these in automatically.

2. **Replace icon files** (optional but recommended):
   - `src/assets/icon.png` — 1024×1024 app icon
   - `src/assets/adaptive-icon.png` — 1024×1024 foreground for adaptive icons
   - Use tools like https://icon.kitchen to generate proper icons

3. **Verify dependencies:**
   ```bash
   npx expo doctor
   ```

---

## 📲 Installing the APK

Once you have the `.apk` file:

1. Transfer to your Android phone (USB, email, cloud drive, etc.)
2. On the phone, tap the `.apk` file
3. If prompted, enable **"Install from unknown sources"** in Settings
4. Tap **Install**
5. Open **Kaaze Pulse** 🎉

---

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| `eas: command not found` | Run `npm install -g eas-cli` |
| Build fails with icon error | Ensure `src/assets/icon.png` exists (1024×1024 PNG) |
| "Not logged in" | Run `eas login` |
| Build stuck/queued | Free tier has 1 concurrent build. Wait or upgrade. |
| Local build fails | Ensure `ANDROID_HOME` is set, Java 17 installed |
| "projectId" error | Run `eas init` to link your project |

---

## 📊 Build Profiles Summary

From `eas.json`:

| Profile | Type | Purpose |
|---------|------|---------|
| `development` | Debug APK | Development with dev client |
| `preview` | Release APK | Internal testing/sharing |
| `production` | AAB Bundle | Google Play Store upload |
| `apk` | Release APK | Direct install on device |

---

## 🚀 TL;DR — Fastest Path to APK

```bash
cd kaaze-pulse
npm install
eas login
eas init
eas build --platform android --profile apk
# Wait 5-15 min → download APK → install on phone
```

That's it! You'll have a production-ready APK.
