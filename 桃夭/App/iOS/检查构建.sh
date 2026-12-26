#!/bin/bash
# Compile the included iOS target locally without making signing or account changes.
set -euo pipefail
cd "$(dirname "$0")"
if [[ -z "${DEVELOPER_DIR:-}" && -d /Applications/Xcode.app/Contents/Developer ]]; then
    export DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer
fi
if ! xcrun --find xcodebuild >/dev/null 2>&1 || ! xcrun --sdk iphoneos --show-sdk-path >/dev/null 2>&1; then
    echo "需要完整 Xcode 和 iOS 平台支持。请安装后打开一次 Xcode，完成组件配置。" >&2
    exit 2
fi
[[ -s Mipu/game.html ]] || { echo "缺少 Mipu/game.html，请解压完整工程。" >&2; exit 3; }
build=$(mktemp -d "${TMPDIR:-/tmp}/Mipu-iOS.XXXXXXXX")
trap 'rm -rf "$build"' EXIT
xcrun xcodebuild -project Mipu.xcodeproj -scheme Mipu -configuration Debug \
    -destination 'generic/platform=iOS' -derivedDataPath "$build" \
    CODE_SIGNING_ALLOWED=NO build
cmp Mipu/game.html "$build/Build/Products/Debug-iphoneos/半两米铺.app/game.html"
echo "iOS 编译通过，离线游戏资源完整。真机安装请在 Xcode 中选择自己的签名团队和 iPhone。"
