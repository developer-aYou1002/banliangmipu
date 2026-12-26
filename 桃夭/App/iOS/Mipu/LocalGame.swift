import Foundation

/// 游戏的网页缓存可重建。进度另存在 Application Support，不依赖版本安装目录。
final class LocalGame {
    let pageURL: URL
    private let saveURL: URL
    private(set) var snapshot: Data?
    private static let maxSave = 256 * 1024

    convenience init(fileManager fm: FileManager = .default) throws {
        let root = try fm.url(for: .applicationSupportDirectory, in: .userDomainMask,
                              appropriateFor: nil, create: true)
        let cache = try fm.url(for: .cachesDirectory, in: .userDomainMask,
                               appropriateFor: nil, create: true)
            .appendingPathComponent("Mipu", isDirectory: true)
        try self.init(root: root, cache: cache)
    }

    init(root: URL, cache: URL) throws {
        let fm = FileManager.default
        try fm.createDirectory(at: cache, withIntermediateDirectories: true)
        pageURL = cache.appendingPathComponent("game.html")
        saveURL = root.appendingPathComponent("shop-v1.json")
        if fm.fileExists(atPath: saveURL.path) {
            let old = try Data(contentsOf: saveURL)
            if Self.valid(old) { snapshot = old }
        }
    }

    func prepare(from bundledFile: URL) throws {
        var html = try String(contentsOf: bundledFile, encoding: .utf8)
        guard let head = html.range(of: "<head>", options: .caseInsensitive) else {
            throw CocoaError(.fileReadCorruptFile)
        }
        // 即使换了游戏版本，仍只允许内嵌脚本和本地数据资源。
        let policy = #"<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data: blob:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; media-src data: blob:; font-src data:; connect-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'; object-src 'none'">"#
        html.insert(contentsOf: policy, at: head.upperBound)
        try html.write(to: pageURL, atomically: true, encoding: .utf8)
    }

    func contains(_ url: URL?) -> Bool {
        guard let url, url.isFileURL, url.query == nil, url.fragment == nil else { return false }
        return url.resolvingSymlinksInPath().path == pageURL.resolvingSymlinksInPath().path
    }

    private static func valid(_ bytes: Data) -> Bool {
        guard bytes.count <= maxSave,
              let obj = (try? JSONSerialization.jsonObject(with: bytes)) as? [String: Any] else { return false }
        return obj["coins"] is NSNumber && obj["orders"] is NSNumber && obj["owned"] is [NSNumber]
    }

    @discardableResult
    func write(_ json: String) throws -> Bool {
        let data = Data(json.utf8)
        if data == snapshot { return false }
        guard Self.valid(data) else { throw CocoaError(.fileWriteInapplicableStringEncoding) }
        try data.write(to: saveURL, options: .atomic)
        snapshot = data
        return true
    }

    // 在页面脚本之前恢复存档，若 WebKit 的文件来源禁用本地存储则保留内存副本。
    var bootstrap: String {
        let seed = snapshot?.base64EncodedString() ?? ""
        return #"""
        (() => {
          'use strict';
          const key = 'miban-shop.v1';
          const seed = '\#(seed)';
          const prior = seed ? new TextDecoder().decode(Uint8Array.from(atob(seed), x => x.charCodeAt(0))) : null;
          const mirror = value => window.webkit.messageHandlers.mipu.postMessage({action:'save', data:value});
          let disk;
          try {
            disk = window.localStorage;
            if (prior && disk.getItem(key) === null) disk.setItem(key, prior);
            const set = Storage.prototype.setItem;
            Storage.prototype.setItem = function(k, v) {
              const result = set.call(this, k, v);
              if (this === disk && k === key) mirror(String(v));
              return result;
            };
          } catch {
            const temp = new Map();
            if (prior) temp.set(key, prior);
            Object.defineProperty(window, 'localStorage', { configurable:true, value:{
              getItem(k) {return temp.get(String(k)) ?? null;},
              setItem(k, v) {
                if (k === key) mirror(String(v));
                temp.set(String(k), String(v));
              },
              removeItem(k) {temp.delete(String(k));},
              clear() {temp.clear();},
              key(i) {return Array.from(temp.keys())[i] ?? null;},
              get length() {return temp.size;}
            }});
          }
        })();
        """#
    }
}
