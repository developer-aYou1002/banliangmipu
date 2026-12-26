// 通过系统 Core Image 生成并解码复核访问二维码。用 swift 生成入口.swift 运行。
import Foundation
import CoreImage
import AppKit
let url = "https://banliang-mipu-q2m7.sedatelatch128.chatgpt.site"
let generator = CIFilter(name: "CIQRCodeGenerator")!
generator.setValue(Data(url.utf8), forKey: "inputMessage")
generator.setValue("Q", forKey: "inputCorrectionLevel")
let code=generator.outputImage!
let padding = code.extent.insetBy(dx: -5,dy: -5)
let image=code.composited(over:CIImage(color:CIColor.white).cropped(to:padding)).transformed(by:CGAffineTransform(scaleX:12,y:12))
let context=CIContext()
let detector=CIDetector(ofType:CIDetectorTypeQRCode,context:context,options:[CIDetectorAccuracy:CIDetectorAccuracyHigh])!
let first=detector.features(in:image).first as? CIQRCodeFeature
precondition(first?.messageString==url)
let data=NSBitmapImageRep(cgImage:context.createCGImage(image,from:image.extent)!)
let here=URL(fileURLWithPath:#filePath).deletingLastPathComponent()
try data.representation(using:.png,properties:[:])!.write(to:here.appendingPathComponent("手机扫码.png"))
print("QR check passed")
