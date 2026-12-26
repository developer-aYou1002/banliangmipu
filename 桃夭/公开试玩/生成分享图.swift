// macOS · 在本目录运行 swift 生成分享图.swift [试玩网址]。两张 PNG 写出前均从成品数据回读解码。
import Foundation
import AppKit
import CoreImage
import CoreText
import ImageIO
import UniformTypeIdentifiers

let here = URL(fileURLWithPath: #filePath).deletingLastPathComponent()
let assets = here.deletingLastPathComponent().appendingPathComponent("美术")
let address = CommandLine.arguments.dropFirst().first ?? "https://developer-ayou1002.github.io/banliangmipu/"
guard let link = URLComponents(string: address), ["https","http"].contains(link.scheme),
      link.host?.isEmpty == false, link.user == nil, link.password == nil,
      address.utf8.count < 340 else { fatalError("请输入完整的试玩网址") }
let rgb = CGColorSpace(name: CGColorSpace.sRGB)!
let ci = CIContext()
let detector = CIDetector(ofType: CIDetectorTypeQRCode, context: ci,
                          options: [CIDetectorAccuracy: CIDetectorAccuracyHigh])!

func bitmap(_ width: Int, _ height: Int) -> CGContext {
    let ctx = CGContext(data: nil, width: width, height: height, bitsPerComponent: 8,
                        bytesPerRow: width * 4, space: rgb, bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)!
    ctx.interpolationQuality = .high
    return ctx
}

func verified(_ image: CGImage, _ name: String) -> Data {
    let bytes = NSMutableData()
    let sink = CGImageDestinationCreateWithData(bytes, UTType.png.identifier as CFString, 1, nil)!
    CGImageDestinationAddImage(sink, image, nil)
    precondition(CGImageDestinationFinalize(sink))
    let encoded = bytes as Data
    let decoded = CIImage(data: encoded)!
    let codes = detector.features(in: decoded).compactMap { ($0 as? CIQRCodeFeature)?.messageString }
    precondition(codes == [address], name + " 二维码解码校验失败")
    print("已解码复核 \(name) · \(image.width) × \(image.height)")
    return encoded
}

// 先逐行定位码元实际边界，移除系统滤镜可能自带的白边，再为四周各留 4 个码元。
let generator = CIFilter(name: "CIQRCodeGenerator")!
generator.setValue(Data(address.utf8), forKey: "inputMessage")
generator.setValue("Q", forKey: "inputCorrectionLevel")
let raw = generator.outputImage!
let code = ci.createCGImage(raw, from: raw.extent)!
let count = code.width
let mask = bitmap(count, count)
mask.draw(code, in: CGRect(x: 0, y: 0, width: count, height: count))
let pixels = mask.data!.assumingMemoryBound(to: UInt8.self)
let margin = (0..<(count * count)).first { pixels[4 * $0] < 128 }! % count
let modules = count - 2 * margin
let span = modules + 8
func qr(_ pixelSize: Int) -> CGImage {
    let size = span * pixelSize
    let ctx = bitmap(size, size)
    ctx.setShouldAntialias(false)
    ctx.setFillColor(CGColor(gray: 1, alpha: 1))
    ctx.fill(CGRect(x: 0, y: 0, width: size, height: size))
    ctx.setFillColor(CGColor(gray: 0, alpha: 1))
    for y in 0..<modules {
        for x in 0..<modules where pixels[4 * ((y + margin) * count + x + margin)] < 128 {
            ctx.fill(CGRect(x: (x + 4) * pixelSize, y: (modules - 1 - y + 4) * pixelSize,
                            width: pixelSize, height: pixelSize))
        }
    }
    return ctx.makeImage()!
}
let standalone = verified(qr(max(8, 1440 / span)), "试玩二维码.png")

// 画面以左上方为排版原点，全部尺寸均为实际像素。
let w: CGFloat = 1080, h: CGFloat = 1740
let art = bitmap(Int(w), Int(h))
func color(_ hex: UInt, _ alpha: CGFloat = 1) -> CGColor {
    CGColor(red: CGFloat(hex >> 16) / 255, green: CGFloat((hex >> 8) & 255) / 255,
            blue: CGFloat(hex & 255) / 255, alpha: alpha)
}
func box(_ x: CGFloat, _ y: CGFloat, _ width: CGFloat, _ height: CGFloat) -> CGRect {
    CGRect(x: x, y: h - y - height, width: width, height: height)
}
func draw(_ name: String, _ x: CGFloat, _ y: CGFloat, _ width: CGFloat, shade: CGFloat = 0) {
    let path = assets.appendingPathComponent(name + ".png")
    let src = CGImageSourceCreateWithURL(path as CFURL, nil)!
    let img = CGImageSourceCreateImageAtIndex(src, 0, nil)!
    let height = width * CGFloat(img.height) / CGFloat(img.width)
    art.saveGState()
    if shade > 0 {
        art.setShadow(offset: CGSize(width: 0, height: -shade * 0.75), blur: shade,
                      color: color(0x69341f, 0.34))
    }
    art.draw(img, in: box(x,y,width,height))
    art.restoreGState()
}
func panel(_ rect: CGRect, _ radius: CGFloat, _ fill: UInt, _ edge: UInt, _ line: CGFloat) {
    let path = CGPath(roundedRect: rect, cornerWidth: radius, cornerHeight: radius, transform: nil)
    art.setLineWidth(line)
    art.setFillColor(color(fill))
    art.setStrokeColor(color(edge))
    art.addPath(path)
    art.drawPath(using: .fillStroke)
}
func letters(_ text: String, _ name: String, _ size: CGFloat, _ gap: CGFloat = 0) -> CGPath {
    let font = CTFontCreateWithName(name as CFString, size, nil)
    let chars = Array(text.utf16)
    var glyphs = [CGGlyph](repeating: 0, count: chars.count)
    if !CTFontGetGlyphsForCharacters(font, chars, &glyphs, chars.count) {
        precondition(name != "PingFangSC-Semibold", "需要支持中文的字体")
        return letters(text, "PingFangSC-Semibold", size, gap)
    }
    let shapes = CGMutablePath()
    for (n,glyph) in glyphs.enumerated() {
        let move = CGAffineTransform(translationX: CGFloat(n) * (size + gap), y: 0)
        if let path = CTFontCreatePathForGlyph(font, glyph, nil) {
            shapes.addPath(path, transform: move)
        }
    }
    return shapes
}
func label(_ path: CGPath, _ x: CGFloat, _ y: CGFloat, _ fill: UInt, _ line: CGFloat = 0, _ stroke: UInt = 0) {
    let bounds = path.boundingBoxOfPath
    art.saveGState()
    art.translateBy(x: x - bounds.midX, y: h - y - bounds.midY)
    art.setFillColor(color(fill))
    art.addPath(path)
    if line > 0 {
        art.setLineJoin(.round)
        art.setLineWidth(line)
        art.setStrokeColor(color(stroke))
        art.drawPath(using: .fillStroke)
    } else {
        art.fillPath()
    }
    art.restoreGState()
}
func flower(_ x: CGFloat, _ y: CGFloat, _ size: CGFloat) {
    art.saveGState()
    art.translateBy(x:x,y:h-y)
    art.scaleBy(x:size,y:size)
    for _ in 0..<5 {
        art.setFillColor(color(0xf58872))
        art.fillEllipse(in: CGRect(x:-0.245,y:0,width:0.49,height:0.64))
        art.rotate(by: .pi * 2 / 5)
    }
    art.setFillColor(color(0xffda69))
    art.fillEllipse(in: CGRect(x:-0.166,y:-0.166,width:0.332,height:0.332))
    art.restoreGState()
}

// 春日米铺的木桌上，桃夭给来客留了一笼桃花糕。
draw("春日米铺", -177, 0, 1434)
draw("桃花灯", -52, -44, 212, shade: 6)
func petal(_ x: CGFloat,_ y: CGFloat,_ angle:CGFloat,_ size:CGFloat) {
    art.saveGState()
    art.translateBy(x:x,y:h-y)
    art.rotate(by:angle)
    art.scaleBy(x:size,y:size)
    let path = CGMutablePath()
    path.move(to:CGPoint(x:-1,y:0))
    path.addCurve(to:CGPoint(x:0.9,y:0),control1:CGPoint(x:0,y:-0.75),control2:CGPoint(x:1.3,y:-0.45))
    path.addCurve(to:CGPoint(x:-1,y:0),control1:CGPoint(x:1.15,y:0.73),control2:CGPoint(x:-0.4,y:0.44))
    art.addPath(path)
    art.clip()
    let shades = CGGradient(colorsSpace:rgb,colors:[color(0xffa1ac),color(0xffedde)] as CFArray,locations:nil)!
    art.drawLinearGradient(shades,start:CGPoint(x:-0.9,y:0),end:CGPoint(x:0.9,y:0.2),options:[.drawsBeforeStartLocation,.drawsAfterEndLocation])
    art.restoreGState()
}
petal(92,870,0.31,26)
petal(143,882,-0.58,16)
petal(947,874,-0.12,23)
petal(980,862,0.44,14)
petal(893,342,-0.81,21)
petal(718,276,0.42,14)
petal(126,378,0.63,19)
petal(968,610,0.48,19)
petal(130,636,-0.42,24)
draw("suit0", 118, 228, 662, shade: 15)
draw("cake", 614, 584, 298, shade: 10)
art.saveGState()
art.setLineWidth(6.5)
art.setLineCap(.round)
art.setStrokeColor(color(0xffffef,0.79))
art.setShadow(offset: .zero,blur: 15,color:color(0xfbffff,0.9))
for (n,x) in [701,760,819].enumerated() {
    let dy: CGFloat = [27,0,18][n]
    let wave: CGFloat = [48,63,38][n]
    let path = CGMutablePath()
    path.move(to: CGPoint(x:CGFloat(x),y:h-554-dy))
    path.addCurve(to: CGPoint(x:CGFloat(x)+4,y:h-[475,450,469][n]-dy),
        control1:CGPoint(x:CGFloat(x)+wave,y:h-510-dy),
        control2:CGPoint(x:CGFloat(x)-wave,y:h-520-dy))
    art.addPath(path)
    art.strokePath()
}
art.restoreGState()
let title = letters("半两米铺","STKaitiSC-Black",171,18)
art.saveGState()
art.setShadow(offset: CGSize(width: 0, height: -11), blur: 13, color: color(0x723415,0.38))
label(title,540,152,0x793919,23,0x793919)
art.restoreGState()
label(title,540,143,0x8c381c,22,0x813b1e)
label(title,540,143,0xffcf62,9,0xffcf62)
label(title,540,140,0xfff7d6,3,0xfff7d6)

// 下半部是浅色花窗纸笺。码区只在整数像素处落笔，不叠加纹样或文字。
draw("花窗",-95,913,1270)
panel(box(-8,906,w+16,22),0,0x226b5b,0x794221,4)
panel(box(-8,911,w+16,4),0,0xa3d6b1,0xa3d6b1,1)
art.saveGState()
art.setShadow(offset: CGSize(width: 0,height: -8), blur: 9, color:color(0x723415,0.28))
panel(box(190,861,700,112),56,0x237762,0x743616,6)
art.restoreGState()
panel(box(199,870,682,94),47,0x237762,0xffdf8b,4)
label(letters("给你留了一笼桃花糕","STKaitiSC-Black",56,3),540,916,0xfff8d9)
flower(242,916,25)
flower(838,916,25)

let small = qr(max(1, 550 / span))
let side = CGFloat(small.width), cy: CGFloat = 1299
let bounds = box(floor((w-side)/2),floor(cy-side/2),side,side)
art.saveGState()
art.setShadow(offset: CGSize(width:0,height:-9),blur:20,color:color(0x6c4815,0.18))
panel(bounds.insetBy(dx:-10,dy:-10),25,0xffffff,0xc4864a,5)
art.restoreGState()
art.interpolationQuality = .none
art.draw(small,in:bounds)
art.interpolationQuality = .high

for (image,caption,x,y) in [("basket","消消乐",141,1142),("steam","合米糕",939,1142),
                            ("carp","钓鱼",141,1413),("dress","换装",939,1413)] {
    draw(image,CGFloat(x)-80,CGFloat(y)-80,160,shade:5)
    label(letters(caption,"STYuanti-SC-Bold",44,2),CGFloat(x),CGFloat(y)+109,0x73371f,6,0xfff6db)
    label(letters(caption,"STYuanti-SC-Bold",44,2),CGFloat(x),CGFloat(y)+109,0x73371f)
}
label(letters("长按识别二维码试玩","STYuanti-SC-Bold",57,3),540,1660,0x174e42,1.3,0x174e42)
flower(229,1660,24)
flower(851,1660,24)
let invitation = verified(art.makeImage()!, "试玩邀请卡.png")
try standalone.write(to: here.appendingPathComponent("试玩二维码.png"), options:.atomic)
try invitation.write(to: here.appendingPathComponent("试玩邀请卡.png"), options:.atomic)
