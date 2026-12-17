import AppKit
// Draws the app icon: a slice of fretboard with the root, third and fifth lit.
let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: 1024, pixelsHigh: 1024, bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: rep)
func c(_ h: Int) -> NSColor { NSColor(srgbRed: CGFloat(h >> 16) / 255, green: CGFloat(h >> 8 & 255) / 255, blue: CGFloat(h & 255) / 255, alpha: 1) }
func r(_ x: CGFloat, _ y: CGFloat, _ w: CGFloat, _ h: CGFloat, _ k: Int) { c(k).setFill(); NSRect(x: x, y: y, width: w, height: h).fill() }
NSBezierPath(roundedRect: NSRect(x: 100, y: 100, width: 824, height: 824), xRadius: 186, yRadius: 186).addClip()
r(100, 100, 824, 824, 0xa5d2c0); r(100, 222, 824, 580, 0x40241d)
for x in [330, 610, 874] as [CGFloat] { r(x, 222, 12, 580, 0xc3bfb2) }
for i in 0..<4 { r(100, 290 + CGFloat(i) * 148, 824, 14 - CGFloat(i) * 2, i < 2 ? 0xc9a86a : 0xdcdcd6) }
for (x, y, k) in [(215, 297, 0xcf3327), (475, 445, 0xf0b02e), (747, 593, 0x2b6cab)] as [(CGFloat, CGFloat, Int)] { c(k).setFill(); NSBezierPath(ovalIn: NSRect(x: x - 68, y: y - 68, width: 136, height: 136)).fill() }
try! rep.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: CommandLine.arguments[1]))
