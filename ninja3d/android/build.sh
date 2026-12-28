#!/usr/bin/env bash
# Đóng gói APK bằng công cụ Android có sẵn trong Ubuntu:
#   apt-get install apksigner aapt zipalign dalvik-exchange android-sdk-platform-23 openjdk-21-jdk
set -euo pipefail; cd "$(dirname "$0")"
JAR=/usr/lib/android-sdk/platforms/android-23/android.jar; B=../../build/ninja3d; KEY="${KEYSTORE:-$PWD/game.keystore}"; PASS="${KEYPASS:-matnadem}"
rm -rf "$B"; mkdir -p "$B/cls" "$B/assets" ../../dist; cp ../../docs/ninja3d/index.html ../../docs/ninja3d/data.bin "$B/assets/"
javac -nowarn --release 8 -cp "$JAR" -d "$B/cls" java/vn/ninjavongam3d/*.java 2>&1 | grep -v -E "warning|^Note|Picked up" || true
dalvik-exchange --dex --min-sdk-version=24 --output="$B/classes.dex" "$B/cls"
aapt package -f -M AndroidManifest.xml -S res -A "$B/assets" -I "$JAR" --min-sdk-version 24 --target-sdk-version 34 -F "$B/raw.apk"
(cd "$B" && aapt add raw.apk classes.dex >/dev/null); zipalign -f 4 "$B/raw.apk" "$B/al.apk"
[ -f "$KEY" ] || keytool -genkeypair -keystore "$KEY" -storepass "$PASS" -keypass "$PASS" -alias game -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Mat Na Dem" 2>/dev/null
apksigner sign --ks "$KEY" --ks-pass "pass:$PASS" --out ../../dist/NinjaVongAm3D.apk "$B/al.apk"; rm -f ../../dist/NinjaVongAm3D.apk.idsig
apksigner verify --verbose ../../dist/NinjaVongAm3D.apk | grep -E "^Verifies|v[123] scheme"; ls -la ../../dist/NinjaVongAm3D.apk
