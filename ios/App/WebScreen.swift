import CoreLocation
import EventKit
import EventKitUI
import SafariServices
import SwiftUI
import WebKit

struct WebScreen: UIViewControllerRepresentable {
    @Binding var ready: Bool

    func makeUIViewController(context: Context) -> WebController { WebController { ready = true } }
    func updateUIViewController(_ controller: WebController, context: Context) {}
}

final class WebController: UIViewController {
    private let onReady: () -> Void
    private let files = SiteFiles()
    private let location = CLLocationManager()
    private var asking: [Int] = []
    private var web: WKWebView!

    init(onReady: @escaping () -> Void) {
        self.onReady = onReady
        super.init(nibName: nil, bundle: nil)
    }

    required init?(coder: NSCoder) { fatalError("not used") }

    override func loadView() {
        let config = WKWebViewConfiguration()
        config.setURLSchemeHandler(files, forURLScheme: SiteFiles.scheme)
        config.allowsInlineMediaPlayback = true
        if let url = Bundle.main.url(forResource: "bridge", withExtension: "js"), let js = try? String(contentsOf: url, encoding: .utf8) {
            config.userContentController.addUserScript(WKUserScript(source: js, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }
        config.userContentController.add(Messages(self), name: "lwk")

        web = WKWebView(frame: .zero, configuration: config)
        web.navigationDelegate = self
        web.uiDelegate = self
        web.isOpaque = false
        web.backgroundColor = UIColor(named: "LaunchBackground")
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.scrollView.bounces = false
        web.allowsLinkPreview = false
        #if DEBUG
        web.isInspectable = true
        #endif

        // As in Safari: the page starts below the clock and battery, on a strip in the site's own colour, and runs down to the
        // bottom edge. The sides only matter on the folding iPhone, which has its clock and camera there.
        view = UIView()
        view.backgroundColor = UIColor(named: "LaunchBackground")
        view.addSubview(web)
        web.translatesAutoresizingMaskIntoConstraints = false
        NSLayoutConstraint.activate([
            web.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor),
            web.leadingAnchor.constraint(equalTo: view.safeAreaLayoutGuide.leadingAnchor),
            web.trailingAnchor.constraint(equalTo: view.safeAreaLayoutGuide.trailingAnchor),
            web.bottomAnchor.constraint(equalTo: view.bottomAnchor)
        ])
    }

    override func viewDidLoad() {
        super.viewDidLoad()
        location.delegate = self
        location.desiredAccuracy = kCLLocationAccuracyHundredMeters
    }

    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        // Only now is the screen its final size; the page places its list by that size once, when it starts.
        guard web.url == nil else { return }
        web.load(URLRequest(url: SiteFiles.start))
        // The page says when its first activities are on screen; never keep the opening picture longer than this.
        DispatchQueue.main.asyncAfter(deadline: .now() + 20) { [weak self] in self?.onReady() }
    }

    override var preferredStatusBarStyle: UIStatusBarStyle { .darkContent }

    fileprivate func received(_ body: Any) {
        guard let message = body as? [String: Any], let what = message["what"] as? String else { return }
        switch what {
        case "locate": if let id = message["data"] as? Int { locate(id) }
        case "calendar": if let text = message["data"] as? String { addToCalendar(text) }
        case "ready": showWhenDrawn()
        case "tap": UIImpactFeedbackGenerator(style: .light).impactOccurred()
        default: break
        }
    }

    /// The page can be complete before anything of it is on screen, above all on the first start, while the map prepares
    /// its drawing. A snapshot only comes back once the page is really drawn.
    private func showWhenDrawn() {
        let small = WKSnapshotConfiguration()
        small.snapshotWidth = 40
        web.takeSnapshot(with: small) { [weak self] _, _ in self?.onReady() }
    }

    private func open(_ url: URL) {
        // Maps, calendar and mail links go to their own app when it is installed; other sites open on top, with a Done button.
        let host = url.host ?? ""
        if ["http", "https"].contains(url.scheme ?? ""), !["google.com", "waze.com", "maps.apple.com"].contains(where: { host == $0 || host.hasSuffix("." + $0) }) {
            let page = SFSafariViewController(url: url)
            page.preferredControlTintColor = UIColor(red: 0.12, green: 0.42, blue: 0.24, alpha: 1)
            present(page, animated: true)
        } else {
            UIApplication.shared.open(url)
        }
    }
}

