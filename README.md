# 半两米铺

**[手机直接开玩](https://developer-ayou1002.github.io/banliangmipu/)** · [试玩邀请卡](https://developer-ayou1002.github.io/banliangmipu/invite.png) · [二维码](https://developer-ayou1002.github.io/banliangmipu/qr.png) · [分享与发布说明](桃夭/公开试玩/说明.md)

跟着白兔桃夭在水乡开一家米铺。消除食材交订单，合成桃花糕，去河边钓鱼，或者在花朝游园会上集章换古装。

<p>
  <img src="桃夭/公开试玩/开店教学/消消乐.png" alt="跟着亮起的两格交换食材，完成第一单" width="30%">
  <img src="桃夭/App/预览/游园.png" alt="游园地图上的三个摊位" width="30%">
  <img src="桃夭/App/预览/试衣镜.png" alt="桃夭穿上丹霞游侠套装" width="30%">
</p>

## 开始游玩

用手机扫码或打开上方链接。公开试玩页无需账号，进度保存在当前浏览器。

**1.4 首次游玩**　钓鱼会提示提竿时机，游园三个摊位各有实操教学。抽卡时可以先领开阁礼，查看单抽和十连价格，再决定是否抽取。衣橱可以先免费试穿，收集到第二套衣服再学穿戴。

[教学入口](桃夭/公开试玩/全玩法教学/教学入口.png) · [钓鱼](桃夭/公开试玩/全玩法教学/钓鱼.png) · [翻花牌](桃夭/公开试玩/全玩法教学/翻花牌.png) · [接桃子](桃夭/公开试玩/全玩法教学/接桃子.png) · [引水开花](桃夭/公开试玩/全玩法教学/引水开花.png) · [抽卡](桃夭/公开试玩/全玩法教学/抽卡.png) · [换装](桃夭/公开试玩/全玩法教学/换装.png)

**开店教学**　跟着棋盘上的 ① ② 交第一单。每单能在后厨取两次米袋，可以攒着。点「继续消消乐」接下一单，想蒸糕时再点底部「合米糕」，按提示把米袋磨成米粉，蒸出桃花糕卖 20 文。点左上角齿轮，从「开店教学」中选一项，就能在当前进度上重学。

[看交单奖励](桃夭/公开试玩/开店教学/交单.png) · [取米袋](桃夭/公开试玩/开店教学/取米袋.png) · [合米糕](桃夭/公开试玩/开店教学/合米糕.png) · [桃花糕出笼](桃夭/公开试玩/开店教学/出笼.png)

<img src="docs/qr.png" alt="扫码试玩半两米铺" width="196">

| 版本 | 文件 | 使用方法 |
| --- | --- | --- |
| Android 1.4.0 | [下载 APK](https://github.com/developer-aYou1002/banliangmipu/raw/refs/heads/main/%E6%A1%83%E5%A4%AD/App/%E5%8D%8A%E4%B8%A4%E7%B1%B3%E9%93%BA-1.4.0.apk) | 安卓 10 及以上，使用新版系统 WebView。安装后可离线游玩。 |
| iPhone 1.4.0 | [下载 Xcode 工程](https://github.com/developer-aYou1002/banliangmipu/raw/refs/heads/main/%E6%A1%83%E5%A4%AD/App/%E5%8D%8A%E4%B8%A4%E7%B1%B3%E9%93%BA-iPhone%E5%B7%A5%E7%A8%8B-1.4.0.zip) | iOS 16.4 及以上。解压后在 Mac 上用 Xcode 选择自己的团队和设备运行。[签名步骤](桃夭/App/iOS/README.md) |
| 网页 1.4 | [下载离线单文件](https://github.com/developer-aYou1002/banliangmipu/raw/refs/heads/main/%E6%A1%83%E5%A4%AD/%E5%8D%8A%E4%B8%A4%E7%B1%B3%E9%93%BA.html) | 下载后用浏览器打开。原版文档和二维码中的私人试玩页需要访问权限。 |
| 仓鼠原版 1.0 | [米半两](米半两/游戏/说明.md) | 保留初版角色、玩法、源码和美术。 |

安卓包已在断网的 Android 16 模拟器上从 1.3.0 覆盖升级。iPhone 工程尚待签名与真机验证，仓库不提供签名 IPA。可用 [SHA-256 校验清单](桃夭/App/SHA256.txt) 核对四个 App 交付文件。

## 存档与换装

在 App 里点左上角齿轮进入「存档管理」，导出 JSON 并传到另一台手机，导入时先核对两份进度。网页和 App 各自保存进度。卸载、清除数据或更换应用签名前请先备份。

[游戏玩法和 24 套衣装](桃夭/说明.md) · [App 操作与验收](桃夭/App/说明.md) · [桃夭 1.3 归档](桃夭/历史版本/1.3) · [桃夭 1.2 归档](桃夭/历史版本/1.2) · [桃夭 1.1 归档](桃夭/历史版本/1.1) · [米半两 1.0 归档](米半两/游戏/历史版本/1.0)

## 构建

最新的 [Android](桃夭/App/Android/README.md) 和 [iOS](桃夭/App/iOS/README.md) 工程已内置相同的游戏和美术。修改玩法或角色配置后，从仓库根目录运行以下命令同步网页、安卓与 iPhone 资源。

```sh
cd 桃夭
node 打包.cjs
node App/生成游戏.cjs
```

网页入口位于 `桃夭/手机版/dist/`。Android 使用 JDK 17 与 Android SDK 36，在 `桃夭/` 下运行 `bash App/Android/build.sh`。iPhone 使用完整 Xcode 打开 `桃夭/App/iOS/Mipu.xcodeproj`。个性化签名材料和部署账号配置保存在开发者本机。

[角色配置](桃夭/角色.json) · [美术资源](桃夭/美术) · [双端源码说明](桃夭/App/源码说明.md)
