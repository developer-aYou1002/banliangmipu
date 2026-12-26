#!/bin/bash
# Copy an SDK-built iPhone app into a private staging directory, then verify its contents.
set -euo pipefail
base="$(cd "$(dirname "$0")" && pwd)"
project="$base/../iOS"
if [[ -d "$base/Mipu.xcodeproj" ]]; then project="$base"; fi
if [[ -z "${DEVELOPER_DIR:-}" && -d /Applications/Xcode.app/Contents/Developer ]]; then
    export DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer
fi
if ! xcrun --find xcodebuild >/dev/null 2>&1 || ! xcrun --sdk iphoneos --show-sdk-path >/dev/null 2>&1; then
    echo "此步骤需要完整的 Xcode 和 iOS SDK，尚未生成安装包。" >&2
    exit 2
fi
[[ -d "$project/Mipu.xcodeproj" && -s "$project/Mipu/game.html" ]] || { echo "缺少完整工程或游戏资源。" >&2; exit 3; }
out="${1:-$base}"
mkdir -p "$out"
out="$(cd "$out" && pwd)"
build=$(mktemp -d "${TMPDIR:-/tmp}/Mipu-build.XXXXXXXX")
trap 'rm -rf "$build"' EXIT
xcrun xcodebuild -version
xcrun xcodebuild -project "$project/Mipu.xcodeproj" -scheme Mipu -configuration Release \
  -destination 'generic/platform=iOS' -sdk iphoneos -derivedDataPath "$build/derived" \
  CODE_SIGNING_ALLOWED=NO CODE_SIGNING_REQUIRED=NO build
product="$build/derived/Build/Products/Release-iphoneos/半两米铺.app"
plist="$product/Info.plist"
get() { /usr/libexec/PlistBuddy -c "Print :$1" "$plist"; }
exe="$product/$(get CFBundleExecutable)"
version=$(get CFBundleShortVersionString)
[[ -x "$exe" && "$(get CFBundleSupportedPlatforms:0)" == "iPhoneOS" ]]
[[ "$(get UIDeviceFamily:0)" == '1' && "$(get CFBundlePackageType)" == 'APPL' ]]
[[ "$version" =~ ^[0-9]+([.][0-9]+)*$ && ! -e "$product/embedded.mobileprovision" ]]
xcrun lipo -verify_arch arm64 "$exe"
cmp "$project/Mipu/game.html" "$product/game.html"
[[ -s "$product/Assets.car" && -d "$product/LaunchScreen.storyboardc" && -f "$product/PrivacyInfo.xcprivacy" ]]
mkdir -p "$build/dist/Payload"
/usr/bin/ditto --norsrc --noextattr "$product" "$build/dist/Payload/半两米铺.app"
name="Mipu-$version-unsigned.ipa"
(cd "$build/dist" && /usr/bin/zip -qry -X "$build/$name" Payload)
unzip -tq "$build/$name"
cp "$build/$name" "$out/$name"
(cd "$out" && shasum -a 256 "$name" > "$name.sha256" && shasum -a 256 -c "$name.sha256")
echo "生成 $name，面向 iPhone 真机。仍需签名，不能直接安装。"
