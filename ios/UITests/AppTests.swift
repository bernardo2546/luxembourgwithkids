import XCTest

final class AppTests: XCTestCase {
    private let app = XCUIApplication()
    private var opened = false

    override func setUp() { continueAfterFailure = false }

    private func shot(_ name: String) {
        let folder = ProcessInfo.processInfo.environment["SHOTS"] ?? NSTemporaryDirectory()
        try? XCUIScreen.main.screenshot().pngRepresentation.write(to: URL(fileURLWithPath: folder + "/" + name + ".png"))
    }

    private func start(_ arguments: [String] = []) {
        app.launchArguments = arguments
        app.launch()
        let count = app.webViews.staticTexts.containing(NSPredicate(format: "label CONTAINS 'activities found'")).firstMatch
        XCTAssertTrue(count.waitForExistence(timeout: 60), app.debugDescription)
        let began = Date()
        XCTAssertTrue(app.images["opening"].waitForNonExistence(timeout: 40), app.debugDescription)
        print("Opening picture gone \(Int(Date().timeIntervalSince(began))) s after the list was ready")
        if !opened { opened = true; sleep(1); shot("0-first-sight-" + name.filter { $0.isNumber }) }
        sleep(6)  // the map and the reach area are drawn after the list
    }

    func test1HomeCardAndCalendar() {
        start()
        shot("1-home")
        sleep(10)
        shot("1-home-later")
        let from = app.webViews.staticTexts.containing(NSPredicate(format: "label CONTAINS 'activities found'")).firstMatch
            .coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5))
        from.press(forDuration: 0.05, thenDragTo: app.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.3)))
        sleep(2)
        shot("2-list")
        app.coordinate(withNormalizedOffset: CGVector(dx: 0.62, dy: 0.55)).tap()
        let calendar = app.webViews.buttons.matching(NSPredicate(format: "label CONTAINS[c] 'calendar'")).firstMatch
        XCTAssertTrue(calendar.waitForExistence(timeout: 10), app.debugDescription)
        sleep(2)
        shot("3-card")
        let maps = app.webViews.buttons["Maps"].firstMatch
        XCTAssertTrue(maps.waitForExistence(timeout: 5), app.debugDescription)
        maps.tap()
        sleep(1)
        shot("3-maps")
        maps.tap()
        sleep(1)
        calendar.tap()
        let iphone = app.webViews.links.matching(NSPredicate(format: "label CONTAINS 'iPhone'")).firstMatch
        XCTAssertTrue(iphone.waitForExistence(timeout: 5), app.debugDescription)
        iphone.tap()
        // The first time, a simulator can take a while to fill this screen.
        let began = Date()
        let shown = app.staticTexts["New Event"].waitForExistence(timeout: 60)
        print("New Event shown: \(shown), after \(Int(Date().timeIntervalSince(began))) s")
        sleep(2)
        shot("4-calendar")
        XCTAssertTrue(shown, app.debugDescription)
    }

    func test2Location() {
        start()
        let locate = app.webViews.buttons.matching(NSPredicate(format: "label CONTAINS[c] 'location' OR label CONTAINS[c] 'near me' OR label CONTAINS[c] 'where I am'")).firstMatch
        XCTAssertTrue(locate.waitForExistence(timeout: 5), app.debugDescription)
        locate.tap()
        let allow = XCUIApplication(bundleIdentifier: "com.apple.springboard").buttons["Allow While Using App"]
        if allow.waitForExistence(timeout: 5) { shot("5-permission"); allow.tap() }
        sleep(8)
        shot("6-located")
    }

    func test4OpensEveryTime() {
        for n in 1...5 {
            start()
            shot("8-open-\(n)")
            app.terminate()
        }
    }

    func test3Offline() {
        start(["-offline", "YES"])
        shot("7-offline")
    }
}
