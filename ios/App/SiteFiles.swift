import Foundation
import WebKit

/// Serves the website to the web view under lwk://app/.
/// Pages, scripts and listings come from the live site when it answers, so the app always shows today's activities;
/// otherwise from the last copy it downloaded, or the copy inside the app. Map tiles, fonts and libraries always come
/// from the app itself, so the map opens fast and works offline.
final class SiteFiles: NSObject, WKURLSchemeHandler {
    nonisolated static let scheme = "lwk"
    nonisolated static let start = URL(string: "lwk://app/index.html")!
    nonisolated static let live = URL(string: "https://luxembourgwithkids.lu/")!

    /// Tests start the app with "-offline YES" to check that it works without the internet.
    private let offline = UserDefaults.standard.bool(forKey: "offline")
    private let bundled = Bundle.main.resourceURL!.appendingPathComponent("site", isDirectory: true)
    private let saved = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask)[0]
        .appendingPathComponent("live-site", isDirectory: true)
    private let session: URLSession = {
        let c = URLSessionConfiguration.default
        c.timeoutIntervalForRequest = 5
        c.timeoutIntervalForResource = 12
        return URLSession(configuration: c)
    }()
    private var running: [ObjectIdentifier: Task<Void, Never>] = [:]

    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        let id = ObjectIdentifier(task)
        let request = task.request
        running[id] = Task { @MainActor [weak self] in
            guard let self else { return }
            let answer = await self.answer(request)
            // A cancelled task must not be answered: WebKit raises an exception.
            guard !Task.isCancelled, self.running.removeValue(forKey: id) != nil else { return }
            task.didReceive(answer.0)
            task.didReceive(answer.1)
            task.didFinish()
        }
    }

    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {
        running.removeValue(forKey: ObjectIdentifier(task))?.cancel()
    }

    nonisolated private func answer(_ request: URLRequest) async -> (URLResponse, Data) {
        let url = request.url!
        var path = url.path.trimmingCharacters(in: CharacterSet(charactersIn: "/"))
        if path.isEmpty { path = "index.html" }
        guard !path.split(separator: "/").contains("..") else { return reply(url, 404, Data()) }

        let file = bundled.appendingPathComponent(path)
        let own = ["tiles/", "fonts/", "lib/", "icons/"].contains { path.hasPrefix($0) }
        if own, FileManager.default.fileExists(atPath: file.path) {
            return local(url, file, range: request.value(forHTTPHeaderField: "Range"))
        }
        if let data = await download(path) { return reply(url, 200, prepared(path, data)) }
        for copy in [saved.appendingPathComponent(path), file] {
            if let data = try? Data(contentsOf: copy) { return reply(url, 200, prepared(path, data)) }
        }
        return reply(url, 404, Data())
    }

    nonisolated private func download(_ path: String) async -> Data? {
        if offline { return nil }
        guard let (data, response) = try? await session.data(from: Self.live.appendingPathComponent(path)),
              (response as? HTTPURLResponse)?.statusCode == 200, !data.isEmpty,
              // A Wi-Fi login page can answer instead of the site: never keep that as listings or scripts.
              response.url?.host == Self.live.host,
              path.hasSuffix(".html") || response.mimeType != "text/html" else { return nil }
        let copy = saved.appendingPathComponent(path)
        try? FileManager.default.createDirectory(at: copy.deletingLastPathComponent(), withIntermediateDirectories: true)
        try? data.write(to: copy, options: .atomic)
        return data
    }

    /// The visitor counters belong to the website; opens of the app are not counted there.
    nonisolated private func prepared(_ path: String, _ data: Data) -> Data {
        guard path == "index.html", let html = String(data: data, encoding: .utf8) else { return data }
        return Data(html.replacingOccurrences(
            of: #"<script[^>]*(umami|goatcounter)[^>]*></script>"#, with: "", options: .regularExpression).utf8)
    }

    /// The map reads small pieces of the big tile files, so byte ranges are answered as a web server would.
    nonisolated private func local(_ url: URL, _ file: URL, range: String?) -> (URLResponse, Data) {
        guard let range, let handle = try? FileHandle(forReadingFrom: file), let size = try? handle.seekToEnd() else {
            return reply(url, 200, (try? Data(contentsOf: file, options: .mappedIfSafe)) ?? Data())
        }
        defer { try? handle.close() }
        let ends = range.replacingOccurrences(of: "bytes=", with: "")
            .split(separator: "-", omittingEmptySubsequences: false)
        guard ends.count == 2, let from = UInt64(ends[0]), from < size else { return reply(url, 416, Data()) }
        let to = min(UInt64(ends[1]) ?? size - 1, size - 1)
        guard to >= from, (try? handle.seek(toOffset: from)) != nil,
              let data = try? handle.read(upToCount: Int(to - from + 1)) else { return reply(url, 416, Data()) }
        return reply(url, 206, data, ["Content-Range": "bytes \(from)-\(to)/\(size)"])
    }

    nonisolated private func reply(_ url: URL, _ status: Int, _ data: Data, _ more: [String: String] = [:]) -> (URLResponse, Data) {
        let types = ["html": "text/html; charset=utf-8", "js": "text/javascript; charset=utf-8", "css": "text/css; charset=utf-8",
                     "json": "application/json", "geojson": "application/json", "webmanifest": "application/json",
                     "png": "image/png", "jpg": "image/jpeg", "webp": "image/webp", "svg": "image/svg+xml", "woff2": "font/woff2"]
        var head = ["Content-Type": types[url.pathExtension.lowercased()] ?? "application/octet-stream",
                    "Content-Length": String(data.count), "Accept-Ranges": "bytes", "Cache-Control": "no-store"]
        head.merge(more) { $1 }
        return (HTTPURLResponse(url: url, statusCode: status, httpVersion: "HTTP/1.1", headerFields: head)!, data)
    }
}
