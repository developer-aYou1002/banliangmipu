import UIKit
import WebKit

/// WKUserContentController 会强持有消息处理器，转发对象只弱引用页面。
@MainActor
private final class GameMessages: NSObject, WKScriptMessageHandler {
    weak var owner: GameViewController?

    func userContentController(_ userContentController: WKUserContentController,
                               didReceive message: WKScriptMessage) {
        owner?.receive(message)
    }
}

final class GameViewController: UIViewController, WKNavigationDelegate {
    private var browser: WKWebView!
    private var game: LocalGame?
    private var active = false
    private var needsRestart = false
    private var warnedAboutStorage = false
    private let failure = UIStackView()

    override var supportedInterfaceOrientations: UIInterfaceOrientationMask { .portrait }
    override var preferredStatusBarStyle: UIStatusBarStyle { .lightContent }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(red: 1, green: 0.927, blue: 0.757, alpha: 1)
        let handler = GameMessages()
        handler.owner = self
        let config = WKWebViewConfiguration()
        config.websiteDataStore = .default()
        config.userContentController.add(handler, name: "mipu")
        config.preferences.javaScriptCanOpenWindowsAutomatically = false
        let web = WKWebView(frame: .zero, configuration: config)
        browser = web
        web.navigationDelegate = self
        web.allowsBackForwardNavigationGestures = false
        web.allowsLinkPreview = false
        web.isOpaque = false
        web.backgroundColor = .clear
        web.scrollView.backgroundColor = .clear
        web.scrollView.bounces = false
        // 游戏通过 viewport-fit=cover 和 safe-area-inset-* 留出刘海、灵动岛及底部手势区域。
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(web)
        NSLayoutConstraint.activate([
            web.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            web.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            web.topAnchor.constraint(equalTo: view.topAnchor),
            web.bottomAnchor.constraint(equalTo: view.bottomAnchor)
        ])
        configureRetry()
        loadGame()
    }

    private func configureRetry() {
        let info = UILabel()
        info.text = "暂时无法打开米铺\n请检查可用空间后重试"
        info.font = .preferredFont(forTextStyle: .headline)
        info.numberOfLines = 0
        info.textAlignment = .center
        info.textColor = .brown
        let retry = UIButton(configuration: .filled())
        retry.setTitle("重新打开", for: .normal)
        retry.tintColor = .brown
        retry.addTarget(self, action: #selector(loadGame), for: .touchUpInside)
        failure.axis = .vertical
        failure.alignment = .center
        failure.spacing = 20
        failure.addArrangedSubview(info)
        failure.addArrangedSubview(retry)
        failure.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(failure)
        NSLayoutConstraint.activate([
            failure.centerXAnchor.constraint(equalTo: view.centerXAnchor),
            failure.centerYAnchor.constraint(equalTo: view.centerYAnchor),
            failure.widthAnchor.constraint(lessThanOrEqualTo: view.safeAreaLayoutGuide.widthAnchor, constant: -40)
        ])
    }

    @objc private func loadGame() {
        failure.isHidden = true
        browser.isHidden = false
        needsRestart = false
        do {
            guard let bundleURL = Bundle.main.url(forResource: "game", withExtension: "html") else {
                throw CocoaError(.fileNoSuchFile)
            }
            let local = try LocalGame()
            try local.prepare(from: bundleURL)
            game = local
            installBootstrap(local)
            browser.loadFileURL(local.pageURL, allowingReadAccessTo: local.pageURL)
        } catch { showRetry() }
    }

    private func installBootstrap(_ store: LocalGame) {
        let scripts = browser.configuration.userContentController
        scripts.removeAllUserScripts()
        scripts.addUserScript(WKUserScript(source: store.bootstrap, injectionTime: .atDocumentStart,
                                           forMainFrameOnly: true))
    }

    private func showRetry() {
        browser.isHidden = true
        failure.isHidden = false
    }

    func setActive(_ next: Bool) {
        guard isViewLoaded, next != active else { return }
        active = next
        if active && needsRestart { loadGame(); return }
        dispatchActivity()
    }

    private func dispatchActivity() {
        guard game?.contains(browser.url) == true else { return }
        let name = active ? "mipuresume" : "mipupause"
        browser.evaluateJavaScript("window.dispatchEvent(new Event('\(name)'))", completionHandler: nil)
    }

    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        // 只允许游戏本页的打开与刷新，包含导入备份后的 location.reload()。
        let permitted = navigationAction.targetFrame?.isMainFrame == true &&
            game?.contains(navigationAction.request.url) == true
        decisionHandler(permitted ? .allow : .cancel)
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        dispatchActivity()
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!,
                 withError error: Error) {
        if (error as NSError).code != NSURLErrorCancelled { showRetry() }
    }

    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        if (error as NSError).code != NSURLErrorCancelled { showRetry() }
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        if active { loadGame() } else { needsRestart = true }
    }

    fileprivate func receive(_ message: WKScriptMessage) {
        guard message.name == "mipu", message.webView === browser,
              let game, message.frameInfo.isMainFrame, game.contains(message.frameInfo.request.url),
              let body = message.body as? [String: Any], let action = body["action"] as? String,
              let data = body["data"] as? String else { return }
        switch action {
        case "save":
            do {
                if try game.write(data) { installBootstrap(game) }
            } catch {
                if !warnedAboutStorage && active && presentedViewController == nil {
                    warnedAboutStorage = true
                    warn("本机备份写入失败，请在设置里的存档管理中导出一份备份。")
                }
            }
        case "savePicture":
            guard active, presentedViewController == nil, let name = body["name"] as? String,
                  name.hasSuffix(".png"), let file = try? ShareFile(name: name, uri: data),
                  let image = UIImage(data: file.bytes) else { warn("图片无法保存，请重试。"); return }
            UIImageWriteToSavedPhotosAlbum(image, self, #selector(pictureSaved(_:didFinishSavingWithError:contextInfo:)), nil)
        case "share":
            guard active, presentedViewController == nil, let name = body["name"] as? String else { return }
            do {
                let file = try ShareFile(name: name, uri: data)
                try share(file)
            } catch { warn("文件格式、大小或存储空间不符合要求，未能导出。") }
        default: break
        }
    }

    @objc private func pictureSaved(_ image: UIImage, didFinishSavingWithError error: Error?, contextInfo: UnsafeMutableRawPointer?) {
        warn(error == nil ? "合照已保存到相册。" : "保存失败，请检查照片添加权限或使用分享菜单。")
    }

    private func share(_ file: ShareFile) throws {
        let url = try file.stage()
        let sheet = UIActivityViewController(activityItems: [url], applicationActivities: nil)
        if let anchor = sheet.popoverPresentationController {
            anchor.sourceView = view
            anchor.sourceRect = CGRect(x: view.bounds.midX, y: view.bounds.midY, width: 1, height: 1)
        }
        sheet.completionWithItemsHandler = { [weak self] _, _, _, error in
            try? FileManager.default.removeItem(at: url.deletingLastPathComponent())
            if error != nil { self?.warn("未能保存文件，请重试。") }
        }
        present(sheet, animated: true)
    }

    private func warn(_ text: String) {
        guard presentedViewController == nil, view.window != nil else { return }
        let alert = UIAlertController(title: "半两米铺", message: text, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "知道了", style: .default))
        present(alert, animated: true)
    }
}
