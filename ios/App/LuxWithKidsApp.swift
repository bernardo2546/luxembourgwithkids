import SwiftUI

@main
struct LuxWithKidsApp: App {
    @State private var ready = false

    var body: some Scene {
        WindowGroup {
            ZStack {
                Color("LaunchBackground").ignoresSafeArea()
                WebScreen(ready: $ready).ignoresSafeArea()
                if !ready {
                    // Same picture as the launch screen, so there is no white flash while the map starts.
                    ZStack {
                        Color("LaunchBackground")
                        Image("LaunchLogo").accessibilityIdentifier("opening")
                    }
                    .ignoresSafeArea()
                    .transition(.opacity)
                }
            }
            .animation(.easeOut(duration: 0.25), value: ready)
        }
    }
}
