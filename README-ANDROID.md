# Cookie Evolution Clicker — Android

## Install the APK

Install `Cookie-Evolution-Clicker-v1.0.0.apk` on an Android 10+ device. Android will ask you to allow installation from the file source. The APK is signed and verified.

The APK contains the complete game and does not require an internet connection.

## Project

- Application ID: `com.cookieevolution.clicker`
- Version: `1.0.0`
- Minimum SDK: Android 10 (API 29)
- Target SDK: API 35
- Orientation: portrait
- Game source: `android/app/src/main/assets/index.html`
- Web save key: `crumb-save-v1`

## Build from source

Use JDK 21 (JDK 17 also works):

```bash
cd android
JAVA_HOME=/usr/lib/jvm/temurin-21-jdk-amd64 ./gradlew assembleRelease
```

The unsigned artifact is written to:

`android/app/build/outputs/apk/release/app-release-unsigned.apk`

## Rebuild the included signed APK

The project includes the generated development signing key at `keystore/cookie-evolution-release.jks` in the Android directory. Sign and package with:

```bash
cd android
JAVA_HOME=/usr/lib/jvm/temurin-21-jdk-amd64 ./gradlew assembleRelease \
  -Pandroid.injected.signing.store.file=$PWD/keystore/cookie-evolution-release.jks \
  -Pandroid.injected.signing.store.password=cookieevolution \
  -Pandroid.injected.signing.key.alias=cookieevolution \
  -Pandroid.injected.signing.key.password=cookieevolution
```

For Play Store publication, replace this development key with your organization's private release keystore and preserve it securely. Never publish a signing password or keystore if it is intended to remain private.

## Reproduce and test

1. Install the signed APK on Android 10 or newer.
2. Tap the cookie repeatedly and confirm the cookie count and click value update.
3. Buy a building and wait at least two seconds; confirm it adds at least its advertised CPS multiplied by the displayed multiplier.
4. Enable a second building or purchase an ascension multiplier and confirm CPS changes immediately.
5. Close the app, wait, and reopen it; confirm the 8-hour-capped “Welcome back!” offline award.
6. Close and reopen the app to confirm saved cookies, buildings, achievements, and settings restore.
