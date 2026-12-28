# iPhone app (test version)

The phone version of the website as an iPhone app. It needs a Mac with Xcode 16 or newer and an iPhone with iOS 17.5 or newer.

1. Open `ios/LuxWithKids.xcodeproj` in Xcode.
2. Click **LuxWithKids** at the top of the left column, then **Signing & Capabilities**, and choose your own name under **Team**.
3. Connect the iPhone, choose it at the top of the window, and press the play button.

The app contains a copy of `site/`. When online it shows the listings, page and scripts of the live site, so it stays up to date by itself.
Location, the calendar screen and links to other apps use iOS itself (`App/bridge.js` and `App/WebScreen.swift`).
