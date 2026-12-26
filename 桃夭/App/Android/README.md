# 半两米铺 1.3.0 · Android

把 `半两米铺-1.3.0.apk` 传到安卓手机，在文件管理器里打开，按系统提示安装。启动图标是穿粉色古装的桃夭。最低系统为 Android 10，需支持现代网页特性的 Android 系统 WebView。若设备的 WebView 长期未更新，请先更新。

从 1.2.1 升级时，先导出一份进度备份，再用同签名 APK 直接更新。保留原应用即可沿用进度。

## 操作

- 游戏和图片都在安装包内。无需网络、登录或额外数据包。
- 新手可按 ①、② 交换棋子，再到「合米糕」领取两次米袋补给。点「跳过」随时结束当前教学，左上角齿轮可重新学习。教学记录仅存在本机。
- 轻点左上角的齿轮进入「存档管理」。导出时在系统文件选择器中保存，导入时选本机上的 JSON 文件。可在导入前核对两份进度。
- 系统返回键会先收起弹窗，在游园子游戏中回到地图，其他页回到米铺。在米铺首页按返回会把游戏切到后台。
- 进入「衣橱」选择已有造型，点「试衣镜」可导出透明 PNG。领取灯会纪念画可保存 WebP。

## 本地重建

工程采用 Android SDK 命令行打包。使用 JDK 17、Android SDK Platform 36、Build Tools 36.0.0、zip 和 OpenSSL。已包含完整的 `app/src/main/assets/game.html`，直接重建 APK 无需 Node、Gradle 或 npm。

```sh
export ANDROID_SDK_ROOT="$HOME/Library/Android/sdk"
bash build.sh
```

如 SDK 目录不同，可分别设置 `ANDROID_JAR` 和 `BUILD_TOOLS`。也可以用 `MIPU_APK` 指定输出文件绝对路径。应用标识为 `cn.halfrice.mipu`，构建号 130，目标 API 36。Android WebView 在应用内拦截唯一的资源入口，文件直接来自 APK。清单没有申请网络或共享存储权限。

首次运行脚本时会在 `~/.local/share/banliang-mipu/signing/` 生成专用的本地签名密钥与密码文件。后续构建复用同一身份。请私下安全保管整个目录，切勿随源码分享。在另一台电脑上重新生成密钥会使已有版本无法直接覆盖安装。更换签名前先导出存档。构建时可用 `MIPU_SIGN_DIR` 指向原签名目录。
