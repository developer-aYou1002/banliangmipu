#!/bin/bash
# Launch the project with a full Xcode installation, independent of the system xcode-select setting.
set -euo pipefail
base="$(cd "$(dirname "$0")" && pwd)"
project="$base/Mipu.xcodeproj"
if [[ ! -d "$project" ]]; then project="$base/../iOS/Mipu.xcodeproj"; fi
if [[ ! -d "$project" || ! -s "$(dirname "$project")/Mipu/game.html" ]]; then
    echo "工程不完整。请先解压整个自测包，保留 Mipu 目录和 Mipu.xcodeproj。"
    exit 3
fi
if [[ -z "${DEVELOPER_DIR:-}" && -d /Applications/Xcode.app/Contents/Developer ]]; then
    export DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer
fi
if ! xcrun --find xcodebuild >/dev/null 2>&1 || ! xcrun --sdk iphoneos --show-sdk-path >/dev/null 2>&1; then
    echo '请先安装完整的 Xcode，首次打开时安装 iOS 平台组件，再双击 Mipu.xcodeproj。'
    echo 'https://developer.apple.com/xcode/resources/'
    exit 2
fi
printf '%s\n' '在 Xcode 中选择 Mipu → Signing & Capabilities → Team。' '连接你的 iPhone，选择它作为运行目标，按 ⌘R 即可安装。'
dev=$(xcrun --find xcodebuild)
xcode="${dev%/Contents/Developer/usr/bin/xcodebuild}"
if [[ -d "$xcode" && "$xcode" == *.app ]]; then
    open -a "$xcode" "$project"
else
    open "$project"
fi
