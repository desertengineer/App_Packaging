import SwiftUI

struct RootView: View {
    enum Tab: Hashable { case home, notifications, social, play }

    @State private var tab: Tab = .home
    @State private var launching = false
    @State private var launchOpacity: Double = 1
    @Environment(\.openURL) private var openURL

    /// Matches the React Native build: the launch screen holds for this long
    /// before the fade starts, so the animation is never a two-frame flicker.
    private let launchDwell: Double = 1.05
    private let launchFade: Double = 0.36

    var body: some View {
        ZStack {
            Brand.background.ignoresSafeArea()

            VStack(spacing: 0) {
                Group {
                    switch tab {
                    case .home:
                        HomeView(onOpen: openGame)
                    case .notifications:
                        AlertsView()
                    case .social:
                        SocialView()
                    case .play:
                        PlayView(onOpen: openGame)
                    }
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity)
            }

            if launching {
                LaunchScreen()
                    .opacity(launchOpacity)
                    .transition(.opacity)
                    .zIndex(1)
            }
        }
        .safeAreaInset(edge: .bottom, spacing: 0) {
            AppTabBar(selection: $tab)
                .opacity(launching ? 0 : 1)
        }
        .preferredColorScheme(.light)
        .onDisappear { endLaunch() }
    }

    /// Shows the branded launch screen, then hands the destination to the
    /// default browser. The app hosts no web view, so the session, cookies and
    /// address bar belong to the user.
    private func openGame() {
        guard !launching else { return }
        launchOpacity = 1
        launching = true

        DispatchQueue.main.asyncAfter(deadline: .now() + launchDwell) {
            openURL(Brand.gameURL)
            withAnimation(.easeIn(duration: launchFade)) {
                launchOpacity = 0
            }
            DispatchQueue.main.asyncAfter(deadline: .now() + launchFade) {
                endLaunch()
            }
        }
    }

    private func endLaunch() {
        launching = false
        launchOpacity = 1
    }
}

#Preview {
    RootView()
}
