#!/usr/bin/env bash
# scripts/prepare-native-v2.1-notifications.sh
# Run AFTER Apple App Store & Google Play approve v2.0!
# Installs @capacitor/local-notifications for offline OS-level morning wake alarms & evening streak-savers,
# while preserving the already-installed @capacitor/push-notifications bridge.
# (Note: public/js/lucid-retention.js already auto-detects Capacitor.Plugins.LocalNotifications!)

set -euo pipefail
cd "$(dirname "$0")/.."

echo "1. Installing @capacitor/local-notifications@6.1.2 (matching Capacitor 6)..."
npm install @capacitor/local-notifications@6.1.2

echo "2. Syncing Capacitor iOS and Android native projects..."
npx cap sync

echo "3. Ready for v2.1 native build!"
echo "   - Android: ensure POST_NOTIFICATIONS & SCHEDULE_EXACT_ALARM are in android/app/src/main/AndroidManifest.xml, bump versionCode in android/app/build.gradle, and run ./gradlew bundleRelease"
echo "   - iOS: ensure Push Notifications capability is enabled in Xcode Signing & Capabilities, bump CURRENT_PROJECT_VERSION, and Archive to App Store Connect."
