#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ANDROID_DIR="$ROOT_DIR/android"
MAIN_DIR="$ANDROID_DIR/app/src/main"
BUILD_DIR="$ANDROID_DIR/build"
SDK_DIR="${ANDROID_HOME:-/opt/android-sdk}"
BUILD_TOOLS="$SDK_DIR/build-tools/34.0.0"
ANDROID_JAR="$SDK_DIR/platforms/android-34/android.jar"
KEYSTORE="$ANDROID_DIR/keystore/noor-release.keystore"
OUTPUT_APK="$ROOT_DIR/noor-app.apk"

echo "==> [1/7] Building Vite web bundle..."
cd "$ROOT_DIR"
npm run build

echo "==> [2/7] Preparing Android web assets (keeping app icon, excluding unused chat attachments)..."
ASSETS_PUBLIC="$MAIN_DIR/assets/public"
rm -rf "$ASSETS_PUBLIC"
mkdir -p "$ASSETS_PUBLIC"

python3 - <<PY
import os, shutil

dist_dir = "$ROOT_DIR/dist"
dest_dir = "$ASSETS_PUBLIC"
keep_aistudio_files = {
    "20261031_171524_0000_798e640e.png",
    "download_27a5cab2.png",
}

for root, dirs, files in os.walk(dist_dir):
    rel = os.path.relpath(root, dist_dir)
    if rel == "audio" or rel.startswith("audio/") or rel.startswith("audio\\\\"):
        continue
    if rel.startswith("assets/aistudio") or rel.startswith("assets\\\\aistudio"):
        target_sub = os.path.join(dest_dir, rel)
        os.makedirs(target_sub, exist_ok=True)
        for f in files:
            if f in keep_aistudio_files:
                shutil.copy2(os.path.join(root, f), os.path.join(target_sub, f))
        continue
    target_sub = dest_dir if rel == "." else os.path.join(dest_dir, rel)
    os.makedirs(target_sub, exist_ok=True)
    for f in files:
        shutil.copy2(os.path.join(root, f), os.path.join(target_sub, f))
PY

echo "==> [3/7] Ensuring release signing keystore exists..."
mkdir -p "$ANDROID_DIR/keystore"
if [ ! -f "$KEYSTORE" ]; then
  keytool -genkeypair -v \
    -keystore "$KEYSTORE" \
    -alias noor \
    -keyalg RSA \
    -keysize 2048 \
    -validity 10000 \
    -storepass noorapp2026 \
    -keypass noorapp2026 \
    -dname "CN=Noor Islamic App, OU=Mobile, O=Noor, L=Dhaka, C=BD"
fi

echo "==> [4/7] Compiling Android resources with aapt2..."
rm -rf "$BUILD_DIR"
mkdir -p "$BUILD_DIR/res" "$BUILD_DIR/gen" "$BUILD_DIR/classes" "$BUILD_DIR/dex"

"$BUILD_TOOLS/aapt2" compile \
  --dir "$MAIN_DIR/res" \
  -o "$BUILD_DIR/res/compiled.zip"

"$BUILD_TOOLS/aapt2" link \
  -o "$BUILD_DIR/unaligned.apk" \
  -I "$ANDROID_JAR" \
  --manifest "$MAIN_DIR/AndroidManifest.xml" \
  -A "$MAIN_DIR/assets" \
  --java "$BUILD_DIR/gen" \
  --min-sdk-version 24 \
  --target-sdk-version 34 \
  --version-code 26 \
  --version-name "1.4.3" \
  -R "$BUILD_DIR/res/compiled.zip" \
  --auto-add-overlay

echo "==> [5/7] Compiling Java sources..."
javac --release 8 \
  -classpath "$ANDROID_JAR" \
  -d "$BUILD_DIR/classes" \
  "$BUILD_DIR/gen/com/noor/islamic/app/R.java" \
  "$MAIN_DIR/java/com/noor/islamic/app/"*.java

echo "==> [6/7] Converting bytecode to DEX with d8..."
CLASS_FILES=$(find "$BUILD_DIR/classes" -name "*.class")
"$BUILD_TOOLS/d8" \
  --release \
  --min-api 24 \
  --lib "$ANDROID_JAR" \
  --output "$BUILD_DIR/dex" \
  $CLASS_FILES

python3 - <<PY
import zipfile
with zipfile.ZipFile("$BUILD_DIR/unaligned.apk", "a", compression=zipfile.ZIP_DEFLATED) as zf:
    zf.write("$BUILD_DIR/dex/classes.dex", "classes.dex")
PY

echo "==> [7/7] Aligning and signing APK..."
"$BUILD_TOOLS/zipalign" -f -p 4 "$BUILD_DIR/unaligned.apk" "$BUILD_DIR/aligned.apk"
"$BUILD_TOOLS/apksigner" sign \
  --ks "$KEYSTORE" \
  --ks-pass pass:noorapp2026 \
  --key-pass pass:noorapp2026 \
  --ks-key-alias noor \
  --out "$OUTPUT_APK" \
  "$BUILD_DIR/aligned.apk"

"$BUILD_TOOLS/apksigner" verify --verbose "$OUTPUT_APK"
rm -f "${OUTPUT_APK}.idsig"
ls -lh "$OUTPUT_APK"
echo "==> Done! APK generated at: $OUTPUT_APK"
