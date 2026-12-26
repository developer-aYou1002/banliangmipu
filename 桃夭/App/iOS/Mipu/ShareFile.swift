import Foundation
import ImageIO

/// 仅允许应用自身的立绘、画片和 JSON 备份。每次导出放在单独的临时目录。
struct ShareFile {
    let name: String
    let bytes: Data
    enum Failure: Error { case type, name, content, tooLarge }

    init(name: String, uri: String) throws {
        let allowed = CharacterSet.alphanumerics.union(CharacterSet(charactersIn: "·_- .（）()【】"))
        guard (5...160).contains(name.utf8.count), !name.hasPrefix("."),
              name == name.trimmingCharacters(in: .whitespacesAndNewlines),
              !name.contains(".."), name.unicodeScalars.allSatisfy(allowed.contains),
              let dot = name.lastIndex(of: ".") else { throw Failure.name }
        let ext = name[name.index(after: dot)...].lowercased()
        let limit = ext == "json" ? 256*1024 : 8*1024*1024
        guard uri.utf8.count <= 4 * ((limit + 2) / 3) + 80 else { throw Failure.tooLarge }
        guard let comma = uri.firstIndex(of: ",") else { throw Failure.type }
        let header = uri[..<comma].lowercased()
        switch (ext, header) {
        case ("png", "data:image/png;base64"),
             ("webp", "data:image/webp;base64"),
             ("json", "data:application/json;base64"),
             ("json", "data:application/json;charset=utf-8;base64"):
            break
        default: throw Failure.type
        }
        guard let data = Data(base64Encoded: String(uri[uri.index(after: comma)...])),
              !data.isEmpty else { throw Failure.content }
        guard data.count <= limit else { throw Failure.tooLarge }
        if ext == "json" {
            guard let object = (try? JSONSerialization.jsonObject(with: data)) as? [String: Any],
                  object["game"] as? String == "miban-shop", object["version"] as? Int == 1,
                  object["data"] is [String: Any] else { throw Failure.content }
        } else {
            let magic = ext == "png"
                ? data.starts(with: [137,80,78,71,13,10,26,10])
                : data.starts(with: "RIFF".utf8) && data.dropFirst(8).starts(with: "WEBP".utf8)
            guard magic, let source = CGImageSourceCreateWithData(data as CFData, nil),
                  CGImageSourceGetCount(source) == 1,
                  let properties = CGImageSourceCopyPropertiesAtIndex(source, 0, nil) as? [CFString: Any],
                  let w = properties[kCGImagePropertyPixelWidth] as? Int,
                  let h = properties[kCGImagePropertyPixelHeight] as? Int,
                  (1...4096).contains(w), (1...4096).contains(h) else { throw Failure.content }
        }
        self.name = name
        self.bytes = data
    }

    static var staging: URL {
        FileManager.default.temporaryDirectory.appendingPathComponent("MipuShares", isDirectory: true)
    }

    func stage(in root: URL = ShareFile.staging) throws -> URL {
        let folder = root.appendingPathComponent(UUID().uuidString, isDirectory: true)
        try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
        let url = folder.appendingPathComponent(name)
        try bytes.write(to: url, options: .atomic)
        return url
    }
}
