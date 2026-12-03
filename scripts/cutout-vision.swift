// Hapus latar foto di perangkat (macOS 14+, Apple Vision — tanpa layanan luar).
//   swift scripts/cutout-vision.swift <masukan.(webp|jpg|png)> <keluaran.png>
// Dipakai pnpm placeholders:cutout untuk foto stiker Pita Krayon.
import AppKit
import CoreImage
import Foundation
import Vision

let args = CommandLine.arguments
guard args.count == 3 else {
  FileHandle.standardError.write("Pakai: swift cutout-vision.swift <masukan> <keluaran.png>\n".data(using: .utf8)!)
  exit(2)
}
let inURL = URL(fileURLWithPath: args[1])
let outURL = URL(fileURLWithPath: args[2])

guard let src = CGImageSourceCreateWithURL(inURL as CFURL, nil),
  let cg = CGImageSourceCreateImageAtIndex(src, 0, nil)
else {
  FileHandle.standardError.write("Gambar tidak bisa dibaca\n".data(using: .utf8)!)
  exit(1)
}

let request = VNGenerateForegroundInstanceMaskRequest()
let handler = VNImageRequestHandler(cgImage: cg, options: [:])
do {
  try handler.perform([request])
  guard let result = request.results?.first else {
    FileHandle.standardError.write("Tidak ada objek terdeteksi\n".data(using: .utf8)!)
    exit(1)
  }
  let masked = try result.generateMaskedImage(
    ofInstances: result.allInstances, from: handler, croppedToInstancesExtent: true)
  let ci = CIImage(cvPixelBuffer: masked)
  let ctx = CIContext()
  guard let out = ctx.createCGImage(ci, from: ci.extent) else { exit(1) }
  let rep = NSBitmapImageRep(cgImage: out)
  guard let png = rep.representation(using: .png, properties: [:]) else { exit(1) }
  try png.write(to: outURL)
  print("✓ \(outURL.path) \(out.width)x\(out.height)")
} catch {
  FileHandle.standardError.write("Gagal: \(error)\n".data(using: .utf8)!)
  exit(1)
}
