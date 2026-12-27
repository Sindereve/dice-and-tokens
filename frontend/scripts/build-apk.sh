#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
export ANDROID_HOME="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-$HOME/Android/Sdk}}"
export FAMI_INTERNAL=1
node --env-file-if-exists=.env -e '
  const url = new URL(process.env.EXPO_PUBLIC_API_URL);
  if (!["http:", "https:"].includes(url.protocol) || url.href !== url.origin + "/") {
    throw Error("Set EXPO_PUBLIC_API_URL to the backend origin");
  }
'
npx expo prebuild --platform android --no-install
cd android
./gradlew :app:assembleRelease --max-workers=4
echo "Internal APK: android/app/build/outputs/apk/release/app-release.apk"
