import AppKit
import AVFoundation
import WebKit

// A native window around the app in Resources/web. Progress is kept in Application Support.
final class AppDelegate: NSObject, NSApplicationDelegate, WKUIDelegate, WKScriptMessageHandler, WKNavigationDelegate, AVSpeechSynthesizerDelegate {
    var window: NSWindow!
    var web: WKWebView!
    // The teacher's voice. Native speech can use the natural voices that web pages are not offered.
    let speech = AVSpeechSynthesizer()
    var speaking: [ObjectIdentifier: Int] = [:]
    lazy var voice: AVSpeechSynthesisVoice? = {
        let all = AVSpeechSynthesisVoice.speechVoices().filter { $0.language.hasPrefix("en") && !$0.voiceTraits.contains(.isNoveltyVoice) && !$0.voiceTraits.contains(.isPersonalVoice) }
        func rank(_ v: AVSpeechSynthesisVoice) -> Int { v.quality.rawValue * 10 + (v.language == "en-US" ? 5 : 0) + (v.identifier.contains("eloquence") ? -8 : 0) + (v.name.hasPrefix("Samantha") ? 1 : 0) }
        return all.max { rank($0) < rank($1) }
    }()
    let store: URL = {
        let dir = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0].appendingPathComponent("Guitar Teacher")
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        return dir.appendingPathComponent("progress.json")
    }()

    func applicationDidFinishLaunching(_ note: Notification) {
        let config = WKWebViewConfiguration()
        config.mediaTypesRequiringUserActionForPlayback = []
        config.userContentController.add(self, name: "save")
        config.userContentController.add(self, name: "speak")
        speech.delegate = self
        if let data = try? Data(contentsOf: store), let text = String(data: data, encoding: .utf8),
           let quoted = try? JSONSerialization.data(withJSONObject: [text]), let literal = String(data: quoted, encoding: .utf8) {
            config.userContentController.addUserScript(WKUserScript(source: "window.__saved = \(literal)[0];", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }
        web = WKWebView(frame: .zero, configuration: config)
        web.underPageBackgroundColor = NSColor(srgbRed: 0.106, green: 0.043, blue: 0.035, alpha: 1)
        #if SELFTEST
        web.setValue(false, forKey: "windowOcclusionDetectionEnabled")
        #endif
        web.uiDelegate = self
        web.navigationDelegate = self
        window = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 1360, height: 900), styleMask: [.titled, .closable, .miniaturizable, .resizable], backing: .buffered, defer: false)
        window.title = "Guitar Teacher"
        window.titleVisibility = .hidden
        window.titlebarAppearsTransparent = true
        window.appearance = NSAppearance(named: .darkAqua)
        window.backgroundColor = NSColor(srgbRed: 0.106, green: 0.043, blue: 0.035, alpha: 1)
        window.minSize = NSSize(width: 940, height: 680)
        window.contentView = web
        window.center()
        window.setFrameAutosaveName("main")
        window.makeKeyAndOrderFront(nil)
        NSApp.mainMenu = menu()
        NSApp.activate()
        let root = Bundle.main.resourceURL!.appendingPathComponent("web")
        web.loadFileURL(root.appendingPathComponent("index.html"), allowingReadAccessTo: root)
    }
    func applicationShouldTerminateAfterLastWindowClosed(_ app: NSApplication) -> Bool { true }

    func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage) {
        if m.name == "speak" {
            speaking = [:]; speech.stopSpeaking(at: .immediate)
            guard let d = m.body as? [String: Any], let text = d["text"] as? String, let id = d["id"] as? Int else { return }
            let u = AVSpeechUtterance(string: text); u.voice = voice; u.rate = AVSpeechUtteranceDefaultSpeechRate * 0.96
            if let v = d["volume"] as? Double { u.volume = Float(v) }
            speaking[ObjectIdentifier(u)] = id; speech.speak(u); return
        }
        if let text = m.body as? String { try? text.data(using: .utf8)?.write(to: store, options: .atomic) }
    }
    nonisolated func speechSynthesizer(_ s: AVSpeechSynthesizer, didFinish u: AVSpeechUtterance) {
        let key = ObjectIdentifier(u)
        Task { @MainActor in if let id = self.speaking.removeValue(forKey: key) { _ = try? await self.web.evaluateJavaScript("window.__spoke && window.__spoke(\(id)); 0") } }
    }
    // Only the bundled page may load here.
    func webView(_ w: WKWebView, decidePolicyFor a: WKNavigationAction, decisionHandler: @escaping @MainActor (WKNavigationActionPolicy) -> Void) {
        let web = Bundle.main.resourceURL!.appendingPathComponent("web/index.html").path
        decisionHandler(a.request.url?.isFileURL == true && a.request.url?.path == web ? .allow : .cancel)
    }
    func webView(_ w: WKWebView, requestMediaCapturePermissionFor o: WKSecurityOrigin, initiatedByFrame f: WKFrameInfo, type: WKMediaCaptureType, decisionHandler: @escaping @MainActor (WKPermissionDecision) -> Void) {
        decisionHandler(type == .microphone ? .grant : .deny)   // macOS still asks the person first
    }
    func webView(_ w: WKWebView, runOpenPanelWith p: WKOpenPanelParameters, initiatedByFrame f: WKFrameInfo, completionHandler: @escaping @MainActor ([URL]?) -> Void) {
        let panel = NSOpenPanel()
        panel.allowedContentTypes = [.audio]
        panel.beginSheetModal(for: window) { completionHandler($0 == .OK ? panel.urls : nil) }
    }

    func menu() -> NSMenu {
        let bar = NSMenu()
        func add(_ title: String, _ items: [(String, Selector?, String)]) {
            let top = NSMenuItem(), m = NSMenu(title: title)
            for (t, s, k) in items { m.addItem(t == "-" ? .separator() : NSMenuItem(title: t, action: s, keyEquivalent: k)) }
            top.submenu = m; bar.addItem(top)
        }
        add("Guitar Teacher", [("About Guitar Teacher", #selector(NSApplication.orderFrontStandardAboutPanel(_:)), ""), ("-", nil, ""), ("Hide Guitar Teacher", #selector(NSApplication.hide(_:)), "h"), ("Quit Guitar Teacher", #selector(NSApplication.terminate(_:)), "q")])
        add("Edit", [("Undo", Selector(("undo:")), "z"), ("Redo", Selector(("redo:")), "Z"), ("-", nil, ""), ("Cut", #selector(NSText.cut(_:)), "x"), ("Copy", #selector(NSText.copy(_:)), "c"), ("Paste", #selector(NSText.paste(_:)), "v"), ("Select All", #selector(NSText.selectAll(_:)), "a")])
        add("Window", [("Minimize", #selector(NSWindow.performMiniaturize(_:)), "m"), ("Close", #selector(NSWindow.performClose(_:)), "w"), ("Enter Full Screen", #selector(NSWindow.toggleFullScreen(_:)), "f")])
        return bar
    }
    #if SELFTEST
    func webView(_ w: WKWebView, didFinish n: WKNavigation!) {
        let js = try! String(contentsOfFile: CommandLine.arguments[1], encoding: .utf8)
        Task { @MainActor in
            do { print((try await w.callAsyncJavaScript(js, arguments: [:], in: nil, contentWorld: .page)) ?? "nil") } catch { print("ERR", error) }
            if CommandLine.arguments.count > 2, let img = try? await w.takeSnapshot(configuration: nil), let t = img.tiffRepresentation, let b = NSBitmapImageRep(data: t) {
                try? b.representation(using: .png, properties: [:])?.write(to: URL(fileURLWithPath: CommandLine.arguments[2]))
            }
            fflush(stdout); exit(0)
        }
    }
    #endif
}

MainActor.assumeIsolated {
    let app = NSApplication.shared, delegate = AppDelegate()
    app.setActivationPolicy(.regular)
    app.delegate = delegate
    withExtendedLifetime(delegate) { app.run() }
}
