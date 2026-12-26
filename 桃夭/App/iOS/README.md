# 半两米铺 · 桃夭 iPhone 版

版本 1.5.0，构建号 150。支持 iOS 16.4 及以上的 iPhone，竖屏单窗口。游戏和美术已打入 `Mipu/game.html`，首次启动也可离线游玩，无需账号或服务器。

## 安装到自己的 iPhone

1. 在 Mac 上安装[完整 Xcode](https://developer.apple.com/xcode/resources/)，首次打开时按提示安装 iOS 平台组件。在 Xcode 的 Settings → Accounts 里登录自己的 Apple 账户。
2. 解压整个工程包，让 `Mipu.xcodeproj` 与 `Mipu` 目录同级。双击 `Mipu.xcodeproj`，在左侧依次选择蓝色工程图标、TARGETS 下的 Mipu、Signing & Capabilities。保留自动签名，在 Team 中选自己的团队或 Personal Team。若提示标识已占用，请把 `cn.halfrice.mipu` 改为该团队可用的唯一标识。
3. 用数据线连接、解锁并配对 iPhone。若设备提示需要开发者模式，请按提示开启。在 Xcode 顶部选中 Mipu 和自己的 iPhone，按 ⌘R。安装好后可从 iPhone 桌面打开「半两米铺」。

本目录提供 Xcode 源码工程，不含签名安装包、用户证书或描述文件。个人免费团队的描述文件有效期为 7 天，过期后需再通过 Xcode 构建安装。请保持开发团队和 Bundle ID 一致，提前导出进度。[Apple 个人设备测试说明](https://developer.apple.com/help/account/basics/about-your-developer-account/)

只想预览时，可以在 Xcode 的运行目标里选已安装的 iPhone 模拟器并按 ⌘R。工程无需 CocoaPods 或第三方 Swift 包。可选脚本 `bash 检查构建.sh` 只在本地用 iOS SDK 检查编译和资源，不会签名或安装。

## 游戏与存档

- 给街坊交单赚铜钱，在后巷建房、买家具，再邀请街坊来做客。备份会保留房屋、已买的家具、摆放位置和邀请街坊的次数。导入旧版存档时，米铺进度按备份恢复，小家会回到未建造状态。
- 「合米糕」优先用交单奖励的米袋补给，不扣铜钱。补给用完，稻穗每束 1 文，通常取 2 束。只剩 1 个空位或 1 文时取 1 束。满盘或买不起时不会扣钱。
- 左上角齿轮可学习消消乐、合米糕、钓鱼、游园、抽卡、换装和建房布置。选择感兴趣的玩法跟随提示，随时可以重学。教学状态使用单独的本机存储键，JSON 备份仅迁移游戏进度。
- 点击游戏左上角齿轮，进入「存档管理」即可导出 JSON 备份。分享菜单中可选择「存储到文件」。导入时选取原备份文件，核对两份进度后再确认覆盖。
- 进度存放在本机。更换设备、改变 Bundle ID 或卸载前，请先导出备份。使用同一份 JSON 可在支持这种备份格式的设备间迁移。
- 在衣橱试衣镜中可以保存已拥有服装的 PNG 立绘。通关后可从故事页保存 WebP 纪念画。导出操作需要用户在系统分享面板中选择保存位置或接收方。

## 工程说明

- `GameViewController.swift` 使用 WKWebView 加载游戏，仅允许访问本地游戏页。进入后台和恢复时分别派发 `mipupause`、`mipuresume`。游戏网页负责决定暂停后的恢复方式。
- `LocalGame.swift` 在启动时从应用包生成离线页面缓存，并把游戏键 `miban-shop.v1` 的进度镜像到应用沙盒的 Application Support。缓存或网页存储缺失时，可在游戏脚本运行前恢复最近的原生镜像。
- `ShareFile.swift` 仅接受 PNG、WebP 和米铺 JSON 备份，图片限制为单张 8 MiB、每边最多 4096 像素，JSON 限制为 256 KiB。临时分享文件在分享结束后清理。
- 如果更新了游戏源文件，需要同步更新 `Mipu/game.html` 并重新构建应用。请继续使用原来的 Bundle ID 和存档键，以保留升级前的本机进度。

## 验证范围

本机未安装完整 Xcode。已检查工程配置，并在 macOS SDK 的 Mac Catalyst 接口下完成 Swift 类型检查。请在完整 Xcode 中验证 iPhone 签名安装、屏幕安全区、文件选择器与分享面板。
