#!/bin/bash
# JDK 17, Android SDK Platform 36 + Build Tools 36, zip. No network or Gradle required.
set -euo pipefail
cd "$(dirname "$0")"
src="$PWD/app/src/main"
sdk="${ANDROID_SDK_ROOT:-${ANDROID_HOME:-$HOME/Library/Android/sdk}}"
bt="${BUILD_TOOLS:-$sdk/build-tools/36.0.0}"
platform="${ANDROID_JAR:-$sdk/platforms/android-36/android.jar}"
if [[ -n "${JAVA_HOME:-}" ]]; then export PATH="$JAVA_HOME/bin:$PATH"; fi
for tool in java javac jar keytool openssl zip; do command -v "$tool" >/dev/null || { echo "Missing: $tool"; exit 1; }; done
[[ -s "$platform" && -x "$bt/aapt2" && -x "$bt/d8" && -x "$bt/apksigner" && -x "$bt/zipalign" ]] || { echo 'Set ANDROID_SDK_ROOT or BUILD_TOOLS + ANDROID_JAR'; exit 1; }
[[ -s "$src/assets/game.html" ]] || { echo 'Run node 生成游戏.cjs first'; exit 1; }
version=1.27.0
buildCode=370
output="${MIPU_APK:-$PWD/../半两米铺-$version.apk}"
build="$(mktemp -d "${TMPDIR:-/tmp}/mipu-XXXXXXXX")"
trap 'rm -rf "$build"' EXIT
mkdir -p "$build"/{gen,classes,dex}
"$bt/aapt2" compile --dir "$src/res" -o "$build/res.zip"
"$bt/aapt2" link -o "$build/base.apk" -I "$platform" --manifest "$src/AndroidManifest.xml" \
  --java "$build/gen" -A "$src/assets" --version-code "$buildCode" --version-name "$version" "$build/res.zip"
javac -encoding UTF-8 -source 8 -target 8 -bootclasspath "$platform" -classpath "$bt/core-lambda-stubs.jar" \
  -d "$build/classes" "$src/java/cn/halfrice/mipu/MainActivity.java" "$src/java/cn/halfrice/mipu/PictureProvider.java" "$build/gen/cn/halfrice/mipu/R.java"
jar cf "$build/classes.jar" -C "$build/classes" .
"$bt/d8" --min-api 29 --lib "$platform" --output "$build/dex" "$build/classes.jar"
(cd "$build/dex" && zip -q -X "$build/base.apk" classes*.dex)
"$bt/zipalign" -f -p 4 "$build/base.apk" "$build/aligned.apk"

# Persist the local signing identity outside of the distributable project.
keys="${MIPU_SIGN_DIR:-$HOME/.local/share/banliang-mipu/signing}"
store="$keys/mipu.p12"
pass="$keys/key.pass"
if [[ ! -e "$store" && ! -e "$pass" ]]; then
  (
    umask 077
    mkdir -p "$keys"
    set -o noclobber
    openssl rand -hex 32 > "$pass"
    keytool -genkeypair -keystore "$store" -storetype PKCS12 -storepass:file "$pass" -keypass:file "$pass" \
      -alias mipu -keyalg RSA -keysize 3072 -validity 10000 -dname 'CN=Banliang Mipu Local Build'
  )
fi
[[ -s "$store" && -s "$pass" ]] || { echo 'Restore the complete signing folder before building'; exit 1; }
"$bt/apksigner" sign --ks "$store" --ks-key-alias mipu --ks-pass "file:$pass" --v4-signing-enabled false \
  --out "$build/signed.apk" "$build/aligned.apk"
"$bt/apksigner" verify --verbose "$build/signed.apk"
"$bt/zipalign" -c -p 4 "$build/signed.apk"
"$bt/aapt2" dump badging "$build/signed.apk" > "$build/manifest.txt"
grep -F "package: name='cn.halfrice.mipu' versionCode='$buildCode' versionName='$version'" "$build/manifest.txt" >/dev/null
cp "$build/signed.apk" "$output"
echo "APK  $output"