/// The web view keeps its message handler forever, so it gets this small stand-in instead of the screen itself.
private final class Messages: NSObject, WKScriptMessageHandler {
    weak var screen: WebController?
    init(_ screen: WebController) { self.screen = screen }
    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        screen?.received(message.body)
    }
}

extension WebController: WKNavigationDelegate, WKUIDelegate {
    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) { onReady() }
    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) { onReady() }
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { webView.load(URLRequest(url: SiteFiles.start)) }

    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = action.request.url, action.targetFrame?.isMainFrame ?? false else { return decisionHandler(.allow) }
        if url.scheme == SiteFiles.scheme, ["", "/", "/index.html"].contains(url.path) { return decisionHandler(.allow) }
        if url.scheme == "about" { return decisionHandler(.allow) }
        decisionHandler(.cancel)
        openOutside(url)
    }

    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration, for action: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let url = action.request.url { openOutside(url) }
        return nil
    }

    /// Other pages of the site, such as the privacy page, open from the live site.
    private func openOutside(_ url: URL) {
        if url.scheme == SiteFiles.scheme { open(SiteFiles.live.appendingPathComponent(url.path)) } else { open(url) }
    }
}

extension WebController: CLLocationManagerDelegate {
    private func locate(_ id: Int) {
        asking.append(id)
        ask()
    }

    private func ask() {
        guard !asking.isEmpty else { return }
        switch location.authorizationStatus {
        case .notDetermined: location.requestWhenInUseAuthorization()
        case .denied, .restricted:
            answer(nil)
            let alert = UIAlertController(title: "Location is off", message: "Allow location for this app in Settings to see activities near you.", preferredStyle: .alert)
            alert.addAction(UIAlertAction(title: "Not now", style: .cancel))
            alert.addAction(UIAlertAction(title: "Open Settings", style: .default) { _ in
                UIApplication.shared.open(URL(string: UIApplication.openSettingsURLString)!)
            })
            present(alert, animated: true)
        default: location.requestLocation()
        }
    }

    private func answer(_ place: CLLocation?) {
        for id in asking {
            let values = place.map { "\($0.coordinate.latitude),\($0.coordinate.longitude),\($0.horizontalAccuracy)" } ?? "null,null,null"
            web.evaluateJavaScript("window.lwkLocated(\(id),\(values))")
        }
        asking = []
    }

    func locationManagerDidChangeAuthorization(_ manager: CLLocationManager) {
        if manager.authorizationStatus != .notDetermined { ask() }
    }
    func locationManager(_ manager: CLLocationManager, didUpdateLocations locations: [CLLocation]) { answer(locations.last) }
    func locationManager(_ manager: CLLocationManager, didFailWithError error: Error) { answer(nil) }
}

extension WebController: EKEventEditViewDelegate {
    /// The site makes a calendar file for the chosen day and time. Here it fills the iPhone's own "New Event" screen.
    private func addToCalendar(_ text: String) {
        var fields: [String: String] = [:]
        for line in text.components(separatedBy: "\r\n") {
            guard let colon = line.firstIndex(of: ":") else { continue }
            let name = String(line[..<colon])
            if fields[name] == nil { fields[name] = plain(String(line[line.index(after: colon)...])) }
        }
        let format = DateFormatter()
        format.locale = Locale(identifier: "en_US_POSIX")
        format.timeZone = TimeZone(identifier: "UTC")
        format.dateFormat = "yyyyMMdd'T'HHmmss'Z'"
        guard let start = format.date(from: fields["DTSTART"] ?? ""), let end = format.date(from: fields["DTEND"] ?? "") else { return }

        let store = EKEventStore()
        let event = EKEvent(eventStore: store)
        event.title = fields["SUMMARY"]
        event.location = fields["LOCATION"]
        event.notes = fields["DESCRIPTION"]
        event.startDate = start
        event.endDate = end
        event.addAlarm(EKAlarm(relativeOffset: -3600))

        let editor = EKEventEditViewController()
        editor.eventStore = store
        editor.event = event
        editor.editViewDelegate = self
        present(editor, animated: true)
    }

    private func plain(_ text: String) -> String {
        var out = "", escaped = false
        for c in text {
            if escaped { out.append(c == "n" ? "\n" : c); escaped = false }
            else if c == "\\" { escaped = true }
            else { out.append(c) }
        }
        return out
    }

    func eventEditViewController(_ controller: EKEventEditViewController, didCompleteWith action: EKEventEditViewAction) {
        controller.dismiss(animated: true)
    }
}
