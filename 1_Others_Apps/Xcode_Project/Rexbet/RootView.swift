import SwiftUI

struct RootView: View {
    enum Tab: Hashable { case home, notifications, social, play }

    @State private var tab: Tab = .home
    @Environment(\.openURL) private var openURL

    var body: some View {
        ZStack {
            Brand.background.ignoresSafeArea()

            VStack(spacing: 0) {
                if let header = Brand.header {
                    headerBar(header)
                }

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
        }
        .safeAreaInset(edge: .bottom, spacing: 0) {
            AppTabBar(selection: $tab)
        }
        .preferredColorScheme(.light)
    }

    /// Only brands whose Android build carries the bar get one here.
    private func headerBar(_ header: BrandHeader) -> some View {
        HStack {
            Text(header.lead).foregroundStyle(header.leadColour)
                + Text(header.tail).foregroundStyle(header.tailColour)

            Spacer(minLength: 12)

            Text(header.pill)
                .font(.system(size: 13, weight: .heavy))
                .kerning(-0.3)
                .foregroundStyle(Brand.accentPressed)
                .padding(.horizontal, 8)
                .frame(minWidth: 34, minHeight: 26)
                .background(Brand.accentTint, in: RoundedRectangle(cornerRadius: 8, style: .continuous))
        }
        .font(.system(size: 17, weight: .heavy))
        .padding(.horizontal, 20)
        .frame(height: 52)
        .overlay(alignment: .bottom) {
            Rectangle().fill(Brand.hairline).frame(height: 0.5)
        }
    }

    /// Hands the destination to the default browser. The app hosts no web view,
    /// so the session, cookies and address bar belong to the user.
    private func openGame() {
        openURL(Brand.gameURL)
    }
}

#Preview {
    RootView()
}
